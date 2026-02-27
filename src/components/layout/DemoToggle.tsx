"use client";

/**
 * Floating demo mode toggle — remove this file when real games are flowing.
 */

import { useDemo } from "@/components/providers/DemoProvider";
import { useTheme } from "@/components/providers/ThemeProvider";

export default function DemoToggle() {
  const { isDemoMode, toggleDemo } = useDemo();
  const { t } = useTheme();

  return (
    <button
      className="btn"
      onClick={toggleDemo}
      aria-label={
        isDemoMode ? "Demo mode is on. Click to disable demo data." : "Enable demo mode with placeholder data."
      }
      aria-pressed={isDemoMode}
      style={{
        position: "fixed",
        bottom: 72,
        right: 16,
        zIndex: 9999,
        padding: "8px 18px",
        borderRadius: "var(--r-full)",
        border: "none",
        background: isDemoMode ? t.accent : t.bgCard,
        color: isDemoMode ? "#fff" : t.textMuted,
        cursor: "pointer",
        fontSize: "var(--fs-md)",
        fontWeight: 700,
        boxShadow: "var(--shadow-float)",
        transition: "background 0.2s, color 0.2s, transform 0.15s",
      }}
    >
      {isDemoMode ? "Demo ON" : "Demo"}
    </button>
  );
}
