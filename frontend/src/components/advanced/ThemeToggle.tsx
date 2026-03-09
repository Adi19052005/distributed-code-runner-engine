import { motion } from "framer-motion";
import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";

interface ThemeToggleProps {
  variant?: "button" | "icon" | "minimal";
  className?: string;
}

export function ThemeToggle({ variant = "button", className = "" }: ThemeToggleProps) {
  const { theme, actualTheme, setTheme } = useTheme();

  const themes = [
    { key: "light" as const, label: "Light", icon: Sun },
    { key: "dark" as const, label: "Dark", icon: Moon },
    { key: "system" as const, label: "System", icon: Monitor },
  ];

  const toggleTheme = () => {
    if (actualTheme === "dark") {
      setTheme("light");
    } else {
      setTheme("dark");
    }
  };

  // Minimal Toggle
  if (variant === "minimal") {
    return (
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className={`p-2 rounded-lg transition-colors ${
          actualTheme === "dark"
            ? "hover:bg-slate-800 text-slate-300"
            : "hover:bg-slate-100 text-slate-700"
        } ${className}`}
      >
        <motion.div
          initial={false}
          animate={{ rotate: actualTheme === "dark" ? 0 : 180 }}
          transition={{ duration: 0.3 }}
        >
          {actualTheme === "dark" ? (
            <Moon className="w-5 h-5" />
          ) : (
            <Sun className="w-5 h-5" />
          )}
        </motion.div>
      </motion.button>
    );
  }

  // Icon Variant
  if (variant === "icon") {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        {themes.map(({ key, label, icon: Icon }) => (
          <motion.button
            key={key}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setTheme(key)}
            aria-label={label}
            className={`relative p-2 rounded-lg transition-colors ${
              theme === key
                ? actualTheme === "dark"
                  ? "text-blue-400"
                  : "text-blue-600"
                : actualTheme === "dark"
                ? "hover:bg-slate-800 text-slate-300"
                : "hover:bg-slate-100 text-slate-700"
            }`}
          >
            {theme === key && (
              <motion.div
                layoutId="activeThemeIcon"
                className="absolute inset-0 bg-blue-500/20 border border-blue-500/30 rounded-lg"
                transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            )}

            <Icon className="w-5 h-5 relative z-10" />
          </motion.button>
        ))}
      </div>
    );
  }

  // Default Button Variant
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-sm text-slate-400">Theme:</span>

      <div className="flex bg-slate-800 rounded-lg p-1">
        {themes.map(({ key, label, icon: Icon }) => (
          <motion.button
            key={key}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setTheme(key)}
            aria-label={label}
            className={`relative flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              theme === key
                ? "text-white"
                : "text-slate-300 hover:text-white hover:bg-slate-700"
            }`}
          >
            {theme === key && (
              <motion.div
                layoutId="activeThemeButton"
                className="absolute inset-0 bg-blue-500 rounded-md"
                transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            )}

            <Icon className="w-4 h-4 relative z-10" />
            <span className="relative z-10">{label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

export default ThemeToggle;