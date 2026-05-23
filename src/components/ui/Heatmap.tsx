"use client";

import { memo, useMemo } from "react";

interface HeatmapProps {
  data: number[][];
  size?: number;
  label?: string;
}

const Heatmap = memo(({ data, size, label }: HeatmapProps) => {
  const s = size || 160;
  const sq = s / 8;

  const { rects, maxV } = useMemo(() => {
    let maxV = 1;
    data.forEach((row) => {
      row.forEach((v) => {
        maxV = Math.max(maxV, v);
      });
    });

    const rects: React.ReactNode[] = [];
    data.forEach((row, r) => {
      row.forEach((v, c) => {
        rects.push(
          <rect
            key={r + "-" + c}
            x={c * sq}
            y={r * sq}
            width={sq - 1}
            height={sq - 1}
            rx={2}
            style={{
              fill: v === 0 ? "var(--c-bg-darkest)" : "rgba(129,182,76," + (0.1 + 0.9 * (v / maxV)) + ")",
            }}
          />,
        );
      });
    });

    return { rects, maxV };
  }, [data, sq]);

  return (
    <div>
      {label && (
        <div
          style={{
            fontSize: "var(--fs-sm)",
            color: "var(--c-text-muted)",
            marginBottom: "var(--sp-xs)",
            textAlign: "center",
          }}
        >
          {label}
        </div>
      )}
      <svg
        viewBox={"0 0 " + s + " " + s}
        role="img"
        aria-label={(label || "Heatmap") + ". Hottest square has " + maxV + " occurrences"}
        className="responsive-svg"
        style={{ maxWidth: s }}
      >
        <title>{label || "Heatmap"}</title>
        {rects}
      </svg>
    </div>
  );
});

Heatmap.displayName = "Heatmap";
export default Heatmap;
