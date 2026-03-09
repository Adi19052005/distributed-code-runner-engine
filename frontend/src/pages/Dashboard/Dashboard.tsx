import { useState } from 'react';
import { BarChart3, Activity, Code, TrendingUp, Settings } from 'lucide-react';
import { PipelineVisualizer } from '../../components/dashboard/PipelineVisualizer';
import { SubmissionHistory } from '../../components/dashboard/SubmissionHistory';
import { DashboardStats } from '../../components/dashboard/DashboardStats';
import { SubmissionDetailModal } from '../../components/dashboard/SubmissionDetailModal';
import { MetricsDashboard } from '../../components/advanced/MetricsDashboard';
import { SettingsPanel } from '../../components/advanced/SettingsPanel';
import { Button } from '../../components/ui/Button';
import { useSubmission } from '../../contexts/SubmissionContext';
import { SUBMISSION_STATES } from '../../utils/constants';

export function Dashboard() {
  const { submissions, currentSubmission } = useSubmission();
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'analytics'>('overview');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handleViewSubmission = (submission: any) => {
    setSelectedSubmission(submission);
  };

  const getCurrentPipelineStep = () => {
    if (!currentSubmission) return undefined;

    switch (currentSubmission.status) {
      case SUBMISSION_STATES.QUEUED:
        return 'queue';
      case SUBMISSION_STATES.RUNNING:
        return 'execution';
      case SUBMISSION_STATES.COMPLETED:
      case SUBMISSION_STATES.ERROR:
        return 'results';
      default:
        return 'submit';
    }
  };

  const tabs = [
    {
      id: 'overview' as const,
      label: 'Overview',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: 'analytics' as const,
      label: 'Analytics',
      icon: <TrendingUp className="w-4 h-4" />,
    },
    {
      id: 'history' as const,
      label: 'History',
      icon: <Activity className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <div className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                <Code className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-200">Dashboard</h1>
                <p className="text-slate-400">Monitor your code execution pipeline</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {tabs.map((tab) => (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setActiveTab(tab.id)}
                  className="flex items-center gap-2"
                >
                  {tab.icon}
                  {tab.label}
                </Button>
              ))}

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsSettingsOpen(true)}
                className="ml-4"
                title="Settings (Ctrl+,)"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'overview' ? (
          <div className="space-y-8">
            {/* Current Pipeline Status */}
            {currentSubmission && (
              <PipelineVisualizer
                currentStep={getCurrentPipelineStep()}
                submissionId={currentSubmission.id}
              />
            )}

            {/* Stats */}
            <DashboardStats submissions={submissions} />
          </div>
        ) : activeTab === 'analytics' ? (
          <div className="space-y-6">
            {/* Advanced Metrics Dashboard */}
            <MetricsDashboard submissions={submissions} />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Submission History */}
            <SubmissionHistory
              submissions={submissions}
              onViewSubmission={handleViewSubmission}
            />
          </div>
        )}
      </div>

      {/* Submission Detail Modal */}
      <SubmissionDetailModal
        submission={selectedSubmission}
        isOpen={!!selectedSubmission}
        onClose={() => setSelectedSubmission(null)}
      />

      {/* Settings Panel */}
      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}

export default Dashboard;
