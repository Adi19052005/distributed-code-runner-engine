import { useRef } from "react";
import Editor from "@monaco-editor/react";
import {
  LANGUAGES,
  DEFAULT_CODE_SNIPPETS,
  type LanguageId,
} from "../../utils/constants";

interface MonacoEditorProps {
  language: LanguageId;
  code: string;
  onCodeChange: (code: string) => void;
  onLanguageChange: (language: LanguageId) => void;
  readOnly?: boolean;
  className?: string;
}

export function MonacoEditor({
  language,
  code,
  onCodeChange,
  onLanguageChange,
  readOnly = false,
  className = "",
}: MonacoEditorProps) {
  const editorRef = useRef<any>(null);

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;

    // Custom theme
    monaco.editor.defineTheme("custom-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [],
      colors: {
        "editor.background": "#0f172a",
        "editor.foreground": "#e2e8f0",
        "editor.lineHighlightBackground": "#1e293b",
        "editor.selectionBackground": "#334155",
        "editor.inactiveSelectionBackground": "#475569",
      },
    });

    monaco.editor.setTheme("custom-dark");

    // Ctrl + Enter shortcut
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
      () => {
        document.dispatchEvent(new CustomEvent("submit-code"));
      }
    );
  };

  const handleLanguageChange = (newLanguage: LanguageId) => {
    onLanguageChange(newLanguage);

    const defaultSnippet = DEFAULT_CODE_SNIPPETS[newLanguage];

    // Replace code only if empty or equal to previous template
    if (!code.trim() || code === DEFAULT_CODE_SNIPPETS[language]) {
      onCodeChange(defaultSnippet);
    }
  };

  return (
    <div className={`flex flex-col h-full ${className}`}>

      {/* Language Selector */}
      <div className="flex items-center gap-2 p-3 border-b border-slate-700 bg-slate-800">

        <label className="text-sm font-medium text-slate-300">
          Language:
        </label>

        <select
          value={language}
          onChange={(e) =>
            handleLanguageChange(e.target.value as LanguageId)
          }
          className="px-3 py-1 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {Object.values(LANGUAGES).map((lang) => (
            <option key={lang.id} value={lang.id}>
              {lang.icon} {lang.name}
            </option>
          ))}
        </select>

      </div>

      {/* Monaco Editor */}
      <div className="flex-1">

        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={(value) => onCodeChange(value || "")}
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: "on",
            roundedSelection: false,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            insertSpaces: true,
            wordWrap: "on",
            readOnly,
            theme: "custom-dark",
            contextmenu: true,
            mouseWheelZoom: true,
            smoothScrolling: true,
            cursorBlinking: "blink",
            renderWhitespace: "selection",
            bracketPairColorization: { enabled: true },
          }}
        />

      </div>

    </div>
  );
}

export default MonacoEditor;