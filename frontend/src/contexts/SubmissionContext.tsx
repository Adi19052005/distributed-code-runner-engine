import { createContext, useContext, type ReactNode, useReducer } from "react";
import { SUBMISSION_STATES, POLLING_CONFIG } from "../utils/constants";
import { submitCode as apiSubmitCode, pollExecutionResult } from "../api/submissions";

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  executionTime: number;
}

import type { SubmissionStatus } from "../utils/constants";

export interface Submission {
  id: string;
  language: string;
  code: string;
  status: SubmissionStatus;
  result?: ExecutionResult;
  createdAt: Date;
  completedAt?: Date;
}

/* API Response Types */
interface SubmitCodeResponse {
  submissionId: string;
}

interface PollResultResponse {
  status: string;
  stdout?: string;
  stderr?: string;
  executionTime?: number;
  completedAt?: string;
}

interface SubmissionContextType {
  currentSubmission: Submission | null;
  submissions: Submission[];
  isSubmitting: boolean;
  error: string | null;
  submitCode: (language: string, code: string) => Promise<void>;
  pollResults: (submissionId: string) => Promise<void>;
  clearError: () => void;
  addSubmission: (submission: Submission) => void;
  updateSubmission: (id: string, updates: Partial<Submission>) => void;
}

interface SubmissionState {
  currentSubmission: Submission | null;
  submissions: Submission[];
  isSubmitting: boolean;
  error: string | null;
}

type SubmissionAction =
  | { type: "SET_CURRENT_SUBMISSION"; payload: Submission }
  | { type: "UPDATE_SUBMISSION"; payload: { id: string; updates: Partial<Submission> } }
  | { type: "ADD_SUBMISSION"; payload: Submission }
  | { type: "SET_SUBMITTING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "CLEAR_ERROR" };

const initialState: SubmissionState = {
  currentSubmission: null,
  submissions: [],
  isSubmitting: false,
  error: null,
};

function submissionReducer(state: SubmissionState, action: SubmissionAction): SubmissionState {
  switch (action.type) {
    case "SET_CURRENT_SUBMISSION":
      return { ...state, currentSubmission: action.payload };

    case "UPDATE_SUBMISSION":
      return {
        ...state,
        currentSubmission:
          state.currentSubmission?.id === action.payload.id
            ? { ...state.currentSubmission, ...action.payload.updates }
            : state.currentSubmission,
        submissions: state.submissions.map((sub) =>
          sub.id === action.payload.id ? { ...sub, ...action.payload.updates } : sub
        ),
      };

    case "ADD_SUBMISSION":
      return {
        ...state,
        submissions: [action.payload, ...state.submissions],
        currentSubmission: action.payload,
      };

    case "SET_SUBMITTING":
      return { ...state, isSubmitting: action.payload };

    case "SET_ERROR":
      return { ...state, error: action.payload };

    case "CLEAR_ERROR":
      return { ...state, error: null };

    default:
      return state;
  }
}

export const SubmissionContext = createContext<SubmissionContextType | undefined>(undefined);

export function SubmissionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(submissionReducer, initialState);

  /*
  SUBMIT CODE
  */
  const submitCode = async (language: string, code: string) => {
    dispatch({ type: "SET_SUBMITTING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });

    try {
      const response: SubmitCodeResponse = await apiSubmitCode(language, code);

      if (!response.submissionId) {
        throw new Error("Backend failed to provide submissionId");
      }

      const submission: Submission = {
        id: response.submissionId,
        language,
        code,
        status: SUBMISSION_STATES.QUEUED,
        createdAt: new Date(),
      };

      dispatch({ type: "ADD_SUBMISSION", payload: submission });

      // Start polling without blocking UI
      void pollResults(submission.id);

    } catch (error) {
      dispatch({
        type: "SET_ERROR",
        payload: error instanceof Error ? error.message : "Submission failed",
      });
    } finally {
      dispatch({ type: "SET_SUBMITTING", payload: false });
    }
  };

  /*
  POLL EXECUTION RESULTS
  */
  const pollResults = async (submissionId: string): Promise<void> => {

    let attempts = 0;
    let interval: number = POLLING_CONFIG.INTERVAL;
    const maxAttempts = POLLING_CONFIG.MAX_TIMEOUT / POLLING_CONFIG.INTERVAL;

    const poll = async () => {
      try {

        const result: PollResultResponse = await pollExecutionResult(submissionId);

        if (result.status === "completed" || result.status === "error") {

          const executionResult: ExecutionResult = {
            stdout: result.stdout || "",
            stderr: result.stderr || "",
            exitCode: result.stderr ? 1 : 0,
            executionTime: result.executionTime || 0,
          };

          dispatch({
            type: "UPDATE_SUBMISSION",
            payload: {
              id: submissionId,
              updates: {
                status: result.status,
                result: executionResult,
                completedAt: result.completedAt
                  ? new Date(result.completedAt)
                  : new Date(),
              },
            },
          });

          return;
        }

        if (attempts < maxAttempts) {
          attempts++;

          interval = Math.min(
            interval * POLLING_CONFIG.BACKOFF_MULTIPLIER,
            10000
          );

          setTimeout(poll, interval);

        } else {

          dispatch({
            type: "UPDATE_SUBMISSION",
            payload: {
              id: submissionId,
              updates: {
                status: SUBMISSION_STATES.ERROR,
                result: {
                  stdout: "",
                  stderr: "Execution timeout",
                  exitCode: 1,
                  executionTime: 0,
                },
              },
            },
          });

        }

      } catch (error) {

        console.error("Polling error:", error);

        if (attempts < maxAttempts) {
          attempts++;
          setTimeout(poll, interval);
        }

      }
    };

    setTimeout(poll, interval);
  };

  const clearError = () => {
    dispatch({ type: "CLEAR_ERROR" });
  };

  const addSubmission = (submission: Submission) => {
    dispatch({ type: "ADD_SUBMISSION", payload: submission });
  };

  const updateSubmission = (id: string, updates: Partial<Submission>) => {
    dispatch({ type: "UPDATE_SUBMISSION", payload: { id, updates } });
  };

  const value: SubmissionContextType = {
    currentSubmission: state.currentSubmission,
    submissions: state.submissions,
    isSubmitting: state.isSubmitting,
    error: state.error,
    submitCode,
    pollResults,
    clearError,
    addSubmission,
    updateSubmission,
  };

  return (
    <SubmissionContext.Provider value={value}>
      {children}
    </SubmissionContext.Provider>
  );
}

export function useSubmission() {
  const context = useContext(SubmissionContext);

  if (!context) {
    throw new Error("useSubmission must be used within SubmissionProvider");
  }

  return context;
}