"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Theme } from "@/types";
import { darkTheme, lightTheme } from "@/config/theme";

interface ThemeContextValue {
  t: Theme;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  t: darkTheme,
  isDark: true,
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

function syncCSSVars(t: Theme, isDark: boolean) {
  const root = document.documentElement;
  root.setAttribute("data-theme", isDark ? "dark" : "light");
  root.style.setProperty("--c-bg", t.bg);
  root.style.setProperty("--c-bg-card", t.bgCard);
  root.style.setProperty("--c-bg-dark", t.bgDark);
  root.style.setProperty("--c-bg-hover", t.bgHover);
  root.style.setProperty("--c-border", t.border);
  root.style.setProperty("--c-border-light", t.borderLight);
  root.style.setProperty("--c-text-primary", t.textPrimary);
  root.style.setProperty("--c-text-secondary", t.textSecondary);
  root.style.setProperty("--c-text-muted", t.textMuted);
  root.style.setProperty("--c-green", t.green);
  root.style.setProperty("--c-accent", t.accent);
  root.style.setProperty("--c-vish", t.vishColor);
  root.style.setProperty("--c-nithin", t.nithinColor);
  root.style.setProperty("--c-bg-darkest", t.bgDarkest);
  root.style.setProperty("--c-eval-white", t.evalWhite);
  root.style.setProperty("--c-eval-black", t.evalBlack);
  root.style.setProperty("--c-sq-light", t.sqLight);
  root.style.setProperty("--c-sq-dark", t.sqDark);
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(true);
  const t = isDark ? darkTheme : lightTheme;

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "light") setIsDark(false);
  }, []);

  useEffect(() => {
    syncCSSVars(t, isDark);
  }, [t, isDark]);

  function toggleTheme() {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  }

  return <ThemeContext.Provider value={{ t, isDark, toggleTheme }}>{children}</ThemeContext.Provider>;
}
