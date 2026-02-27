"use client";

import { memo, useCallback, MouseEvent } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";

interface EvalGraphProps {
  evals: number[];
  cur?: number;
  onMove?: (idx: number) => void;
  width?: number;
  height?: number;
}

const EvalGraph = memo(({ evals, cur, onMove, width, height }: EvalGraphProps) => {
  const { t } = useTheme();

  const handleClick = useCallback(
    (e: MouseEvent<SVGSVGElement>) => {
      if (!evals || evals.length === 0) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const svgWidth = rect.width;
      const idx = Math.round((x / svgWidth) * (evals.length - 1));
      if (idx >= 0 && idx < evals.length && onMove) onMove(idx);
    },
    [evals, onMove],
  );

  if (!evals || evals.length === 0) return null;

  const w = width || 400;
  const h = height || 70;
  const maxE = 5;
  const midY = h / 2;

  const pts = evals.map((ev, i) => {
    const clamped = Math.max(-maxE, Math.min(maxE, ev));
    return { x: (i / Math.max(evals.length - 1, 1)) * w, y: ((maxE - clamped) / (2 * maxE)) * h };
  });

  let wPath = "M0," + midY;
  let bPath = "M0," + midY;
  pts.forEach((p, i) => {
    if (evals[i] >= 0) {
      wPath += " L" + p.x + "," + p.y;
      bPath += " L" + p.x + "," + midY;
    } else {
      wPath += " L" + p.x + "," + midY;
      bPath += " L" + p.x + "," + p.y;
    }
  });
  wPath += " L" + w + "," + midY + " Z";
  bPath += " L" + w + "," + midY + " Z";

  const curEval = cur !== undefined && cur < evals.length ? evals[cur] : null;
  const evalText = curEval !== null ? (curEval >= 0 ? "+" : "") + curEval.toFixed(1) : "";

  return (
    <svg
      viewBox={"0 0 " + w + " " + h}
      preserveAspectRatio="none"
      role="img"
      aria-label={
        "Evaluation graph showing position advantage over " +
        evals.length +
        " moves" +
        (evalText ? ". Current evaluation: " + evalText : "")
      }
      className="responsive-svg"
      style={{ borderRadius: "var(--r-sm)", background: t.bgDarkest, cursor: "pointer", maxHeight: h }}
      onClick={handleClick}
    >
      <title>{"Evaluation graph" + (evalText ? " — Current: " + evalText : "")}</title>
      <line x1={0} y1={midY} x2={w} y2={midY} stroke="#555" strokeWidth={0.5} />
      <path d={wPath} fill="rgba(255,255,255,0.35)" />
      <path d={bPath} fill="rgba(100,100,100,0.5)" />
      {cur !== undefined && cur < pts.length && (
        <line x1={pts[cur].x} y1={0} x2={pts[cur].x} y2={h} stroke={t.accent} strokeWidth={2} />
      )}
    </svg>
  );
});

export default EvalGraph;
