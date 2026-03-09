
import { useEffect } from "react"
import { X, Clock, CheckCircle, XCircle, Play, Code, Copy, Download } from "lucide-react"
import { Card } from "../ui/Card"
import { Badge } from "../ui/Badge"
import { Button } from "../ui/Button"
import { SUBMISSION_STATES, LANGUAGES } from "../../utils/constants"

interface Submission {
  id: string
  language: string
  code: string
  status: string
  result?: {
    stdout?: string
    stderr?: string
    exitCode?: number
    executionTime?: number
  }
  createdAt: Date | string
  completedAt?: Date | string
}

interface SubmissionDetailModalProps {
  submission: Submission | null
  isOpen: boolean
  onClose: () => void
}

export function SubmissionDetailModal({
  submission,
  isOpen,
  onClose
}: SubmissionDetailModalProps) {

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = "auto" }
  }, [isOpen])

  if (!isOpen || !submission) return null

  const createdAt = new Date(submission.createdAt)
  const completedAt = submission.completedAt ? new Date(submission.completedAt) : undefined

  const getStatusIcon = (status: string) => {
    switch (status) {
      case SUBMISSION_STATES.COMPLETED:
        return <CheckCircle className="w-5 h-5 text-green-400" />
      case SUBMISSION_STATES.ERROR:
        return <XCircle className="w-5 h-5 text-red-400" />
      case SUBMISSION_STATES.RUNNING:
        return <Play className="w-5 h-5 text-yellow-400" />
      case SUBMISSION_STATES.QUEUED:
        return <Clock className="w-5 h-5 text-blue-400" />
      default:
        return <Code className="w-5 h-5 text-slate-400" />
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case SUBMISSION_STATES.COMPLETED:
        return "success"
      case SUBMISSION_STATES.ERROR:
        return "error"
      case SUBMISSION_STATES.RUNNING:
        return "warning"
      case SUBMISSION_STATES.QUEUED:
        return "info"
      default:
        return "default"
    }
  }

  const formatDate = (date: Date) =>
    new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    }).format(date)

  const formatDuration = (start: Date, end?: Date) => {
    if (!end) return "Still running..."
    const duration = end.getTime() - start.getTime()
    return duration < 1000
      ? `${duration}ms`
      : `${(duration / 1000).toFixed(2)}s`
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      console.warn("Clipboard copy failed")
    }
  }

  const downloadCode = () => {
    const languageInfo =
      LANGUAGES[submission.language as keyof typeof LANGUAGES]

    const extension = languageInfo?.extension || "txt"

    const blob = new Blob([submission.code], { type: "text/plain" })
    const url = URL.createObjectURL(blob)

    const a = document.createElement("a")
    a.href = url
    a.download = `submission-${submission.id.slice(-8)}.${extension}`

    document.body.appendChild(a)
    a.click()

    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const languageInfo =
    LANGUAGES[submission.language as keyof typeof LANGUAGES] || {
      name: submission.language,
      icon: "📄"
    }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">

      <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">

          <div className="flex items-center gap-3">
            {getStatusIcon(submission.status)}

            <div>
              <h2 className="text-xl font-semibold text-slate-200">
                Submission Details
              </h2>

              <p className="text-sm text-slate-400">
                ID: {submission.id}
              </p>
            </div>
          </div>

          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>

        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Metadata */}
            <div className="space-y-6">

              <Card className="p-4">
                <h3 className="text-lg font-medium text-slate-200 mb-4">
                  Execution Info
                </h3>

                <div className="space-y-3">

                  <div className="flex justify-between">
                    <span className="text-slate-400">Status</span>
                    <Badge variant={getStatusBadgeVariant(submission.status)}>
                      {submission.status.toUpperCase()}
                    </Badge>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Language</span>
                    <div className="flex gap-2">
                      <span>{languageInfo.icon}</span>
                      <span>{languageInfo.name}</span>
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Submitted</span>
                    <span className="text-sm text-slate-200">
                      {formatDate(createdAt)}
                    </span>
                  </div>

                  {completedAt && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Completed</span>
                      <span className="text-sm text-slate-200">
                        {formatDate(completedAt)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-slate-400">Duration</span>
                    <span className="text-slate-200">
                      {formatDuration(createdAt, completedAt)}
                    </span>
                  </div>

                  {submission.result?.executionTime !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Execution Time</span>
                      <span className="text-slate-200">
                        {Number(submission.result.executionTime).toFixed(2)}s
                      </span>
                    </div>
                  )}

                  {submission.result?.exitCode !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Exit Code</span>
                      <span
                        className={`font-mono ${
                          submission.result.exitCode === 0
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {submission.result.exitCode}
                      </span>
                    </div>
                  )}

                </div>
              </Card>

              {/* Actions */}
              <Card className="p-4">

                <h3 className="text-lg font-medium text-slate-200 mb-4">
                  Actions
                </h3>

                <div className="flex gap-2">

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => copyToClipboard(submission.code)}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Code
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={downloadCode}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>

                </div>

              </Card>

            </div>

            {/* Code + Output */}
            <div className="space-y-6">

              <Card className="p-4">

                <div className="flex justify-between mb-4">
                  <h3 className="text-lg font-medium text-slate-200">
                    Source Code
                  </h3>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(submission.code)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>

                <pre className="bg-slate-800 p-4 rounded-lg text-sm font-mono text-slate-200 overflow-x-auto max-h-64 overflow-y-auto">
                  {submission.code}
                </pre>

              </Card>

              {submission.result && (

                <Card className="p-4">

                  <h3 className="text-lg font-medium text-slate-200 mb-4">
                    Execution Output
                  </h3>

                  {submission.result.stdout !== undefined && submission.result.stdout !== "" && (
                    <div className="mb-4">
                      <div className="text-green-400 text-sm mb-2">STDOUT</div>
                      <pre className="bg-slate-800 p-3 rounded text-sm font-mono whitespace-pre-wrap">
                        {submission.result.stdout}
                      </pre>
                    </div>
                  )}

                  {submission.result.stderr && (
                    <div>
                      <div className="text-red-400 text-sm mb-2">STDERR</div>
                      <pre className="bg-red-950/20 border border-red-800/50 p-3 rounded text-sm font-mono whitespace-pre-wrap">
                        {submission.result.stderr}
                      </pre>
                    </div>
                  )}

                  {!submission.result.stdout && !submission.result.stderr && (
                    <div className="text-slate-400 text-sm">
                      Program executed successfully but produced no output.
                    </div>
                  )}

                </Card>

              )}

            </div>

          </div>

        </div>

      </div>

    </div>
  )
}

export default SubmissionDetailModal;