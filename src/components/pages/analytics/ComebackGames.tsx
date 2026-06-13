import { useMemo } from "react";
import { Game } from "@/types";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";

interface ComebackGamesProps {
  games: Game[];
}

export default function ComebackGames({ games }: ComebackGamesProps) {
  const { t } = useTheme();

  const comebacks = useMemo(() => {
    return games.filter((g) => {
      const w = g.result === "1-0" ? "w" : g.result === "0-1" ? "b" : null;
      if (!w) return false;
      return (w === "w" && Math.min(...g.evals) < -2) || (w === "b" && Math.max(...g.evals) > 2);
    });
  }, [games]);

  return (
    <Card as="section" ariaLabel="Comeback games" style={{ marginBottom: "var(--sp-md)" }}>
      <h2 className="section-header" style={{ color: t.textPrimary }}>
        {"Comeback Games (" + comebacks.length + ")"}
      </h2>
      {comebacks.length === 0 ? (
        <div style={{ fontSize: "var(--fs-sm)", color: t.textMuted }}>None yet</div>
      ) : (
        <div>
          <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted, marginBottom: "var(--sp-sm)" }}>
            Eval curves overlaid:
          </div>
          <svg
            viewBox={"0 0 700 80"}
            role="img"
            aria-label={"Evaluation curves for " + Math.min(comebacks.length, 5) + " comeback games"}
            className="responsive-svg"
            style={{ background: t.bgDarkest, borderRadius: "var(--r-sm)", maxHeight: 80 }}
          >
            <title>Comeback game evaluation curves</title>
            <line x1={0} y1={40} x2={700} y2={40} stroke={t.textMuted} strokeWidth={0.5} />
            {comebacks.slice(0, 5).map((g, gi) => {
              const colors = [t.vishColor, t.nithinColor, t.accent, "#5c97bf", "#26c2a3"];
              const points = g.evals
                .map((ev, i) => {
                  return (
                    (i / Math.max(g.evals.length - 1, 1)) * 700 + "," + (40 + Math.max(-5, Math.min(5, -ev)) * 7)
                  );
                })
                .join(" ");
              return (
                <polyline
                  key={gi}
                  points={points}
                  fill="none"
                  stroke={colors[gi % 5]}
                  strokeWidth={1.5}
                  opacity={0.6}
                />
              );
            })}
          </svg>
        </div>
      )}
    </Card>
  );
}
