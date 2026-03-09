import { useState, useEffect } from "react";
import type { Theme } from "../../contexts/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Keyboard,
  Palette,
  Monitor,
  Zap,
  Eye,
} from "lucide-react";
import { Button } from "../ui/Button";
import { useTheme } from "../../contexts/ThemeContext";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

interface SettingsState {
  theme: string
  fontSize: string
  lineHeight: string
  wordWrap: string
  tabSize: string
  autoSave: boolean
  formatOnSave: boolean
  saveShortcut: string
  runShortcut: string
  commandPaletteShortcut: string
  themeToggleShortcut: string
  maxConcurrentRuns: string
  executionTimeout: string
  enableCaching: boolean
  telemetryEnabled: boolean
  errorReporting: boolean
  analyticsEnabled: boolean
}

interface SettingItem {
  id: keyof SettingsState
  label: string
  description: string
  type: "toggle" | "select" | "shortcut"
  value: string | boolean
  options?: { label: string; value: string }[]
}

interface SettingSection {
  id: string
  title: string
  icon: React.ReactNode
  description: string
  settings: SettingItem[]
}

export function SettingsPanel({ isOpen, onClose, className = "" }: SettingsPanelProps) {

  const { theme, setTheme } = useTheme()

  const defaultSettings: SettingsState = {
    theme: theme,
    fontSize: "14",
    lineHeight: "1.5",
    wordWrap: "on",
    tabSize: "2",
    autoSave: true,
    formatOnSave: false,
    saveShortcut: "Ctrl+S",
    runShortcut: "Ctrl+Enter",
    commandPaletteShortcut: "Ctrl+K",
    themeToggleShortcut: "Ctrl+Shift+T",
    maxConcurrentRuns: "3",
    executionTimeout: "30",
    enableCaching: true,
    telemetryEnabled: false,
    errorReporting: true,
    analyticsEnabled: false,
  }

  const [settings, setSettings] = useState<SettingsState>(defaultSettings)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  // Load settings from localStorage
  useEffect(() => {
    const stored: Partial<SettingsState> = {}

    Object.keys(defaultSettings).forEach((key) => {
      const value = localStorage.getItem(`settings.${key}`)
      if (value) stored[key as keyof SettingsState] = JSON.parse(value)
    })

    if (Object.keys(stored).length > 0) {
      setSettings(prev => ({ ...prev, ...stored }))
    }

  }, [])

  const handleSettingChange = <K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K]
  ) => {

    setSettings(prev => ({ ...prev, [key]: value }))
    setHasUnsavedChanges(true)

    if (key === "theme") {
      setTheme(value as Theme);
    }
  }

  const handleSave = () => {

    Object.entries(settings).forEach(([key, value]) => {
      localStorage.setItem(`settings.${key}`, JSON.stringify(value))
    })

    setHasUnsavedChanges(false)
  }

  const handleReset = () => {
    setSettings(defaultSettings)
    setTheme("system")
    setHasUnsavedChanges(true)
  }

  const handleClose = () => {

    if (hasUnsavedChanges) {
      if (!confirm("You have unsaved changes. Close anyway?")) return
    }

    onClose()
  }

  const sections: SettingSection[] = [
    {
      id: "appearance",
      title: "Appearance",
      icon: <Palette className="w-5 h-5" />,
      description: "Customize UI appearance",
      settings: [
        {
          id: "theme",
          label: "Theme",
          description: "Choose color scheme",
          type: "select",
          value: settings.theme,
          options: [
            { label: "Light", value: "light" },
            { label: "Dark", value: "dark" },
            { label: "System", value: "system" },
          ],
        },
        {
          id: "fontSize",
          label: "Font Size",
          description: "Editor font size",
          type: "select",
          value: settings.fontSize,
          options: [
            { label: "12px", value: "12" },
            { label: "14px", value: "14" },
            { label: "16px", value: "16" },
          ],
        },
      ],
    },
    {
      id: "editor",
      title: "Editor",
      icon: <Monitor className="w-5 h-5" />,
      description: "Editor preferences",
      settings: [
        {
          id: "tabSize",
          label: "Tab Size",
          description: "Spaces per tab",
          type: "select",
          value: settings.tabSize,
          options: [
            { label: "2", value: "2" },
            { label: "4", value: "4" },
          ],
        },
        {
          id: "autoSave",
          label: "Auto Save",
          description: "Automatically save code",
          type: "toggle",
          value: settings.autoSave,
        },
        {
          id: "formatOnSave",
          label: "Format on Save",
          description: "Auto format code",
          type: "toggle",
          value: settings.formatOnSave,
        },
      ],
    },
    {
      id: "shortcuts",
      title: "Shortcuts",
      icon: <Keyboard className="w-5 h-5" />,
      description: "Keyboard shortcuts",
      settings: [
        {
          id: "runShortcut",
          label: "Run Code",
          description: "Execute code",
          type: "shortcut",
          value: settings.runShortcut,
        },
      ],
    },
    {
      id: "performance",
      title: "Performance",
      icon: <Zap className="w-5 h-5" />,
      description: "Execution settings",
      settings: [
        {
          id: "executionTimeout",
          label: "Execution Timeout",
          description: "Max run time",
          type: "select",
          value: settings.executionTimeout,
          options: [
            { label: "10s", value: "10" },
            { label: "30s", value: "30" },
            { label: "60s", value: "60" },
          ],
        },
      ],
    },
    {
      id: "privacy",
      title: "Privacy",
      icon: <Eye className="w-5 h-5" />,
      description: "Privacy preferences",
      settings: [
        {
          id: "telemetryEnabled",
          label: "Telemetry",
          description: "Send anonymous usage data",
          type: "toggle",
          value: settings.telemetryEnabled,
        },
      ],
    },
  ]


  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          <motion.div
            className={`fixed right-0 top-0 h-full w-full max-w-md bg-slate-900 border-l border-slate-700 shadow-2xl z-50 ${className}`}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
          >
            {/* UI stays the same */}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default SettingsPanel