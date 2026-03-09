import { Activity, CheckCircle, XCircle, Clock, Code, TrendingUp } from "lucide-react";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import type { Submission as ContextSubmission } from "../../contexts/SubmissionContext";

interface DashboardStatsProps {
  submissions: ContextSubmission[];
  className?: string;
}

export function DashboardStats({ submissions, className = "" }: DashboardStatsProps) {

  const totalSubmissions = submissions.length;

  const completedSubmissions = submissions.filter(
    (s) => s.status === "completed"
  ).length;

  const errorSubmissions = submissions.filter(
    (s) => s.status === "error"
  ).length;

  const successRate =
    totalSubmissions > 0
      ? (completedSubmissions / totalSubmissions) * 100
      : 0;

  // Execution time calculations
  const executionTimes = submissions
    .filter((s) => s.result?.executionTime)
    .map((s) => s.result!.executionTime);

  const averageExecutionTime =
    executionTimes.length > 0
      ? executionTimes.reduce((acc, time) => acc + time, 0) /
        executionTimes.length
      : 0;

  // Language usage stats
  const languageStats = submissions.reduce((acc, submission) => {
    acc[submission.language] = (acc[submission.language] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Recent submissions (avoid mutating original array)
  const recentActivity = [...submissions]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const errorRate =
    totalSubmissions > 0
      ? (errorSubmissions / totalSubmissions) * 100
      : 0;

  const stats = [
    {
      title: "Total Submissions",
      value: totalSubmissions,
      icon: <Activity className="w-5 h-5 text-blue-400" />,
      trend: "+12%",
      trendUp: true,
    },
    {
      title: "Success Rate",
      value: `${successRate.toFixed(1)}%`,
      icon: <CheckCircle className="w-5 h-5 text-green-400" />,
      trend: successRate > 80 ? "+5%" : "-2%",
      trendUp: successRate > 80,
    },
    {
      title: "Avg Execution Time",
      value:
        averageExecutionTime > 0
          ? `${averageExecutionTime.toFixed(1)}s`
          : "N/A",
      icon: <Clock className="w-5 h-5 text-yellow-400" />,
      trend: "-8%",
      trendUp: false,
    },
    {
      title: "Error Rate",
      value: `${errorRate.toFixed(1)}%`,
      icon: <XCircle className="w-5 h-5 text-red-400" />,
      trend: "-3%",
      trendUp: false,
    },
  ];

  return (
    <div className={`space-y-6 ${className}`}>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">{stat.title}</p>
                <p className="text-2xl font-bold text-slate-200">
                  {stat.value}
                </p>
              </div>

              <div className="p-2 bg-slate-700/50 rounded-lg">
                {stat.icon}
              </div>
            </div>

            <div className="flex items-center mt-2">
              <TrendingUp
                className={`w-4 h-4 mr-1 ${
                  stat.trendUp ? "text-green-400" : "text-red-400"
                }`}
              />

              <span
                className={`text-xs ${
                  stat.trendUp ? "text-green-400" : "text-red-400"
                }`}
              >
                {stat.trend}
              </span>

              <span className="text-xs text-slate-500 ml-1">
                vs last week
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* Language Usage + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Language Usage */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
              <Code className="w-5 h-5 text-indigo-400" />
            </div>

            <h3 className="text-lg font-semibold text-slate-200">
              Language Usage
            </h3>
          </div>

          <div className="space-y-3">
            {Object.entries(languageStats)
              .sort(([, a], [, b]) => b - a)
              .map(([language, count]) => {
                const percentage =
                  totalSubmissions > 0
                    ? (count / totalSubmissions) * 100
                    : 0;

                return (
                  <div
                    key={language}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-slate-300 capitalize">
                        {language}
                      </span>

                      <Badge variant="default" size="sm">
                        {count}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-slate-700 rounded-full h-2">
                        <div
                          className="bg-indigo-500 h-2 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      <span className="text-xs text-slate-500 w-8">
                        {percentage.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>

          {totalSubmissions === 0 && (
            <div className="text-center py-4 text-slate-500">
              <Code className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No submissions yet</p>
            </div>
          )}
        </Card>

        {/* Recent Activity */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <Activity className="w-5 h-5 text-green-400" />
            </div>

            <h3 className="text-lg font-semibold text-slate-200">
              Recent Activity
            </h3>
          </div>

          <div className="space-y-3">
            {recentActivity.map((submission) => (
              <div
                key={submission.id}
                className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg"
              >
                <div className="flex items-center gap-3">

                  <div
                    className={`w-2 h-2 rounded-full ${
                      submission.status === "completed"
                        ? "bg-green-400"
                        : submission.status === "error"
                        ? "bg-red-400"
                        : submission.status === "running"
                        ? "bg-yellow-400"
                        : "bg-blue-400"
                    }`}
                  />

                  <div>
                    <div className="text-sm font-medium text-slate-200 capitalize">
                      {submission.language}
                    </div>

                    <div className="text-xs text-slate-500">
                      {new Date(
                        submission.createdAt
                      ).toLocaleTimeString()}
                    </div>
                  </div>
                </div>

                <Badge
                  variant={
                    submission.status === "completed"
                      ? "success"
                      : submission.status === "error"
                      ? "error"
                      : submission.status === "running"
                      ? "warning"
                      : "info"
                  }
                  size="sm"
                >
                  {submission.status}
                </Badge>
              </div>
            ))}
          </div>

          {recentActivity.length === 0 && (
            <div className="text-center py-4 text-slate-500">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No recent activity</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default DashboardStats;