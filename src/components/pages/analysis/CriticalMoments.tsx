"use client";

import { CLASS_CFG } from "@/config/theme";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";

interface CriticalMoment {
  idx: number;
  prev: number;
  eval: number;
  swing: number;
}

interface CriticalMomentsProps {
  critical: CriticalMoment[];
  goTo: (idx: number) => void;
}

export default function CriticalMoments({ critical, goTo }: CriticalMomentsProps) {
  const { t } = useTheme();

  return (
    <Card as="section" ariaLabel="Critical moments" style={{ marginTop: "var(--sp-md)" }}>
      <h2 className="section-header" style={{ color: t.textPrimary }}>
        Critical Moments
      </h2>
      <div role="list" style={{ display: "flex", gap: "var(--sp-md)", flexWrap: "wrap" }}>
        {critical.map((cm, i) => {
          const col =
            cm.swing > 2
              ? CLASS_CFG.blunder.color
              : cm.swing > 1
                ? CLASS_CFG.mistake.color
                : CLASS_CFG.inaccuracy.color;
          return (
            <div key={i} role="listitem">
              <div
                role="button"
                tabIndex={0}
                className="card-interactive"
                onClick={function () {
                  goTo(cm.idx);
                }}
                onKeyDown={function (e) {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    goTo(cm.idx);
                  }
                }}
                aria-label={
                  "Move " +
                  (Math.floor(cm.idx / 2) + 1) +
                  ", eval swing from " +
                  cm.prev.toFixed(1) +
                  " to " +
                  cm.eval.toFixed(1) +
                  ", swing " +
                  cm.swing.toFixed(1)
                }
                style={{
                  background: t.bgDark,
                  borderRadius: "var(--r-md)",
                  padding: "10px 14px",
                  cursor: "pointer",
                  border: "1px solid " + t.border,
                  flex: "1 1 140px",
                  transition: "transform 0.15s, box-shadow 0.15s",
                }}
              >
                <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>
                  {"Move " + (Math.floor(cm.idx / 2) + 1)}
                </div>
                <div style={{ fontSize: "var(--fs-lg)", fontWeight: 700, color: col }}>
                  {(cm.prev >= 0 ? "+" : "") +
                    cm.prev.toFixed(1) +
                    " \u2192 " +
                    (cm.eval >= 0 ? "+" : "") +
                    cm.eval.toFixed(1)}
                </div>
                <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>{"Swing: " + cm.swing.toFixed(1)}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
