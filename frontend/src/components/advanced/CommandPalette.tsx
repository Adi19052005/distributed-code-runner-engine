import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Code,
  BarChart3,
  Moon,
  Sun,
  Monitor,
  Command,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useSubmission } from "../../contexts/SubmissionContext";

interface CommandItem {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  action: () => void;
  category: string;
  shortcut?: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { theme, setTheme, toggleTheme } = useTheme();
  const { submissions } = useSubmission();

  const commands: CommandItem[] = useMemo(
    () => [
      {
        id: "go-editor",
        title: "Go to Editor",
        description: "Open the code editor workspace",
        icon: <Code className="w-4 h-4" />,
        action: () => {
          navigate("/editor");
          onClose();
        },
        category: "Navigation",
        shortcut: "Ctrl+E",
      },
      {
        id: "go-dashboard",
        title: "Go to Dashboard",
        description: "View submission history and analytics",
        icon: <BarChart3 className="w-4 h-4" />,
        action: () => {
          navigate("/dashboard");
          onClose();
        },
        category: "Navigation",
        shortcut: "Ctrl+D",
      },

      {
        id: "theme-dark",
        title: "Switch to Dark Theme",
        description: "Enable dark mode",
        icon: <Moon className="w-4 h-4" />,
        action: () => {
          setTheme("dark");
          onClose();
        },
        category: "Theme",
      },
      {
        id: "theme-light",
        title: "Switch to Light Theme",
        description: "Enable light mode",
        icon: <Sun className="w-4 h-4" />,
        action: () => {
          setTheme("light");
          onClose();
        },
        category: "Theme",
      },
      {
        id: "theme-system",
        title: "Use System Theme",
        description: "Follow system preference",
        icon: <Monitor className="w-4 h-4" />,
        action: () => {
          setTheme("system");
          onClose();
        },
        category: "Theme",
      },
      {
        id: "toggle-theme",
        title: "Toggle Theme",
        description: "Switch between light and dark",
        icon: theme === "dark" ? (
          <Sun className="w-4 h-4" />
        ) : (
          <Moon className="w-4 h-4" />
        ),
        action: () => {
          toggleTheme();
          onClose();
        },
        category: "Theme",
        shortcut: "Ctrl+T",
      },

      ...submissions.slice(0, 5).map((submission: any) => ({
        // use the canonical id field which is a string
        id: `recent-${submission.id}`,
        title: `Recent: ${submission.language} submission`,
        description: `View ${submission.language} code from ${new Date(
          submission.createdAt
        ).toLocaleDateString()}`,
        icon: <Code className="w-4 h-4" />,
        action: () => {
          navigate("/dashboard");
          onClose();
        },
        category: "Recent",
      })),
    ],
    [navigate, onClose, setTheme, toggleTheme, theme, submissions]
  );

  const filteredCommands = useMemo(() => {
    if (!query) return commands;

    const lowerQuery = query.toLowerCase();

    return commands.filter((command) =>
      [command.title, command.description, command.category].some((field) =>
        field.toLowerCase().includes(lowerQuery)
      )
    );
  }, [commands, query]);

  const indexMap = useMemo(
    () => new Map(filteredCommands.map((c, i) => [c.id, i])),
    [filteredCommands]
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredCommands]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.ctrlKey && e.key === "e") {
        e.preventDefault();
        navigate("/editor");
        onClose();
      }

      if (e.ctrlKey && e.key === "d") {
        e.preventDefault();
        navigate("/dashboard");
        onClose();
      }

      if (e.ctrlKey && e.key === "t") {
        e.preventDefault();
        toggleTheme();
      }

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev < filteredCommands.length - 1 ? prev + 1 : prev
          );
          break;

        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
          break;

        case "Enter":
          e.preventDefault();
          filteredCommands[selectedIndex]?.action();
          break;

        case "Escape":
          onClose();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, navigate, toggleTheme, onClose]);

  const groupedCommands = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};

    filteredCommands.forEach((command) => {
      if (!groups[command.category]) {
        groups[command.category] = [];
      }
      groups[command.category].push(command);
    });

    return groups;
  }, [filteredCommands]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-20 px-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden"
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-3 p-4 border-b border-slate-700">
            <Search className="w-5 h-5 text-slate-400" />

            <input
              ref={inputRef}
              type="text"
              placeholder="Type a command or search..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent border-0 outline-none text-slate-200 placeholder-slate-400"
            />

            <div className="flex items-center gap-1 text-xs text-slate-500">
              <kbd className="px-2 py-1 bg-slate-800 rounded">↑↓</kbd>
              <kbd className="px-2 py-1 bg-slate-800 rounded">↵</kbd>
              <kbd className="px-2 py-1 bg-slate-800 rounded">Esc</kbd>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {Object.entries(groupedCommands).map(([category, items]) => (
              <div key={category}>
                <div className="px-4 py-2 text-xs font-medium text-slate-500 uppercase tracking-wider bg-slate-800/50">
                  {category}
                </div>

                {items.map((command, i) => {
                  const globalIndex = indexMap.get(command.id);
                  const isSelected = globalIndex === selectedIndex;

                  return (
                    <motion.div
                      key={command.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-blue-500/20 border-l-2 border-blue-500"
                          : "hover:bg-slate-800/50"
                      }`}
                      onClick={command.action}
                    >
                      {command.icon}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-200 truncate">
                            {command.title}
                          </span>

                          {command.shortcut && (
                            <kbd className="px-2 py-0.5 bg-slate-700 text-slate-300 rounded text-xs">
                              {command.shortcut}
                            </kbd>
                          )}
                        </div>

                        <p className="text-sm text-slate-400 truncate">
                          {command.description}
                        </p>
                      </div>

                      <ArrowRight className="w-4 h-4 text-slate-500" />
                    </motion.div>
                  );
                })}
              </div>
            ))}

            {filteredCommands.length === 0 && (
              <div className="px-4 py-8 text-center text-slate-500">
                <Command className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No commands found</p>
                <p className="text-sm">Try another search</p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default CommandPalette;