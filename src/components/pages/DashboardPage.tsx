"use client";

import { useMemo, useCallback } from "react";
import { Game } from "@/types";
import { isVishWin, isNithinWin, getStreaks, computeAchievements, getPlayerAccuracy } from "@/lib/utils";
import { PLAYER_1, PLAYER_2 } from "@/config/players";
import { useResponsive } from "@/hooks/useResponsive";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";
import AccRing from "@/components/ui/AccRing";
import DailyPuzzle from "@/components/features/DailyPuzzle";

interface DashboardPageProps {
  games: Game[];
  onSelectGame: (g: Game) => void;
  onNav: (page: string) => void;
}

export default function DashboardPage({ games, onSelectGame, onNav }: DashboardPageProps) {
  const { t } = useTheme();
  const { isMobile } = useResponsive();

  const { vWins, nWins, draws, n, vAvg, nAvg, vAvgTime, nAvgTime } = useMemo(() => {
    const n = games.length || 1;
    const vWins = games.filter(isVishWin).length;
    const nWins = games.filter(isNithinWin).length;
    const draws = games.filter((g) => {
      return g.result === "1/2-1/2";
    }).length;
    const vAvg = (
      games.reduce((s, g) => {
        return s + getPlayerAccuracy(g, PLAYER_1);
      }, 0) / n
    ).toFixed(1);
    const nAvg = (
      games.reduce((s, g) => {
        return s + getPlayerAccuracy(g, PLAYER_2);
      }, 0) / n
    ).toFixed(1);
    const vAvgTime = (
      games.reduce((s, g) => {
        const times = g.white === PLAYER_1 ? g.timesWhite : g.timesBlack;
        return (
          s +
          times.reduce((a, b) => {
            return a + b;
          }, 0) /
            times.length
        );
      }, 0) / n
    ).toFixed(1);
    const nAvgTime = (
      games.reduce((s, g) => {
        const times = g.white === PLAYER_2 ? g.timesWhite : g.timesBlack;
        return (
          s +
          times.reduce((a, b) => {
            return a + b;
          }, 0) /
            times.length
        );
      }, 0) / n
    ).toFixed(1);
    return { vWins, nWins, draws, n, vAvg, nAvg, vAvgTime, nAvgTime };
  }, [games]);

  const streaks = useMemo(() => {
    return getStreaks(games);
  }, [games]);
  const achs = useMemo(() => {
    return computeAchievements(games);
  }, [games]);

  const today = new Date();
  const todayMonth = today.getMonth();
  const todayDate = today.getDate();
  const todayGames = useMemo(() => {
    return games.filter((g) => {
      return g.date.getMonth() === todayMonth && g.date.getDate() === todayDate;
    });
  }, [games, todayMonth, todayDate]);

  const { weeks, maxC, heatRects } = useMemo(() => {
    const dayCounts: Record<string, number> = {};
    games.forEach((g) => {
      const k = g.date.toISOString().slice(0, 10);
      dayCounts[k] = (dayCounts[k] || 0) + 1;
    });
    const weeks: { key: string; count: number }[][] = [];
    const end = new Date();
    const cur = new Date(end);
    cur.setDate(cur.getDate() - 52 * 7);
    cur.setDate(cur.getDate() - cur.getDay());
    while (cur <= end) {
      const wk: { key: string; count: number }[] = [];
      for (let d = 0; d < 7; d++) {
        const dt = new Date(cur);
        dt.setDate(dt.getDate() + d);
        const key = dt.toISOString().slice(0, 10);
        wk.push({ key: key, count: dayCounts[key] || 0 });
      }
      weeks.push(wk);
      cur.setDate(cur.getDate() + 7);
    }
    const maxC = Math.max(...Object.values(dayCounts), 1);

    function heatCol(c: number): string {
      if (c === 0) return t.bgDarkest;
      const r = c / maxC;
      return r < 0.25 ? "#0e4429" : r < 0.5 ? "#006d32" : r < 0.75 ? "#26a641" : "#39d353";
    }

    const heatRects: React.ReactNode[] = [];
    weeks.forEach((wk, wi) => {
      wk.forEach((day, di) => {
        heatRects.push(
          <rect key={day.key} x={wi * 13} y={di * 13} width={10} height={10} rx={2} fill={heatCol(day.count)} />,
        );
      });
    });

    return { weeks, maxC, heatRects };
  }, [games, t.bgDarkest]);

  const handleNavGames = useCallback(() => {
    onNav("games");
  }, [onNav]);

  const ringSize = isMobile ? 64 : 80;

  return (
    <div>
      {/* Hero scoreboard */}
      <Card hero as="section" ariaLabel="Score overview" style={{ marginBottom: "var(--sp-md)" }}>
        <h1 className="sr-only">{PLAYER_1 + " vs " + PLAYER_2 + " Dashboard"}</h1>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: isMobile ? 24 : 48 }}>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "var(--fs-md)",
                fontWeight: 700,
                color: t.vishColor,
                letterSpacing: 1,
                textTransform: "uppercase",
              }}
            >
              {PLAYER_1.toUpperCase()}
            </div>
            <div style={{ fontSize: "var(--fs-hero)", fontWeight: 800, color: t.textPrimary, lineHeight: 1 }}>
              {vWins}
            </div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div aria-hidden="true" style={{ fontSize: 28, fontWeight: 300, color: t.textMuted }}>
              &mdash;
            </div>
            <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>{draws} draws</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "var(--fs-md)",
                fontWeight: 700,
                color: t.nithinColor,
                letterSpacing: 1,
                textTransform: "uppercase",
              }}
            >
              {PLAYER_2.toUpperCase()}
            </div>
            <div style={{ fontSize: "var(--fs-hero)", fontWeight: 800, color: t.textPrimary, lineHeight: 1 }}>
              {nWins}
            </div>
          </div>
        </div>
        <div
          role="img"
          aria-label={"Win ratio: " + PLAYER_1 + " " + vWins + ", Draws " + draws + ", " + PLAYER_2 + " " + nWins}
          style={{
            display: "flex",
            height: 8,
            borderRadius: "var(--r-full)",
            overflow: "hidden",
            margin: "var(--sp-md) auto 0",
            maxWidth: 360,
          }}
        >
          <div style={{ width: (vWins / n) * 100 + "%", background: t.vishColor, transition: "width 0.6s ease" }} />
          <div style={{ width: (draws / n) * 100 + "%", background: t.textMuted, transition: "width 0.6s ease" }} />
          <div style={{ width: (nWins / n) * 100 + "%", background: t.nithinColor, transition: "width 0.6s ease" }} />
        </div>
        <div style={{ textAlign: "center", fontSize: "var(--fs-sm)", color: t.textMuted, marginTop: "var(--sp-sm)" }}>
          {games.length} games played
        </div>
      </Card>

      {/* Accuracy + Streaks row */}
      <div className="mobile-stack" style={{ display: "flex", gap: "var(--sp-md)", marginBottom: "var(--sp-md)" }}>
        <Card
          style={{
            textAlign: "center",
            padding: isMobile ? "var(--sp-md)" : "var(--sp-lg) var(--sp-xl)",
            flex: "0 0 auto",
          }}
        >
          <AccRing value={parseFloat(vAvg)} size={ringSize} color={t.vishColor} label={PLAYER_1 + " Avg"} />
        </Card>
        <Card as="section" ariaLabel="Win streaks" style={{ flex: 1 }}>
          <h2 className="section-header" style={{ color: t.textPrimary }}>
            Streaks
          </h2>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--sp-xs)", fontSize: "var(--fs-sm)" }}
          >
            <div style={{ color: t.textMuted }}>{PLAYER_1} best:</div>
            <div style={{ color: t.vishColor, fontWeight: 700 }}>{streaks.vMax} wins</div>
            <div style={{ color: t.textMuted }}>{PLAYER_2} best:</div>
            <div style={{ color: t.nithinColor, fontWeight: 700 }}>{streaks.nMax} wins</div>
            <div style={{ color: t.textMuted }}>{PLAYER_1} current:</div>
            <div style={{ color: t.vishColor }}>{streaks.vCur}</div>
            <div style={{ color: t.textMuted }}>{PLAYER_2} current:</div>
            <div style={{ color: t.nithinColor }}>{streaks.nCur}</div>
          </div>
        </Card>
        <Card
          style={{
            textAlign: "center",
            padding: isMobile ? "var(--sp-md)" : "var(--sp-lg) var(--sp-xl)",
            flex: "0 0 auto",
          }}
        >
          <AccRing value={parseFloat(nAvg)} size={ringSize} color={t.nithinColor} label={PLAYER_2 + " Avg"} />
        </Card>
      </div>

      {games.length === 0 && (
        <Card
          as="section"
          ariaLabel="Get started"
          style={{
            marginBottom: "var(--sp-md)",
            padding: "var(--sp-xl)",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "var(--fs-lg)", fontWeight: 700, color: t.textPrimary, marginBottom: "var(--sp-sm)" }}>
            No games yet
          </div>
          <div style={{ fontSize: "var(--fs-sm)", color: t.textMuted, marginBottom: "var(--sp-md)" }}>
            Import your first game to get started with analysis, or enable demo mode to explore.
          </div>
          <button
            className="btn btn-primary"
            onClick={function () {
              onNav("games");
            }}
            style={{
              padding: "8px 20px",
              borderRadius: "var(--r-sm)",
              background: t.green,
              color: "#fff",
              fontSize: "var(--fs-sm)",
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
            }}
          >
            Import Your First Game
          </button>
        </Card>
      )}

      {/* Stats row */}
      <div
        className="mobile-grid-1"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--sp-md)", marginBottom: "var(--sp-md)" }}
      >
        <Card as="section" ariaLabel="Games on this date">
          <h2 className="section-header" style={{ color: t.textPrimary }}>
            This Day in History
          </h2>
          {todayGames.length > 0 ? (
            todayGames.map((g) => {
              return (
                <div
                  key={g.id}
                  role="button"
                  tabIndex={0}
                  className="clickable"
                  style={{ fontSize: "var(--fs-sm)", color: t.textSecondary, marginBottom: 3 }}
                  onClick={function () {
                    onSelectGame(g);
                  }}
                  onKeyDown={function (e) {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectGame(g);
                    }
                  }}
                >
                  {g.dateStr}: {g.white} vs {g.black} &mdash; <b>{g.result}</b>
                </div>
              );
            })
          ) : (
            <div style={{ fontSize: "var(--fs-sm)", color: t.textMuted }}>No games on this date</div>
          )}
        </Card>
        <Card as="section" ariaLabel="Rivalry statistics">
          <h2 className="section-header" style={{ color: t.textPrimary }}>
            Rivalry Stats
          </h2>
          <div style={{ fontSize: "var(--fs-sm)", color: t.textSecondary, lineHeight: 1.8 }}>
            {PLAYER_1 + " averages "}
            <b style={{ color: t.vishColor }}>{vAvgTime}s</b>
            {" per move"}
            <br />
            {PLAYER_2 + " averages "}
            <b style={{ color: t.nithinColor }}>{nAvgTime}s</b>
            {" per move"}
            <br />
            {parseFloat(vAvgTime) > parseFloat(nAvgTime) ? PLAYER_1 + " thinks longer" : PLAYER_2 + " thinks longer"}
            {" by " + Math.abs(parseFloat(vAvgTime) - parseFloat(nAvgTime)).toFixed(1) + "s"}
          </div>
        </Card>
      </div>

      {/* Activity heatmap */}
      <Card as="section" ariaLabel="Game activity calendar" style={{ marginBottom: "var(--sp-md)" }}>
        <h2 className="section-header" style={{ color: t.textPrimary }}>
          Activity
        </h2>
        <div style={{ overflowX: "auto", paddingBottom: "var(--sp-xs)" }}>
          <svg
            width={weeks.length * 13 + 10}
            height={98}
            role="img"
            aria-label={"Activity heatmap showing " + games.length + " games played"}
          >
            <title>Game activity heatmap</title>
            {heatRects}
          </svg>
        </div>
      </Card>

      {/* Achievements */}
      <Card as="section" ariaLabel="Achievements" style={{ marginBottom: "var(--sp-md)" }}>
        <h2 className="section-header" style={{ color: t.textPrimary }}>
          Achievements
        </h2>
        <div role="list" className="flex flex-wrap gap-sm">
          {achs.map((a, i) => {
            return (
              <div
                key={i}
                role="listitem"
                className="hover-lift"
                style={{
                  background: t.bgDark,
                  borderRadius: "var(--r-md)",
                  padding: "8px 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--sp-sm)",
                  border: "1px solid " + t.border,
                }}
              >
                <span aria-hidden="true" style={{ fontSize: 18 }}>
                  {a.icon}
                </span>
                <div>
                  <div style={{ fontSize: "var(--fs-sm)", fontWeight: 600, color: t.textPrimary }}>{a.name}</div>
                  <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>{a.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Recent Games + Daily Puzzle */}
      <div
        className="mobile-grid-1"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--sp-md)", marginBottom: "var(--sp-md)" }}
      >
        <Card as="section" ariaLabel="Recent games">
          <div className="flex justify-between mb-md">
            <h2 className="section-header" style={{ color: t.textPrimary, marginBottom: 0 }}>
              Recent Games
            </h2>
            <button
              className="btn btn-ghost"
              onClick={handleNavGames}
              style={{
                fontSize: "var(--fs-sm)",
                color: t.green,
                fontWeight: 600,
                background: "none",
                border: "none",
                padding: "var(--sp-xs)",
              }}
            >
              View All
            </button>
          </div>
          {games.slice(0, 6).map((g) => {
            const vW = isVishWin(g);
            const nW = isNithinWin(g);
            return (
              <div
                key={g.id}
                role="button"
                tabIndex={0}
                className="game-row"
                onClick={function () {
                  onSelectGame(g);
                }}
                onKeyDown={function (e) {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectGame(g);
                  }
                }}
                aria-label={g.white + " vs " + g.black + ", result " + g.result + ", " + g.opening}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 10px",
                  borderRadius: "var(--r-sm)",
                  cursor: "pointer",
                  marginBottom: 2,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-sm)" }}>
                  <div
                    aria-hidden="true"
                    style={{
                      width: 3,
                      height: 22,
                      borderRadius: 2,
                      background: vW ? t.vishColor : nW ? t.nithinColor : t.textMuted,
                    }}
                  />
                  <div>
                    <div style={{ fontSize: "var(--fs-sm)", color: t.textPrimary }}>
                      {g.white} vs {g.black}
                    </div>
                    <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>{g.opening}</div>
                  </div>
                </div>
                <div
                  style={{
                    fontSize: "var(--fs-sm)",
                    fontWeight: 700,
                    color: vW ? t.vishColor : nW ? t.nithinColor : t.textMuted,
                  }}
                >
                  {g.result}
                </div>
              </div>
            );
          })}
        </Card>
        <DailyPuzzle games={games} />
      </div>
    </div>
  );
}
