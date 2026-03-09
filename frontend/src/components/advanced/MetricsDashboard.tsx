import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  PieChart,
  Zap,
} from "lucide-react";
import { Card } from "../ui/Card";

// badge component imported only when actually used below
import { Badge } from "../ui/Badge";

import type { Submission as ContextSubmission } from "../../contexts/SubmissionContext";

// for metrics we can treat the context submission directly, using createdAt timestamp
type Submission = ContextSubmission;

interface MetricsDashboardProps {
  submissions: Submission[];
  className?: string;
}

export function MetricsDashboard({ submissions, className = "" }: MetricsDashboardProps) {
  const metrics = useMemo(() => {
    const total = submissions.length;

    const completed = submissions.filter((s) => s.status === "completed").length;
    const errors = submissions.filter((s) => s.status === "error").length;
    const running = submissions.filter((s) => s.status === "running").length;
    const queued = submissions.filter((s) => s.status === "queued").length;

    const successRate = total ? (completed / total) * 100 : 0;
    const errorRate = total ? (errors / total) * 100 : 0;

    const executionTimes = submissions
      .map((s) => s.result?.executionTime)
      .filter((t): t is number => typeof t === "number");

    const avgExecutionTime =
      executionTimes.length > 0
        ? executionTimes.reduce((a, b) => a + b, 0) / executionTimes.length
        : 0;

    const minExecutionTime =
      executionTimes.length > 0 ? Math.min(...executionTimes) : 0;

    const maxExecutionTime =
      executionTimes.length > 0 ? Math.max(...executionTimes) : 0;

    const languageStats = submissions.reduce((acc, s) => {
      acc[s.language] = (acc[s.language] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const recentSubmissions = submissions.filter(
      (s) => new Date(s.createdAt) > last24h
    );

    const recentCompleted = recentSubmissions.filter(
      (s) => s.status === "completed"
    ).length;

    const recentErrors = recentSubmissions.filter(
      (s) => s.status === "error"
    ).length;

    const performanceTrend =
      successRate > 85 ? "up" : successRate > 70 ? "stable" : "down";

    return {
      total,
      completed,
      errors,
      running,
      queued,
      successRate,
      errorRate,
      avgExecutionTime,
      minExecutionTime,
      maxExecutionTime,
      languageStats,
      recentSubmissions: recentSubmissions.length,
      recentCompleted,
      recentErrors,
      performanceTrend,
    };
  }, [submissions]);

  const statCards = [
    {
      title: "Total Submissions",
      value: metrics.total,
      icon: <Activity className="w-5 h-5 text-blue-400" />,
      trend: "+12%",
      trendUp: true,
      description: "All time submissions",
    },
    {
      title: "Success Rate",
      value: `${metrics.successRate.toFixed(1)}%`,
      icon: <CheckCircle className="w-5 h-5 text-green-400" />,
      trend: metrics.successRate > 80 ? "+5%" : "-2%",
      trendUp: metrics.successRate > 80,
      description: `${metrics.completed} successful runs`,
    },
    {
      title: "Avg Execution Time",
      value: metrics.avgExecutionTime
        ? `${metrics.avgExecutionTime.toFixed(2)}s`
        : "N/A",
      icon: <Clock className="w-5 h-5 text-yellow-400" />,
      trend: "-8%",
      trendUp: false,
      description: `Range: ${metrics.minExecutionTime.toFixed(
        2
      )}s - ${metrics.maxExecutionTime.toFixed(2)}s`,
    },
    {
      title: "Error Rate",
      value: `${metrics.errorRate.toFixed(1)}%`,
      icon: <XCircle className="w-5 h-5 text-red-400" />,
      trend: "-3%",
      trendUp: false,
      description: `${metrics.errors} failed executions`,
    },
  ];

  const performanceIndicators = [
    {
      label: "System Health",
      value:
        metrics.successRate > 90
          ? "Excellent"
          : metrics.successRate > 80
          ? "Good"
          : "Needs Attention",
      color:
        metrics.successRate > 90
          ? "green"
          : metrics.successRate > 80
          ? "yellow"
          : "red",
      icon: <Zap className="w-4 h-4" />,
    },
    {
      label: "Queue Status",
      value:
        metrics.queued > 5 ? "Busy" : metrics.queued > 0 ? "Active" : "Idle",
      color:
        metrics.queued > 5 ? "red" : metrics.queued > 0 ? "yellow" : "green",
      icon: <Activity className="w-4 h-4" />,
    },
    {
      label: "Performance Trend",
      value:
        metrics.performanceTrend === "up"
          ? "Improving"
          : metrics.performanceTrend === "stable"
          ? "Stable"
          : "Declining",
      color:
        metrics.performanceTrend === "up"
          ? "green"
          : metrics.performanceTrend === "stable"
          ? "yellow"
          : "red",
      icon:
        metrics.performanceTrend === "up" ? (
          <TrendingUp className="w-4 h-4" />
        ) : (
          <TrendingDown className="w-4 h-4" />
        ),
    },
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Performance indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {performanceIndicators.map((indicator, i) => (
          <motion.div
            key={indicator.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-800">
                  {indicator.icon}
                </div>

                <div>
                  <p className="text-sm text-slate-400">{indicator.label}</p>
                  <p className="text-sm font-medium text-slate-200">
                    {indicator.value}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="p-4">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm text-slate-400">{stat.title}</p>
                  <p className="text-2xl font-bold text-slate-200">
                    {stat.value}
                  </p>
                  <p className="text-xs text-slate-500">{stat.description}</p>
                </div>

                <div className="p-2 bg-slate-700 rounded-lg">{stat.icon}</div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Language distribution */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <PieChart className="w-6 h-6 text-purple-400" />
          <h3 className="text-lg font-semibold text-slate-200">
            Language Distribution
          </h3>
        </div>

        {metrics.total === 0 ? (
          <div className="text-center text-slate-500">
            No submissions yet
          </div>
        ) : (
          Object.entries(metrics.languageStats).map(([lang, count]) => {
            const percent = (count / metrics.total) * 100;

            return (
              <div key={lang} className="flex justify-between mb-2">
                <span className="text-slate-300 capitalize">{lang}</span>
                <span className="text-slate-400">
                  {count} ({percent.toFixed(0)}%)
                </span>
              </div>
            );
          })
        )}
      </Card>
    </div>
  );
}

export default MetricsDashboard;