import { createContext, useContext, type ReactNode, useEffect, useState } from "react";

export type Theme = "dark" | "light" | "system";

interface ThemeContextType {
  theme: Theme;
  actualTheme: "dark" | "light";
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {

  const getInitialTheme = (): Theme => {
    const saved = localStorage.getItem("dcr_theme");
    if (saved === "dark" || saved === "light" || saved === "system") {
      return saved;
    }
    return "dark";
  };

  const [theme, setThemeState] = useState<Theme>(getInitialTheme);
  const [actualTheme, setActualTheme] = useState<"dark" | "light">("dark");

  /*
  Resolve actual theme
  */
  useEffect(() => {

    const updateActualTheme = () => {

      if (theme === "system") {
        const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        setActualTheme(systemDark ? "dark" : "light");
      } else {
        setActualTheme(theme);
      }

    };

    updateActualTheme();

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = () => {
      if (theme === "system") {
        updateActualTheme();
      }
    };

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };

  }, [theme]);

  /*
  Apply theme to HTML root
  */
  useEffect(() => {

    const root = document.documentElement;

    root.classList.remove("light", "dark");
    root.classList.add(actualTheme);

    const metaThemeColor = document.querySelector(
      'meta[name="theme-color"]'
    );

    if (metaThemeColor) {
      metaThemeColor.setAttribute(
        "content",
        actualTheme === "dark" ? "#0f172a" : "#ffffff"
      );
    }

  }, [actualTheme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem("dcr_theme", newTheme);
  };

  /*
  Toggle between light and dark
  */
  const toggleTheme = () => {
    const next = actualTheme === "dark" ? "light" : "dark";
    setTheme(next);
  };

  /*
  Custom event listener (optional)
  */
  useEffect(() => {

    const handleThemeToggle = () => {
      toggleTheme();
    };

    window.addEventListener("theme-toggle", handleThemeToggle);

    return () => {
      window.removeEventListener("theme-toggle", handleThemeToggle);
    };

  }, [actualTheme]);

  const value: ThemeContextType = {
    theme,
    actualTheme,
    setTheme,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );

}

export function useTheme() {

  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }

  return context;

}