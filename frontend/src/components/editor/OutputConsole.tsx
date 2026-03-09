import { CheckCircle, XCircle, Clock, Terminal } from "lucide-react";
import { SUBMISSION_STATES } from "../../utils/constants";

interface ExecutionResult {
  stdout?: string;
  stderr?: string;
  exitCode?: number;
  executionTime?: number;
}

interface Submission {
  id: string;
  status: string;
  result?: ExecutionResult;
  completedAt?: Date | string;
}

interface OutputConsoleProps {
  submission: Submission | null;
  className?: string;
}

export function OutputConsole({ submission, className = "" }: OutputConsoleProps) {
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case SUBMISSION_STATES.COMPLETED:
        return <CheckCircle className="w-4 h-4 text-green-400" />;

      case SUBMISSION_STATES.ERROR:
        return <XCircle className="w-4 h-4 text-red-400" />;

      case SUBMISSION_STATES.RUNNING:
        return <Clock className="w-4 h-4 text-yellow-400 animate-spin" />;

      case SUBMISSION_STATES.QUEUED:
        return <Clock className="w-4 h-4 text-blue-400" />;

      default:
        return <Terminal className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case SUBMISSION_STATES.COMPLETED:
        return "text-green-400";

      case SUBMISSION_STATES.ERROR:
        return "text-red-400";

      case SUBMISSION_STATES.RUNNING:
        return "text-yellow-400";

      case SUBMISSION_STATES.QUEUED:
        return "text-blue-400";

      default:
        return "text-slate-400";
    }
  };

  if (!submission) {
    return (
      <div className={`flex flex-col h-full bg-slate-900 border-t border-slate-700 ${className}`}>
        
        <div className="flex items-center gap-2 p-3 border-b border-slate-700">
          <Terminal className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-medium text-slate-300">
            Output Console
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center text-slate-500">
          <div className="text-center">
            <Terminal className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>Submit code to see output</p>
          </div>
        </div>

      </div>
    );
  }

  const { stdout = "", stderr = "", exitCode, executionTime } = submission.result ?? {};
  const shortId = String(submission.id).slice(-8);

  return (
    <div className={`flex flex-col h-full bg-slate-900 border-t border-slate-700 ${className}`}>

      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-slate-700">

        <div className="flex items-center gap-2">
          {getStatusIcon(submission.status)}

          <span className="text-sm font-medium text-slate-300">
            Output Console
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Submission ID: #{shortId}</span>

          {typeof executionTime === "number" && (
            <span>• {executionTime.toFixed(2)}s</span>
          )}
        </div>

      </div>

      {/* Console Body */}
      <div className="flex-1 overflow-auto p-3">

        {submission.status === SUBMISSION_STATES.QUEUED && (
          <div className="flex items-center gap-2 text-blue-400">
            <Clock className="w-4 h-4 animate-pulse" />
            <span>Code submitted, waiting in queue...</span>
          </div>
        )}

        {submission.status === SUBMISSION_STATES.RUNNING && (
          <div className="flex items-center gap-2 text-yellow-400">
            <Clock className="w-4 h-4 animate-spin" />
            <span>Executing code...</span>
          </div>
        )}

        {submission.result && (
          <div className="space-y-3">

            {/* Execution Status */}
            <div className={`flex items-center gap-2 ${getStatusColor(submission.status)}`}>
              {getStatusIcon(submission.status)}

              <span className="font-medium">
                {submission.status === SUBMISSION_STATES.COMPLETED &&
                  "Execution completed successfully"}

                {submission.status === SUBMISSION_STATES.ERROR &&
                  "Execution failed"}

                {(submission.status === SUBMISSION_STATES.RUNNING ||
                  submission.status === SUBMISSION_STATES.QUEUED) &&
                  "Execution in progress"}
              </span>
            </div>

            {/* STDOUT */}
            {stdout && (
              <div>
                <div className="text-xs text-slate-400 mb-1">
                  STDOUT
                </div>

                <pre className="bg-slate-800 p-3 rounded text-sm text-slate-200 font-mono whitespace-pre-wrap overflow-x-auto">
                  {stdout}
                </pre>
              </div>
            )}

            {/* STDERR */}
            {stderr && (
              <div>
                <div className="text-xs text-red-400 mb-1">
                  STDERR
                </div>

                <pre className="bg-red-950/20 border border-red-800/50 p-3 rounded text-sm text-red-200 font-mono whitespace-pre-wrap overflow-x-auto">
                  {stderr}
                </pre>
              </div>
            )}

            {!stdout && !stderr && submission.status === SUBMISSION_STATES.COMPLETED && (
              <div className="text-slate-500 text-sm">
                Program finished without output
              </div>
            )}

            {exitCode !== undefined && (
              <div className="text-xs text-slate-400">
                Exit Code: {exitCode}
              </div>
            )}

          </div>
        )}

      </div>

    </div>
  );
}

export default OutputConsole;