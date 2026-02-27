"use client";

import { useMemo } from "react";
import { Game } from "@/types";
import { CLASS_CFG, CLASS_LIST } from "@/config/theme";
import { fenToBoard } from "@/lib/chess";
import { isVishWin, isNithinWin, getStreaks } from "@/lib/utils";
import { useResponsive, useContainerWidth } from "@/hooks/useResponsive";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";
import Heatmap from "@/components/ui/Heatmap";
import OpeningExplorer from "@/components/features/OpeningExplorer";
import GameCompare from "@/components/features/GameCompare";

interface AnalyticsPageProps {
  games: Game[];
}

export default function AnalyticsPage({ games }: AnalyticsPageProps) {
  const { t } = useTheme();
  const { isMobile } = useResponsive();
  const { ref: containerRef, containerWidth } = useContainerWidth(0);

  const { n, vW, nW, dr, vElo, nElo, whiteWR } = useMemo(() => {
    const n = games.length || 1;
    const vW = games.filter(isVishWin).length;
    const nW = games.filter(isNithinWin).length;
    const dr = games.filter((g) => {
      return g.result === "1/2-1/2";
    }).length;
    const vPerf = games.length > 0 ? (vW + dr * 0.5) / games.length : 0.5;
    const clampedPerf = Math.max(0.01, Math.min(0.99, vPerf));
    const vElo = Math.round(1500 + 400 * Math.log10(clampedPerf / (1 - clampedPerf)));
    const nElo = Math.round(1500 + 400 * Math.log10((1 - clampedPerf) / clampedPerf));
    const whiteWins = games.filter((g) => {
      return g.result === "1-0";
    }).length;
    const whiteWR = ((whiteWins / n) * 100).toFixed(1);
    return { n, vW, nW, dr, vElo, nElo, whiteWR };
  }, [games]);

  const streaks = useMemo(() => {
    return getStreaks(games);
  }, [games]);

  const { gc, totalC } = useMemo(() => {
    let allC: string[] = [];
    games.forEach((g) => {
      allC = allC.concat(g.moveClassifications);
    });
    const totalC = allC.length || 1;
    const gc: Record<string, number> = {};
    CLASS_LIST.forEach((c) => {
      gc[c] = allC.filter((m) => {
        return m === c;
      }).length;
    });
    return { gc, totalC };
  }, [games]);

  const { bb, maxBB } = useMemo(() => {
    const bb: Record<string, number> = { "1-10": 0, "11-20": 0, "21-30": 0, "31-40": 0, "41+": 0 };
    games.forEach((g) => {
      g.moveClassifications.forEach((c, i) => {
        if (c === "blunder" || c === "miss") {
          const mn = Math.floor(i / 2) + 1;
          if (mn <= 10) bb["1-10"]++;
          else if (mn <= 20) bb["11-20"]++;
          else if (mn <= 30) bb["21-30"]++;
          else if (mn <= 40) bb["31-40"]++;
          else bb["41+"]++;
        }
      });
    });
    const maxBB = Math.max(...Object.values(bb), 1);
    return { bb, maxBB };
  }, [games]);

  const ph = useMemo(() => {
    const ph: {
      v: { op: number[]; mid: number[]; end: number[] };
      n: { op: number[]; mid: number[]; end: number[] };
    } = { v: { op: [], mid: [], end: [] }, n: { op: [], mid: [], end: [] } };
    games.forEach((g) => {
      const vIsW = g.white === "Vish";
      g.evals.forEach((ev, i) => {
        const isV = (i % 2 === 0) === vIsW;
        const loss = i > 0 ? Math.abs(ev - g.evals[i - 1]) : 0;
        const mn = Math.floor(i / 2) + 1;
        const p = isV ? "v" : "n";
        if (mn <= 10) ph[p].op.push(loss);
        else if (mn <= 30) ph[p].mid.push(loss);
        else ph[p].end.push(loss);
      });
    });
    return ph;
  }, [games]);

  function avg(a: number[]): string {
    return a.length
      ? (
          (a.reduce((s, v) => {
            return s + v;
          }, 0) /
            a.length) *
          100
        ).toFixed(0)
      : "\u2014";
  }

  const comebacks = useMemo(() => {
    return games.filter((g) => {
      const w = g.result === "1-0" ? "w" : g.result === "0-1" ? "b" : null;
      if (!w) return false;
      return (w === "w" && Math.min(...g.evals) < -2) || (w === "b" && Math.max(...g.evals) > 2);
    });
  }, [games]);

  const topOps = useMemo(() => {
    const openingMatrix: Record<string, { vW: number; nW: number; dr: number; total: number }> = {};
    games.forEach((g) => {
      if (!openingMatrix[g.opening]) openingMatrix[g.opening] = { vW: 0, nW: 0, dr: 0, total: 0 };
      openingMatrix[g.opening].total++;
      if (isVishWin(g)) openingMatrix[g.opening].vW++;
      else if (isNithinWin(g)) openingMatrix[g.opening].nW++;
      else openingMatrix[g.opening].dr++;
    });
    return Object.entries(openingMatrix)
      .sort((a, b) => {
        return b[1].total - a[1].total;
      })
      .slice(0, 8);
  }, [games]);

  const knightHeat = useMemo(() => {
    const knightHeat: number[][] = [];
    for (let r = 0; r < 8; r++) {
      knightHeat[r] = [0, 0, 0, 0, 0, 0, 0, 0];
    }
    games.forEach((g) => {
      g.fens.forEach((fen) => {
        const b = fenToBoard(fen);
        for (let r = 0; r < 8; r++)
          for (let c = 0; c < 8; c++) {
            if (b[r][c] === "N" || b[r][c] === "n") knightHeat[r][c]++;
          }
      });
    });
    return knightHeat;
  }, [games]);

  const statCards = useMemo(() => {
    return [
      { title: "Vish Elo", value: vElo, color: t.vishColor },
      { title: "Nithin Elo", value: nElo, color: t.nithinColor },
      { title: "Comebacks", value: comebacks.length, color: t.accent },
      { title: "Decisive", value: (((games.length - dr) / n) * 100).toFixed(0) + "%", color: t.green },
      { title: "Vish Streak", value: streaks.vMax, color: t.vishColor },
      { title: "Nithin Streak", value: streaks.nMax, color: t.nithinColor },
    ];
  }, [vElo, nElo, comebacks.length, games.length, dr, n, streaks.vMax, streaks.nMax, t]);

  return (
    <div ref={containerRef}>
      <h1 className="sr-only">Analytics</h1>

      {/* Stat cards */}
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
        {statCards.map((s, i) => {
          return (
            <Card key={i} style={{ padding: "var(--sp-md) var(--sp-lg)" }} className={"stagger-" + (i + 1)}>
              <div
                style={{
                  fontSize: "var(--fs-xs)",
                  color: t.textMuted,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                {s.title}
              </div>
              <div style={{ fontSize: "var(--fs-2xl)", fontWeight: 800, color: s.color, marginTop: 2 }}>{s.value}</div>
            </Card>
          );
        })}
      </div>

      {/* Game Comparison */}
      <div style={{ marginBottom: "var(--sp-md)" }}>
        <GameCompare games={games} />
      </div>

      {/* Move quality */}
      <Card as="section" ariaLabel="Overall move quality distribution" style={{ marginBottom: "var(--sp-md)" }}>
        <h2 className="section-header" style={{ color: t.textPrimary }}>
          Overall Move Quality
        </h2>
        <div
          aria-hidden="true"
          style={{
            display: "flex",
            gap: 1,
            height: 24,
            borderRadius: "var(--r-sm)",
            overflow: "hidden",
            marginBottom: "var(--sp-md)",
          }}
        >
          {CLASS_LIST.map((cat) => {
            const pct = (gc[cat] / totalC) * 100;
            if (pct < 0.3) return null;
            return (
              <div
                key={cat}
                style={{
                  width: pct + "%",
                  background: CLASS_CFG[cat].color,
                  minWidth: 2,
                  transition: "width 0.5s ease",
                }}
              />
            );
          })}
        </div>
        <div
          role="list"
          style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(5, 1fr)",
            gap: "var(--sp-sm)",
          }}
        >
          {CLASS_LIST.map((cat) => {
            return (
              <div
                key={cat}
                role="listitem"
                className="hover-lift"
                style={{
                  textAlign: "center",
                  padding: "8px 4px",
                  borderRadius: "var(--r-md)",
                  background: CLASS_CFG[cat].bg,
                  transition: "transform 0.2s",
                }}
              >
                <div style={{ fontSize: "var(--fs-lg)", fontWeight: 700, color: CLASS_CFG[cat].color }}>{gc[cat]}</div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 2, marginTop: 2 }}>
                  <span aria-hidden="true" style={{ fontSize: "var(--fs-xs)", color: CLASS_CFG[cat].color }}>
                    {CLASS_CFG[cat].icon}
                  </span>
                  <span style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>{CLASS_CFG[cat].label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Opening matchups + Blunder/CPL */}
      <div
        className="mobile-grid-1"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--sp-md)", marginBottom: "var(--sp-md)" }}
      >
        <Card as="section" ariaLabel="Opening matchup results">
          <h2 className="section-header" style={{ color: t.textPrimary }}>
            Opening Matchups
          </h2>
          {topOps.map((entry) => {
            const name = entry[0];
            const s = entry[1];
            return (
              <div key={name} style={{ marginBottom: "var(--sp-sm)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ fontSize: "var(--fs-sm)", color: t.textSecondary }}>{name}</span>
                  <span style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>{s.total} games</span>
                </div>
                <div
                  role="img"
                  aria-label={name + ": Vish " + s.vW + ", Draws " + s.dr + ", Nithin " + s.nW}
                  style={{ display: "flex", height: 8, borderRadius: "var(--r-sm)", overflow: "hidden" }}
                >
                  <div
                    style={{ width: (s.vW / s.total) * 100 + "%", background: t.vishColor, transition: "width 0.5s" }}
                  />
                  <div
                    style={{ width: (s.dr / s.total) * 100 + "%", background: t.textMuted, transition: "width 0.5s" }}
                  />
                  <div
                    style={{ width: (s.nW / s.total) * 100 + "%", background: t.nithinColor, transition: "width 0.5s" }}
                  />
                </div>
              </div>
            );
          })}
        </Card>

        <div className="flex-col gap-md">
          <Card as="section" ariaLabel="Blunder distribution by move number">
            <h2 className="section-header" style={{ color: t.textPrimary }}>
              Blunder Distribution
            </h2>
            {Object.entries(bb).map((entry) => {
              return (
                <div
                  key={entry[0]}
                  style={{ display: "flex", alignItems: "center", gap: "var(--sp-sm)", marginBottom: "var(--sp-xs)" }}
                >
                  <span style={{ width: 36, fontSize: "var(--fs-xs)", color: t.textMuted, textAlign: "right" }}>
                    {"Moves " + entry[0]}
                  </span>
                  <div
                    style={{
                      flex: 1,
                      height: 16,
                      background: t.bgDark,
                      borderRadius: "var(--r-sm)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: (entry[1] / maxBB) * 100 + "%",
                        height: "100%",
                        background: CLASS_CFG.blunder.color,
                        borderRadius: "var(--r-sm)",
                        transition: "width 0.5s",
                      }}
                    />
                  </div>
                  <span style={{ width: 22, fontSize: "var(--fs-sm)", fontWeight: 600, color: t.textSecondary }}>
                    {entry[1]}
                  </span>
                </div>
              );
            })}
          </Card>
          <Card as="section" ariaLabel="Average centipawn loss by game phase">
            <h2 className="section-header" style={{ color: t.textPrimary }}>
              Avg CPL by Phase
            </h2>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th
                    scope="col"
                    style={{
                      textAlign: "left",
                      fontSize: "var(--fs-xs)",
                      color: t.textMuted,
                      paddingBottom: "var(--sp-xs)",
                    }}
                  >
                    Phase
                  </th>
                  <th scope="col" style={{ textAlign: "center", fontSize: "var(--fs-xs)", color: t.vishColor }}>
                    Vish
                  </th>
                  <th scope="col" style={{ textAlign: "center", fontSize: "var(--fs-xs)", color: t.nithinColor }}>
                    Nithin
                  </th>
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    ["Opening", "op"],
                    ["Middle", "mid"],
                    ["Endgame", "end"],
                  ] as [string, "op" | "mid" | "end"][]
                ).map((row) => {
                  return (
                    <tr key={row[1]}>
                      <th
                        scope="row"
                        style={{
                          fontSize: "var(--fs-sm)",
                          color: t.textSecondary,
                          padding: "var(--sp-xs) 0",
                          fontWeight: 400,
                          textAlign: "left",
                        }}
                      >
                        {row[0]}
                      </th>
                      <td
                        style={{ textAlign: "center", fontSize: "var(--fs-lg)", fontWeight: 700, color: t.vishColor }}
                      >
                        {avg(ph.v[row[1]])}
                      </td>
                      <td
                        style={{ textAlign: "center", fontSize: "var(--fs-lg)", fontWeight: 700, color: t.nithinColor }}
                      >
                        {avg(ph.n[row[1]])}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </div>
      </div>

      {/* White advantage + Knight heatmap */}
      <div
        className="mobile-grid-1"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--sp-md)", marginBottom: "var(--sp-md)" }}
      >
        <Card as="section" ariaLabel="First move advantage statistics">
          <h2 className="section-header" style={{ color: t.textPrimary }}>
            First Move Advantage
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-lg)" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "var(--fs-2xl)", fontWeight: 800, color: t.textPrimary }}>{whiteWR}%</div>
              <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>White win rate</div>
            </div>
            <div style={{ flex: 1 }}>
              <div
                role="img"
                aria-label={"White wins " + whiteWR + "% of games"}
                style={{
                  display: "flex",
                  height: 14,
                  borderRadius: "var(--r-sm)",
                  overflow: "hidden",
                  marginBottom: "var(--sp-xs)",
                }}
              >
                <div style={{ width: whiteWR + "%", background: "#f0f0f0", transition: "width 0.5s" }} />
                <div style={{ width: 100 - parseFloat(whiteWR) + "%", background: "#555", transition: "width 0.5s" }} />
              </div>
              <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>Global avg: ~55% for White</div>
            </div>
          </div>
        </Card>
        <Card as="section" ariaLabel="Knight placement frequency">
          <h2 className="section-header" style={{ color: t.textPrimary }}>
            Knight Heatmap
          </h2>
          <Heatmap data={knightHeat} size={isMobile ? 140 : 160} label="Knight positions" />
        </Card>
      </div>

      {/* Comebacks */}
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
              <line x1={0} y1={40} x2={700} y2={40} stroke="#555" strokeWidth={0.5} />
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

      {/* Opening explorer */}
      <div style={{ marginBottom: "var(--sp-md)" }}>
        <OpeningExplorer games={games} />
      </div>

      {/* Elo trend */}
      <Card as="section" ariaLabel="Estimated Elo rating trend">
        <h2 className="section-header" style={{ color: t.textPrimary }}>
          Estimated Elo Trend
        </h2>
        <svg
          viewBox={"0 0 700 130"}
          role="img"
          aria-label={"Elo trend chart. Vish estimated " + vElo + ", Nithin estimated " + nElo}
          className="responsive-svg"
          style={{ maxHeight: 130 }}
        >
          <title>{"Estimated Elo trend — Vish: " + vElo + ", Nithin: " + nElo}</title>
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
                const acc = p === "v" ? g.vishAccuracy : g.nithinAccuracy;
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
          <span style={{ color: t.vishColor }}>&bull; Vish</span>
          <span style={{ color: t.nithinColor }}>&bull; Nithin</span>
        </div>
      </Card>
    </div>
  );
}
