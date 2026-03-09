import React, { useMemo } from "react";
import { Code, Send, Cpu, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";

type StepStatus = "idle" | "active" | "completed" | "error";

interface PipelineStep {
  id: "submit" | "queue" | "execution" | "results";
  name: string;
  icon: React.ReactElement;
  description: string;
  duration?: string;
}

interface PipelineVisualizerProps {
  currentStep?: PipelineStep["id"];
  submissionId?: string;
  className?: string;
}

export function PipelineVisualizer({
  currentStep,
  submissionId,
  className = "",
}: PipelineVisualizerProps) {

  const steps: PipelineStep[] = [
    {
      id: "submit",
      name: "Code Submission",
      icon: <Send />,
      description: "Code sent to distributed queue",
      duration: "50ms",
    },
    {
      id: "queue",
      name: "Kafka Queue",
      icon: <Code />,
      description: "Message queued for processing",
      duration: "100ms",
    },
    {
      id: "execution",
      name: "Execution Engine",
      icon: <Cpu />,
      description: "Code executed in isolated container",
      duration: "2.3s",
    },
    {
      id: "results",
      name: "Results Processing",
      icon: <CheckCircle />,
      description: "Output collected and returned",
      duration: "80ms",
    },
  ];

  const stepsWithStatus = useMemo(() => {
    const order = ["submit", "queue", "execution", "results"];

    return steps.map((step) => {
      // start with the full StepStatus type so we don't inadvertently narrow it later
      let status: StepStatus = "idle";

      if (currentStep) {
        const currentIndex = order.indexOf(currentStep);
        const stepIndex = order.indexOf(step.id);

        if (stepIndex < currentIndex) status = "completed";
        else if (stepIndex === currentIndex) status = "active";
      }

      if (currentStep === "results" && step.id === "results") {
        status = "completed";
      }

      return { ...step, status: status as StepStatus };
    });
  }, [currentStep]);

  const completedSteps = stepsWithStatus.filter(
    (s) => s.status === "completed"
  ).length;

  const progress = (completedSteps / steps.length) * 100;

  const getStatusColor = (status: StepStatus) => {
    switch (status) {
      case "active":
        return "warning";
      case "completed":
        return "success";
      case "error":
        return "error";
      default:
        return "default";
    }
  };

  const renderIcon = (icon: React.ReactElement, status: StepStatus) =>
    // cloneElement typing wants props to exactly match; cast to any to avoid errors
    React.cloneElement(icon as any, {
      className: `w-5 h-5 ${status === "active" ? "animate-pulse" : ""}`,
    } as any);

  return (
    <Card className={`p-6 ${className}`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-indigo-500/20 rounded-lg">
          <Code className="w-6 h-6 text-indigo-400" />
        </div>

        <div>
          <h3 className="text-lg font-semibold text-slate-200">
            Execution Pipeline
          </h3>

          <p className="text-sm text-slate-400">
            Distributed code execution flow
            {submissionId && (
              <span className="ml-2 text-xs text-slate-500">
                • ID: {submissionId.slice(-8)}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {stepsWithStatus.map((step, index) => (
          <div key={step.id} className="flex items-center gap-4">

            {/* Step Indicator */}
            <div className="flex flex-col items-center">

              <div
                className={`
                w-10 h-10 rounded-full flex items-center justify-center
                ${
                  step.status === "active"
                    ? "bg-yellow-500/20 border-2 border-yellow-500"
                    : step.status === "completed"
                    ? "bg-green-500/20 border-2 border-green-500"
                    : "bg-slate-700/50 border-2 border-slate-600"
                }
                `}
              >
                {renderIcon(step.icon, step.status)}
              </div>

              {index < steps.length - 1 && (
                <div
                  className={`w-0.5 h-8 mt-2 ${
                    step.status === "completed"
                      ? "bg-green-500/50"
                      : "bg-slate-600"
                  }`}
                />
              )}
            </div>

            {/* Step Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <h4 className="font-medium text-slate-200">{step.name}</h4>

                <Badge variant={getStatusColor(step.status)} size="sm">
                  {step.status === "active" && (
                    <Clock className="w-3 h-3 mr-1" />
                  )}
                  {step.status === "completed" && (
                    <CheckCircle className="w-3 h-3 mr-1" />
                  )}
                  {step.status === "error" && (
                    <AlertCircle className="w-3 h-3 mr-1" />
                  )}
                  {step.status.toUpperCase()}
                </Badge>

                {step.duration && (
                  <span className="text-xs text-slate-500">
                    {step.duration}
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-400">{step.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="mt-6 pt-4 border-t border-slate-700/50">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">Pipeline Progress</span>

          <span className="text-slate-300">
            {completedSteps} / {steps.length} steps
          </span>
        </div>

        <div className="mt-2 w-full bg-slate-700 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </Card>
  );
}

export default PipelineVisualizer;