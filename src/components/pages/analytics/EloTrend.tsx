import { useMemo } from "react";
import { Game } from "@/types";
import { PLAYER_1, PLAYER_2 } from "@/config/players";
import { isVishWin, isNithinWin, getPlayerAccuracy } from "@/lib/utils";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";

interface EloTrendProps {
  games: Game[];
}

export default function EloTrend({ games }: EloTrendProps) {
  const { t } = useTheme();

  const { vElo, nElo } = useMemo(() => {
    const n = games.length || 1;
    const vW = games.filter(isVishWin).length;
    const dr = games.filter((g) => g.result === "1/2-1/2").length;
    const vPerf = games.length > 0 ? (vW + dr * 0.5) / games.length : 0.5;
    const clampedPerf = Math.max(0.01, Math.min(0.99, vPerf));
    const vElo = Math.round(1500 + 400 * Math.log10(clampedPerf / (1 - clampedPerf)));
    const nElo = Math.round(1500 + 400 * Math.log10((1 - clampedPerf) / clampedPerf));
    return { vElo, nElo };
  }, [games]);

  return (
    <Card as="section" ariaLabel="Estimated Elo rating trend">
      <h2 className="section-header" style={{ color: t.textPrimary }}>
        Estimated Elo Trend
      </h2>
      <svg
        viewBox={"0 0 700 130"}
        role="img"
        aria-label={"Elo trend chart. " + PLAYER_1 + " estimated " + vElo + ", " + PLAYER_2 + " estimated " + nElo}
        className="responsive-svg"
        style={{ maxHeight: 130 }}
      >
        <title>{"Estimated Elo trend — " + PLAYER_1 + ": " + vElo + ", " + PLAYER_2 + ": " + nElo}</title>
        {[0, 1, 2, 3, 4].map((i) => {
          const y = 8 + i * 28;
          return (
            <g key={i}>
              <line x1={32} y1={y} x2={690} y2={y} stroke={t.border} strokeWidth={0.5} />
              <text x={0} y={y + 4} fontSize={8} fill={t.textMuted}>
                {1650 - i * 50}
              </text>
            </g>
          );
        })}
        {(["v", "n"] as const).map((p) => {
          const data = games.slice(0, 25).slice().reverse();
          const color = p === "v" ? t.vishColor : t.nithinColor;
          const points = data
            .map((g, i) => {
              const acc = p === "v" ? getPlayerAccuracy(g, PLAYER_1) : getPlayerAccuracy(g, PLAYER_2);
              return 32 + i * (658 / 24) + "," + (8 + ((1650 - (1400 + (acc - 60) * 5)) / 250) * 120);
            })
            .join(" ");
          return (
            <polyline key={p} points={points} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
          );
        })}
      </svg>
      <div
        style={{
          display: "flex",
          gap: "var(--sp-lg)",
          justifyContent: "center",
          fontSize: "var(--fs-xs)",
          marginTop: "var(--sp-xs)",
        }}
      >
        <span style={{ color: t.vishColor }}>&bull; {PLAYER_1}</span>
        <span style={{ color: t.nithinColor }}>&bull; {PLAYER_2}</span>
      </div>
    </Card>
  );
}
