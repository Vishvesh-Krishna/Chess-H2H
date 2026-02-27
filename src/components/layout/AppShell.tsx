"use client";

import { ReactNode } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";
import Navbar from "@/components/layout/Navbar";
import DemoToggle from "@/components/layout/DemoToggle";

export default function AppShell({ children }: { children: ReactNode }) {
  const { t } = useTheme();

  return (
    <div
      style={{
        background: t.bg,
        minHeight: "100vh",
        color: t.textPrimary,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        transition: "background 0.3s ease, color 0.3s ease",
      }}
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main
        id="main-content"
        style={{
          maxWidth: "var(--container-max)",
          margin: "0 auto",
          padding: "var(--sp-lg) var(--container-pad)",
          animation: "fadeIn 0.3s ease",
        }}
      >
        {children}
      </main>
      <DemoToggle />
    </div>
  );
}
