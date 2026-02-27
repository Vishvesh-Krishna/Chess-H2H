"use client";

import { memo } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";

interface TimeGraphProps {
  tw: number[];
  tb: number[];
  width?: number;
  height?: number;
}

const TimeGraph = memo(({ tw, tb, width, height }: TimeGraphProps) => {
  const { t } = useTheme();
  const w = width || 380;
  const h = height || 60;
  let maxT = 1;
  tw.forEach((v) => {
    maxT = Math.max(maxT, v);
  });
  tb.forEach((v) => {
    maxT = Math.max(maxT, v);
  });
  const n = Math.max(tw.length, tb.length);

  function toPoints(times: number[]): string {
    return times
      .map((val, i) => {
        return (i / Math.max(n - 1, 1)) * w + "," + (h - 4 - (val / maxT) * (h - 8));
      })
      .join(" ");
  }

  return (
    <svg
      viewBox={"0 0 " + w + " " + h}
      preserveAspectRatio="none"
      role="img"
      aria-label={"Time per move graph. Maximum time: " + maxT + " seconds over " + n + " moves"}
      className="responsive-svg"
      style={{ background: t.bgDarkest, borderRadius: "var(--r-sm)", maxHeight: h }}
    >
      <title>{"Time per move — max " + maxT + "s"}</title>
      <polyline points={toPoints(tw)} fill="none" stroke={t.vishColor} strokeWidth={1.5} opacity={0.8} />
      <polyline points={toPoints(tb)} fill="none" stroke={t.nithinColor} strokeWidth={1.5} opacity={0.8} />
      <text x={4} y={12} fontSize={9} fill={t.textMuted}>
        {maxT}s
      </text>
    </svg>
  );
});

export default TimeGraph;
