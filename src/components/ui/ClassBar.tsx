"use client";

import { memo, useMemo } from "react";
import { ClassificationType } from "@/types";
import { CLASS_CFG, CLASS_LIST } from "@/config/theme";

interface ClassBarProps {
  classifications: ClassificationType[];
  isWhite: boolean;
}

const ClassBar = memo(({ classifications, isWhite }: ClassBarProps) => {
  const { counts, playerMoves } = useMemo(() => {
    const playerMoves = classifications.filter((_, i) => {
      return isWhite ? i % 2 === 0 : i % 2 === 1;
    });
    const counts: Record<string, number> = {};
    CLASS_LIST.forEach((c) => {
      counts[c] = playerMoves.filter((m) => {
        return m === c;
      }).length;
    });
    return { counts, playerMoves };
  }, [classifications, isWhite]);

  const bars = CLASS_LIST.map((cat) => {
    const pct = playerMoves.length > 0 ? (counts[cat] / playerMoves.length) * 100 : 0;
    if (pct < 0.5) return null;
    return (
      <div
        key={cat}
        style={{ width: pct + "%", background: CLASS_CFG[cat].color, minWidth: 2, transition: "width 0.5s ease" }}
      />
    );
  });

  const rows = CLASS_LIST.map((cat) => {
    return (
      <div
        key={cat}
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "3px 0" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            aria-hidden="true"
            style={{
              width: 18,
              height: 18,
              borderRadius: "var(--r-sm)",
              background: CLASS_CFG[cat].bg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "var(--fs-xs)",
              color: CLASS_CFG[cat].color,
              fontWeight: 700,
            }}
          >
            {CLASS_CFG[cat].icon}
          </span>
          <span style={{ fontSize: "var(--fs-sm)", color: "var(--c-text-secondary)" }}>{CLASS_CFG[cat].label}</span>
        </div>
        <span
          style={{
            fontSize: "var(--fs-md)",
            fontWeight: 600,
            color: counts[cat] > 0 ? "var(--c-text-primary)" : "var(--c-text-muted)",
          }}
        >
          {counts[cat]}
        </span>
      </div>
    );
  });

  return (
    <div role="list" aria-label={"Move classifications for " + (isWhite ? "White" : "Black")}>
      <div
        aria-hidden="true"
        style={{
          display: "flex",
          gap: 1,
          height: 20,
          borderRadius: "var(--r-sm)",
          overflow: "hidden",
          marginBottom: "var(--sp-sm)",
        }}
      >
        {bars}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2px var(--sp-md)" }}>{rows}</div>
    </div>
  );
});

ClassBar.displayName = "ClassBar";
export default ClassBar;
