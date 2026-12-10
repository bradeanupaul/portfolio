"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type LrTheme = "dark" | "light";

const STORAGE_KEY = "leadradar-theme";

type ThemeContextValue = {
  theme: LrTheme;
  setTheme: (theme: LrTheme) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStoredTheme(): LrTheme {
  if (typeof window === "undefined") return "dark";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "light" ? "light" : "dark";
}

export function LeadRadarThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<LrTheme>("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const next = readStoredTheme();
    setThemeState(next);
    document.documentElement.dataset.lrTheme = next;
    setReady(true);
  }, []);

  const setTheme = useCallback((next: LrTheme) => {
    setThemeState(next);
    document.documentElement.dataset.lrTheme = next;
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [setTheme, theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      <div
        data-lr-root
        data-lr-theme={theme}
        className={`h-dvh overflow-hidden ${ready ? "" : "lr-theme-pending"}`.trim()}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useLeadRadarTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useLeadRadarTheme must be used inside LeadRadarThemeProvider");
  }
  return ctx;
}
