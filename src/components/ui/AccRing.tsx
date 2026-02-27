"use client";

import { memo } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";

interface AccRingProps {
  value: number;
  size?: number;
  color: string;
  label?: string;
}

const AccRing = memo(({ value, size, color, label }: AccRingProps) => {
  const { t } = useTheme();
  const sz = size || 80;
  const r = (sz - 6) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - value / 100);
  return (
    <div
      role="meter"
      aria-label={(label || "Accuracy") + ": " + value + "%"}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ textAlign: "center", display: "inline-flex", flexDirection: "column", alignItems: "center" }}
    >
      <div style={{ position: "relative", width: sz, height: sz }}>
        <svg width={sz} height={sz} aria-hidden="true" style={{ transform: "rotate(-90deg)", display: "block" }}>
          <circle cx={sz / 2} cy={sz / 2} r={r} fill="none" stroke={t.bgDark} strokeWidth={6} />
          <circle
            cx={sz / 2}
            cy={sz / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={6}
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.8s ease" }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{ fontSize: sz * 0.28, fontWeight: 700, color: t.textPrimary, lineHeight: 1 }}>{value}</span>
        </div>
      </div>
      {label && <div style={{ fontSize: "var(--fs-sm)", color: t.textMuted, marginTop: 6 }}>{label}</div>}
    </div>
  );
});

export default AccRing;
