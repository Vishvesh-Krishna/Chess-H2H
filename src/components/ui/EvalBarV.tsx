"use client";

import { memo } from "react";
import { barPct } from "@/lib/utils";
import { useTheme } from "@/components/providers/ThemeProvider";

interface EvalBarVProps {
  evaluation: number;
  height?: number;
}

const EvalBarV = memo(({ evaluation, height }: EvalBarVProps) => {
  const { t } = useTheme();
  const h = height || 340;
  const pct = barPct(evaluation);
  const txt =
    Math.abs(evaluation) >= 10 ? (evaluation > 0 ? "M" : "-M") : (evaluation >= 0 ? "+" : "") + evaluation.toFixed(1);
  return (
    <div
      role="meter"
      aria-label={"Position evaluation: " + txt}
      aria-valuenow={evaluation}
      aria-valuemin={-10}
      aria-valuemax={10}
      style={{
        width: 30,
        height: h,
        borderRadius: "var(--r-sm)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        className="eval-transition"
        style={{
          height: 100 - pct + "%",
          background: t.evalBlack,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          paddingBottom: 2,
        }}
      >
        {evaluation < -0.3 && <span style={{ fontSize: "var(--fs-xs)", fontWeight: 700, color: "#ccc" }}>{txt}</span>}
      </div>
      <div
        className="eval-transition"
        style={{
          height: pct + "%",
          background: t.evalWhite,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "center",
          paddingTop: 2,
        }}
      >
        {evaluation >= -0.3 && <span style={{ fontSize: "var(--fs-xs)", fontWeight: 700, color: "#333" }}>{txt}</span>}
      </div>
    </div>
  );
});

export default EvalBarV;
