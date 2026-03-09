import apiClient from "./client";

export interface SubmissionRequest {
  language: string;
  code: string;
}

export interface SubmissionResponse {
  message: string;
  // backend is now guaranteed to send an ID; callers should treat this as required
  submissionId: string;
}

export interface ExecutionResult {
  status: "pending" | "completed" | "error";
  stdout?: string;
  stderr?: string;
  exitCode?: number;
  executionTime?: number;
  completedAt?: string;
}

/**
 * Send code submission to backend
 */
export const submitCode = async (
  language: string,
  code: string
): Promise<SubmissionResponse> => {
  try {

    const response = await apiClient.post("/api/users/submit-code", {
      language,
      code
    });

    return response.data;

  } catch (error) {

    console.error("Code submission failed:", error);
    throw new Error("Failed to submit code");

  }
};

/**
 * Poll execution result
 */
export const pollExecutionResult = async (
  submissionId: string
): Promise<ExecutionResult> => {

  try {

    const response = await apiClient.get(
      `/api/users/results/${submissionId}`
    );

    const data = response.data;

    // pending state
    if (data.status === "pending") {
      return { status: "pending" };
    }

    // completed state
    return {
      status: data.status,
      stdout: data.result?.stdout || "",
      stderr: data.result?.stderr || "",
      exitCode: data.result?.exitCode,
      executionTime: data.result?.executionTime,
      completedAt: data.result?.completedAt
    };

  } catch (error) {

    console.error("Error fetching execution result:", error);
    throw new Error("Failed to fetch execution result");

  }

};