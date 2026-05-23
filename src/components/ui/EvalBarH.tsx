"use client";

import { memo } from "react";
import { barPct } from "@/lib/utils";

interface EvalBarHProps {
  evaluation: number;
}

const EvalBarH = memo(({ evaluation }: EvalBarHProps) => {
  const pct = barPct(evaluation);
  const txt = (evaluation >= 0 ? "+" : "") + evaluation.toFixed(1);
  return (
    <div
      role="meter"
      aria-label={"Position evaluation: " + txt}
      aria-valuenow={evaluation}
      aria-valuemin={-10}
      aria-valuemax={10}
      style={{ display: "flex", height: 24, borderRadius: "var(--r-sm)", overflow: "hidden", width: "100%" }}
    >
      <div
        className="eval-transition"
        style={{
          width: pct + "%",
          background: "var(--c-eval-white)",
          display: "flex",
          alignItems: "center",
          paddingLeft: 6,
        }}
      >
        {evaluation >= 0 && <span style={{ fontSize: "var(--fs-xs)", fontWeight: 700, color: "#333" }}>{txt}</span>}
      </div>
      <div
        className="eval-transition"
        style={{
          width: 100 - pct + "%",
          background: "var(--c-eval-black)",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          paddingRight: 6,
        }}
      >
        {evaluation < 0 && <span style={{ fontSize: "var(--fs-xs)", fontWeight: 700, color: "#aaa" }}>{txt}</span>}
      </div>
    </div>
  );
});

EvalBarH.displayName = "EvalBarH";
export default EvalBarH;
