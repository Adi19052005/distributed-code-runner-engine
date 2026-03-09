
import { useState, useMemo } from "react";
import {
  Clock,
  CheckCircle,
  XCircle,
  Play,
  Code,
  Filter,
  Search
} from "lucide-react";

import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

import { SUBMISSION_STATES, LANGUAGES } from "../../utils/constants";

interface Submission {
  id: string;
  language: string;
  code: string;
  status: string;

  result?: {
    stdout?: string;
    stderr?: string;
    exitCode?: number;
    executionTime?: number;
  };

  createdAt: Date | string;
  completedAt?: Date | string;
}

interface SubmissionHistoryProps {
  submissions: Submission[];
  onViewSubmission?: (submission: Submission) => void;
  className?: string;
}

export function SubmissionHistory({
  submissions,
  onViewSubmission,
  className = ""
}: SubmissionHistoryProps) {

  const [filter, setFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");

  const filteredSubmissions = useMemo(() => {

    return submissions
      .filter((submission) => {

        const matchesFilter =
          filter === "all" || submission.status === filter;

        const matchesSearch =
          searchTerm === "" ||
          submission.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          submission.language.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesFilter && matchesSearch;

      })
      .sort((a, b) => {

        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();

        return sortBy === "newest"
          ? dateB - dateA
          : dateA - dateB;
      });

  }, [submissions, filter, searchTerm, sortBy]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case SUBMISSION_STATES.COMPLETED:
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case SUBMISSION_STATES.ERROR:
        return <XCircle className="w-4 h-4 text-red-400" />;
      case SUBMISSION_STATES.RUNNING:
        return <Play className="w-4 h-4 text-yellow-400" />;
      case SUBMISSION_STATES.QUEUED:
        return <Clock className="w-4 h-4 text-blue-400" />;
      default:
        return <Code className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case SUBMISSION_STATES.COMPLETED:
        return "success";
      case SUBMISSION_STATES.ERROR:
        return "error";
      case SUBMISSION_STATES.RUNNING:
        return "warning";
      case SUBMISSION_STATES.QUEUED:
        return "info";
      default:
        return "default";
    }
  };

  const formatDuration = (start: Date | string, end?: Date | string) => {

    if (!end) return "-";

    const duration =
      new Date(end).getTime() - new Date(start).getTime();

    if (duration < 1000) return `${duration}ms`;

    return `${(duration / 1000).toFixed(1)}s`;
  };

  const formatDate = (date: Date | string) => {

    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(date));
  };

  const getLanguageInfo = (languageId: string) => {

    return (
      LANGUAGES[languageId as keyof typeof LANGUAGES] || {
        name: languageId,
        icon: "📄"
      }
    );
  };

  return (
    <Card className={`p-6 ${className}`}>

      {/* Header */}

      <div className="flex items-center justify-between mb-6">

        <div className="flex items-center gap-3">

          <div className="p-2 bg-purple-500/20 rounded-lg">
            <Code className="w-6 h-6 text-purple-400" />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-slate-200">
              Submission History
            </h3>

            <p className="text-sm text-slate-400">
              {filteredSubmissions.length} of {submissions.length} submissions
            </p>
          </div>

        </div>

        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as "newest" | "oldest")
          }
          className="px-3 py-1 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>

      </div>

      {/* Filters */}

      <div className="flex flex-wrap gap-3 mb-6">

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-sm text-slate-400">Filter:</span>
        </div>

        {["all", ...Object.values(SUBMISSION_STATES)].map((status) => (

          <Button
            key={status}
            variant={filter === status ? "primary" : "ghost"}
            size="sm"
            onClick={() => setFilter(status)}
            className="text-xs"
          >
            {status === "all"
              ? "All"
              : status.toUpperCase()}
          </Button>

        ))}

      </div>

      {/* Search */}

      <div className="relative mb-6">

        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />

        <Input
          placeholder="Search by ID or language..."
          value={searchTerm}
          onChange={(e) =>
            setSearchTerm(e.target.value)
          }
          className="pl-10"
        />

      </div>

      {/* Submissions */}

      <div className="space-y-3">

        {filteredSubmissions.length === 0 ? (

          <div className="text-center py-8 text-slate-500">

            <Code className="w-12 h-12 mx-auto mb-4 opacity-50" />

            <p>No submissions found</p>

            <p className="text-sm">
              Try adjusting filters or run some code
            </p>

          </div>

        ) : (

          filteredSubmissions.map((submission) => {

            const languageInfo =
              getLanguageInfo(submission.language);

            const stdout =
              submission.result?.stdout ?? "";

            const stderr =
              submission.result?.stderr ?? "";

            const preview =
              stdout.length > 0
                ? stdout.slice(0, 100)
                : stderr.length > 0
                ? stderr.slice(0, 100)
                : "No output";

            return (

              <div
                key={submission.id}
                className="p-4 bg-slate-800/30 border border-slate-700/40 rounded-lg hover:bg-slate-800/50 transition cursor-pointer"
                onClick={() =>
                  onViewSubmission?.(submission)
                }
              >

                <div className="flex items-center justify-between mb-3">

                  <div className="flex items-center gap-3">

                    {getStatusIcon(submission.status)}

                    <span className="font-medium text-slate-200">
                      {languageInfo.icon} {languageInfo.name}
                    </span>

                    <Badge
                      variant={getStatusBadgeVariant(
                        submission.status
                      )}
                      size="sm"
                    >
                      {submission.status.toUpperCase()}
                    </Badge>

                  </div>

                  <div className="text-right">

                    <div className="text-sm text-slate-400">
                      {formatDate(submission.createdAt)}
                    </div>

                    {submission.result?.executionTime !== undefined && (
                      <div className="text-xs text-slate-500">
                        {Number(submission.result.executionTime).toFixed(1)}s execution
                      </div>
                    )}

                  </div>

                </div>

                <div className="flex justify-between text-sm text-slate-500">

                  <span>
                    ID: {submission.id.slice(-8)}
                  </span>

                  <span>
                    Duration:{" "}
                    {formatDuration(
                      submission.createdAt,
                      submission.completedAt
                    )}
                  </span>

                </div>

                {submission.result && (

                  <div className="mt-3 pt-3 border-t border-slate-700/50">

                    <div className="text-xs text-slate-500 mb-1">
                      Output Preview
                    </div>

                    <div className="text-xs font-mono text-slate-300 bg-slate-900/50 p-2 rounded max-h-16 overflow-hidden">

                      {preview}

                      {(stdout.length > 100 ||
                        stderr.length > 100) && "..."}

                    </div>

                  </div>

                )}

              </div>

            );

          })

        )}

      </div>

    </Card>
  );
}

export default SubmissionHistory;
