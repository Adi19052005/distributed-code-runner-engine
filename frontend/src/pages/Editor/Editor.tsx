import { useState, useEffect, useCallback } from "react";
import { Play, RotateCcw, Settings } from "lucide-react";
import { MonacoEditor } from "../../components/editor/MonacoEditor";
import { OutputConsole } from "../../components/editor/OutputConsole";
import { SettingsPanel } from "../../components/advanced/SettingsPanel";
import { Button } from "../../components/ui/Button";
import { useSubmission } from "../../contexts/SubmissionContext";
import {
  DEFAULT_LANGUAGE,
  DEFAULT_CODE_SNIPPETS,
  type LanguageId,
} from "../../utils/constants";
import toast from "react-hot-toast";

export function Editor() {
  const [language, setLanguage] = useState<LanguageId>(DEFAULT_LANGUAGE);
  const [code, setCode] = useState<string>(DEFAULT_CODE_SNIPPETS[DEFAULT_LANGUAGE]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const { currentSubmission, isSubmitting, submitCode, error } = useSubmission();

  /*
  SUBMIT HANDLER
  */
  const handleSubmit = useCallback(async () => {
    if (!code.trim()) {
      toast.error("Please enter some code to submit");
      return;
    }

    try {
      await submitCode(language, code);
      toast.success("Code submitted successfully!");
    } catch {
      // Error handled in context
    }
  }, [code, language, submitCode]);

  /*
  KEYBOARD SHORTCUT (Ctrl + Enter)
  */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "Enter") {
        event.preventDefault();

        if (!isSubmitting && code.trim()) {
          handleSubmit();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleSubmit, isSubmitting, code]);

  /*
  ERROR TOAST
  */
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  /*
  RESET CODE
  */
  const handleReset = () => {
    setCode(DEFAULT_CODE_SNIPPETS[language]);
    toast.success("Code reset to default");
  };

  /*
  LANGUAGE CHANGE
  */
  const handleLanguageChange = (newLanguage: LanguageId) => {
    setLanguage(newLanguage);
    setCode(DEFAULT_CODE_SNIPPETS[newLanguage]);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">

      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-slate-200">Code Editor</h1>

          <div className="text-sm text-slate-400">
            Press Ctrl + Enter to run • Distributed Code Runner
          </div>
        </div>

        <div className="flex items-center gap-2">

          <Button
            variant="secondary"
            size="sm"
            onClick={handleReset}
            disabled={isSubmitting}
            className="flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsSettingsOpen(true)}
            title="Settings (Ctrl + ,)"
          >
            <Settings className="w-4 h-4" />
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !code.trim()}
            isLoading={isSubmitting}
            className="flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            {isSubmitting ? "Submitting..." : "Run Code"}
          </Button>

        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">

        {/* Editor Panel */}
        <div className="flex-1 flex flex-col">
          <MonacoEditor
            language={language}
            code={code}
            onCodeChange={setCode}
            onLanguageChange={handleLanguageChange}
            className="flex-1"
          />
        </div>

        {/* Output Panel */}
        <div className="w-96 border-l border-slate-700">
          <OutputConsole submission={currentSubmission} />
        </div>

      </div>

      {/* Settings Panel */}
      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

    </div>
  );
}

export default Editor;