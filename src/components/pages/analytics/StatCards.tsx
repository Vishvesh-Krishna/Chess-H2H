import { useMemo } from "react";
import { Game } from "@/types";
import { isVishWin, isNithinWin, getStreaks } from "@/lib/utils";
import { PLAYER_1, PLAYER_2 } from "@/config/players";
import { useResponsive } from "@/hooks/useResponsive";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";

interface StatCardsProps {
  games: Game[];
}

export default function StatCards({ games }: StatCardsProps) {
  const { t } = useTheme();
  const { isMobile } = useResponsive();

  const { n, dr, vElo, nElo, comebackCount } = useMemo(() => {
    const n = games.length || 1;
    const vW = games.filter(isVishWin).length;
    const nW = games.filter(isNithinWin).length;
    const dr = games.filter((g) => g.result === "1/2-1/2").length;
    const vPerf = games.length > 0 ? (vW + dr * 0.5) / games.length : 0.5;
    const clampedPerf = Math.max(0.01, Math.min(0.99, vPerf));
    const vElo = Math.round(1500 + 400 * Math.log10(clampedPerf / (1 - clampedPerf)));
    const nElo = Math.round(1500 + 400 * Math.log10((1 - clampedPerf) / clampedPerf));
    const comebackCount = games.filter((g) => {
      const w = g.result === "1-0" ? "w" : g.result === "0-1" ? "b" : null;
      if (!w) return false;
      return (w === "w" && Math.min(...g.evals) < -2) || (w === "b" && Math.max(...g.evals) > 2);
    }).length;
    return { n, dr, vElo, nElo, comebackCount };
  }, [games]);

  const streaks = useMemo(() => getStreaks(games), [games]);

  const statCards = useMemo(
    () => [
      { title: PLAYER_1 + " Elo", value: vElo, color: t.vishColor },
      { title: PLAYER_2 + " Elo", value: nElo, color: t.nithinColor },
      { title: "Comebacks", value: comebackCount, color: t.accent },
      { title: "Decisive", value: (((games.length - dr) / n) * 100).toFixed(0) + "%", color: t.green },
      { title: PLAYER_1 + " Streak", value: streaks.vMax, color: t.vishColor },
      { title: PLAYER_2 + " Streak", value: streaks.nMax, color: t.nithinColor },
    ],
    [vElo, nElo, comebackCount, games.length, dr, n, streaks.vMax, streaks.nMax, t],
  );

  return (
    <div
      role="list"
      aria-label="Key statistics"
      style={{
        display: "grid",
        gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(auto-fit, minmax(130px, 1fr))",
        gap: "var(--sp-sm)",
        marginBottom: "var(--sp-md)",
      }}
    >
      {statCards.map((s, i) => (
        <Card key={i} className={"stat-card stagger-" + (i + 1)}>
          <div className="stat-card__label">{s.title}</div>
          <div className="stat-card__value" style={{ color: s.color }}>
            {s.value}
          </div>
        </Card>
      ))}
    </div>
  );
}
