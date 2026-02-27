"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/providers/ThemeProvider";

const navItems = [
  { href: "/", label: "Dashboard", icon: "\u2302" },
  { href: "/live", label: "Live", icon: "\u25CF" },
  { href: "/games", label: "Games", icon: "\u265E" },
  { href: "/analytics", label: "Analytics", icon: "\u2261" },
];

export default function Navbar() {
  const { t, isDark, toggleTheme } = useTheme();
  const pathname = usePathname();

  function isActive(href: string): boolean {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <>
      {/* Desktop / Tablet top nav */}
      <nav
        className="top-nav"
        aria-label="Main navigation"
        style={{
          background: t.bgDark,
          borderBottom: "1px solid " + t.border,
          padding: "0 20px",
          justifyContent: "space-between",
          alignItems: "center",
          height: "var(--nav-height)",
        }}
      >
        <Link
          href="/"
          aria-label="Vish vs Nithin — Home"
          style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}
        >
          <div
            aria-hidden="true"
            style={{
              width: 28,
              height: 28,
              borderRadius: "var(--r-md)",
              background: "linear-gradient(135deg, " + t.green + ", " + t.vishColor + ")",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              fontWeight: 800,
              color: "#fff",
              boxShadow: "0 2px 8px rgba(129,182,76,0.3)",
            }}
          >
            {"\u2654"}
          </div>
          <span style={{ fontSize: "var(--fs-lg)", fontWeight: 800 }}>
            <span style={{ color: t.vishColor }}>Vish</span>
            <span style={{ color: t.textMuted, fontSize: "var(--fs-sm)", margin: "0 5px" }}>vs</span>
            <span style={{ color: t.nithinColor }}>Nithin</span>
          </span>
        </Link>
        <div role="list" style={{ display: "flex", height: "100%", alignItems: "center", gap: 2 }}>
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                role="listitem"
                className="nav-link"
                aria-current={active ? "page" : undefined}
                style={{
                  padding: "0 18px",
                  cursor: "pointer",
                  fontSize: "var(--fs-sm)",
                  fontWeight: 600,
                  height: "100%",
                  background: "transparent",
                  textDecoration: "none",
                  color: active ? t.green : t.textMuted,
                  borderBottom: active ? "2px solid " + t.green : "2px solid transparent",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  borderRadius: 0,
                }}
              >
                {item.href === "/live" && (
                  <span
                    aria-hidden="true"
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: pathname === "/live" ? "#e05252" : t.textMuted,
                      animation: pathname === "/live" ? "livePulse 2s infinite" : "none",
                    }}
                  />
                )}
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={toggleTheme}
            className="btn btn-ghost"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            style={{
              marginLeft: 12,
              padding: "6px 12px",
              borderRadius: "var(--r-md)",
              border: "1px solid " + t.border,
              background: t.bgCard,
              color: t.textMuted,
              cursor: "pointer",
              fontSize: "var(--fs-md)",
            }}
          >
            <span aria-hidden="true">{isDark ? "\u2600\uFE0F" : "\uD83C\uDF19"}</span>
          </button>
        </div>
      </nav>

      {/* Mobile bottom nav */}
      <nav
        className="bottom-nav"
        aria-label="Main navigation"
        style={{
          background: t.bgDark,
          borderTop: "1px solid " + t.border,
          backdropFilter: "blur(10px)",
        }}
      >
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className="bottom-nav-item"
              aria-current={active ? "page" : undefined}
              aria-label={item.label}
              style={{ color: active ? t.green : t.textMuted, position: "relative" }}
            >
              <span
                aria-hidden="true"
                style={{
                  fontSize: 18,
                  animation: item.href === "/live" && pathname === "/live" ? "livePulse 2s infinite" : "none",
                  color: item.href === "/live" && pathname === "/live" ? "#e05252" : undefined,
                }}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
              {active && (
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    bottom: 0,
                    width: 20,
                    height: 2,
                    borderRadius: 1,
                    background: t.green,
                  }}
                />
              )}
            </Link>
          );
        })}
        <button
          onClick={toggleTheme}
          className="bottom-nav-item"
          aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          style={{ color: t.textMuted, flex: "0 0 auto", width: 56 }}
        >
          <span aria-hidden="true" style={{ fontSize: 16 }}>
            {isDark ? "\u2600\uFE0F" : "\uD83C\uDF19"}
          </span>
          <span>Theme</span>
        </button>
      </nav>
    </>
  );
}
