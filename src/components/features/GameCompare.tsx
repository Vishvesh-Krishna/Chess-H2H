"use client";

import { useState, useMemo } from "react";
import { Game } from "@/types";
import { CLASS_CFG, CLASS_LIST } from "@/config/theme";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";
import AccRing from "@/components/ui/AccRing";

interface GameCompareProps {
  games: Game[];
}

export default function GameCompare({ games }: GameCompareProps) {
  const { t } = useTheme();
  const [gameAId, setGameAId] = useState<string | null>(null);
  const [gameBId, setGameBId] = useState<string | null>(null);

  const gameA = useMemo(() => {
    return gameAId
      ? games.find((g) => {
          return g.id === gameAId;
        }) || null
      : null;
  }, [games, gameAId]);

  const gameB = useMemo(() => {
    return gameBId
      ? games.find((g) => {
          return g.id === gameBId;
        }) || null
      : null;
  }, [games, gameBId]);

  function evalSwings(g: Game): number {
    let swings = 0;
    for (let i = 1; i < g.evals.length; i++) {
      if (Math.abs(g.evals[i] - g.evals[i - 1]) > 1.5) swings++;
    }
    return swings;
  }

  function avgTime(times: number[]): string {
    if (times.length === 0) return "-";
    const sum = times.reduce((s, v) => {
      return s + v;
    }, 0);
    return (sum / times.length).toFixed(1) + "s";
  }

  function classCount(g: Game, cls: string): number {
    return g.moveClassifications.filter((c) => {
      return c === cls;
    }).length;
  }

  return (
    <Card as="section" ariaLabel="Game comparison">
      <h2 className="section-header" style={{ color: t.textPrimary }}>
        Compare Games
      </h2>
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--sp-md)", marginBottom: "var(--sp-md)" }}
      >
        <div>
          <label
            htmlFor="compare-a"
            style={{ fontSize: "var(--fs-xs)", color: t.textMuted, display: "block", marginBottom: 4 }}
          >
            Game A
          </label>
          <select
            id="compare-a"
            value={gameAId || ""}
            onChange={function (e) {
              setGameAId(e.target.value || null);
            }}
            style={{
              width: "100%",
              padding: "6px 10px",
              borderRadius: "var(--r-sm)",
              border: "1px solid " + t.border,
              background: t.bgDark,
              color: t.textSecondary,
              fontSize: "var(--fs-sm)",
            }}
          >
            <option value="">Select game...</option>
            {games.map((g) => {
              return (
                <option key={g.id} value={g.id}>
                  {g.white + " vs " + g.black + " (" + g.dateStr + ")"}
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <label
            htmlFor="compare-b"
            style={{ fontSize: "var(--fs-xs)", color: t.textMuted, display: "block", marginBottom: 4 }}
          >
            Game B
          </label>
          <select
            id="compare-b"
            value={gameBId || ""}
            onChange={function (e) {
              setGameBId(e.target.value || null);
            }}
            style={{
              width: "100%",
              padding: "6px 10px",
              borderRadius: "var(--r-sm)",
              border: "1px solid " + t.border,
              background: t.bgDark,
              color: t.textSecondary,
              fontSize: "var(--fs-sm)",
            }}
          >
            <option value="">Select game...</option>
            {games.map((g) => {
              return (
                <option key={g.id} value={g.id}>
                  {g.white + " vs " + g.black + " (" + g.dateStr + ")"}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {gameA && gameB && (
        <div>
          {/* Accuracy rings */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "var(--sp-md)",
              marginBottom: "var(--sp-md)",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted, marginBottom: 4 }}>
                {gameA.white} vs {gameA.black}
              </div>
              <div style={{ display: "flex", justifyContent: "center", gap: "var(--sp-md)" }}>
                <AccRing value={gameA.whiteAccuracy} size={50} color={t.vishColor} />
                <AccRing value={gameA.blackAccuracy} size={50} color={t.nithinColor} />
              </div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted, marginBottom: 4 }}>
                {gameB.white} vs {gameB.black}
              </div>
              <div style={{ display: "flex", justifyContent: "center", gap: "var(--sp-md)" }}>
                <AccRing value={gameB.whiteAccuracy} size={50} color={t.vishColor} />
                <AccRing value={gameB.blackAccuracy} size={50} color={t.nithinColor} />
              </div>
            </div>
          </div>

          {/* Stats table */}
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--fs-sm)" }}>
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    color: t.textMuted,
                    padding: "6px 0",
                    borderBottom: "1px solid " + t.border,
                  }}
                ></th>
                <th
                  style={{
                    textAlign: "center",
                    color: t.vishColor,
                    padding: "6px 0",
                    borderBottom: "1px solid " + t.border,
                  }}
                >
                  Game A
                </th>
                <th
                  style={{
                    textAlign: "center",
                    color: t.nithinColor,
                    padding: "6px 0",
                    borderBottom: "1px solid " + t.border,
                  }}
                >
                  Game B
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ color: t.textSecondary, padding: "6px 0" }}>Result</td>
                <td style={{ textAlign: "center", fontWeight: 700, color: t.textPrimary }}>{gameA.result}</td>
                <td style={{ textAlign: "center", fontWeight: 700, color: t.textPrimary }}>{gameB.result}</td>
              </tr>
              <tr>
                <td style={{ color: t.textSecondary, padding: "6px 0" }}>Moves</td>
                <td style={{ textAlign: "center", color: t.textPrimary }}>{gameA.totalMoves}</td>
                <td style={{ textAlign: "center", color: t.textPrimary }}>{gameB.totalMoves}</td>
              </tr>
              <tr>
                <td style={{ color: t.textSecondary, padding: "6px 0" }}>White Accuracy</td>
                <td style={{ textAlign: "center", color: t.textPrimary }}>{gameA.whiteAccuracy}%</td>
                <td style={{ textAlign: "center", color: t.textPrimary }}>{gameB.whiteAccuracy}%</td>
              </tr>
              <tr>
                <td style={{ color: t.textSecondary, padding: "6px 0" }}>Black Accuracy</td>
                <td style={{ textAlign: "center", color: t.textPrimary }}>{gameA.blackAccuracy}%</td>
                <td style={{ textAlign: "center", color: t.textPrimary }}>{gameB.blackAccuracy}%</td>
              </tr>
              <tr>
                <td style={{ color: t.textSecondary, padding: "6px 0" }}>Eval Swings</td>
                <td style={{ textAlign: "center", color: t.textPrimary }}>{evalSwings(gameA)}</td>
                <td style={{ textAlign: "center", color: t.textPrimary }}>{evalSwings(gameB)}</td>
              </tr>
              <tr>
                <td style={{ color: t.textSecondary, padding: "6px 0" }}>Avg Time (White)</td>
                <td style={{ textAlign: "center", color: t.textPrimary }}>{avgTime(gameA.timesWhite)}</td>
                <td style={{ textAlign: "center", color: t.textPrimary }}>{avgTime(gameB.timesWhite)}</td>
              </tr>
              <tr>
                <td style={{ color: t.textSecondary, padding: "6px 0" }}>Avg Time (Black)</td>
                <td style={{ textAlign: "center", color: t.textPrimary }}>{avgTime(gameA.timesBlack)}</td>
                <td style={{ textAlign: "center", color: t.textPrimary }}>{avgTime(gameB.timesBlack)}</td>
              </tr>
            </tbody>
          </table>

          {/* Classification comparison bars */}
          <div style={{ marginTop: "var(--sp-md)" }}>
            <div
              style={{
                fontSize: "var(--fs-xs)",
                color: t.textMuted,
                fontWeight: 600,
                marginBottom: "var(--sp-sm)",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              Move Quality Comparison
            </div>
            {CLASS_LIST.map((cat) => {
              const aCount = classCount(gameA, cat);
              const bCount = classCount(gameB, cat);
              const maxCount = Math.max(aCount, bCount, 1);
              return (
                <div key={cat} style={{ display: "flex", alignItems: "center", gap: "var(--sp-sm)", marginBottom: 4 }}>
                  <span
                    style={{
                      width: 22,
                      fontSize: "var(--fs-xs)",
                      color: CLASS_CFG[cat].color,
                      textAlign: "center",
                      fontWeight: 700,
                    }}
                  >
                    {CLASS_CFG[cat].icon}
                  </span>
                  <span style={{ width: 70, fontSize: "var(--fs-xs)", color: t.textMuted }}>
                    {CLASS_CFG[cat].label}
                  </span>
                  <div style={{ flex: 1, display: "flex", gap: 2 }}>
                    <div
                      style={{
                        flex: 1,
                        height: 10,
                        background: t.bgDark,
                        borderRadius: "var(--r-sm)",
                        overflow: "hidden",
                        direction: "rtl",
                      }}
                    >
                      <div
                        style={{
                          width: (aCount / maxCount) * 100 + "%",
                          height: "100%",
                          background: CLASS_CFG[cat].color,
                          borderRadius: "var(--r-sm)",
                          opacity: 0.7,
                          transition: "width 0.3s",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        flex: 1,
                        height: 10,
                        background: t.bgDark,
                        borderRadius: "var(--r-sm)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: (bCount / maxCount) * 100 + "%",
                          height: "100%",
                          background: CLASS_CFG[cat].color,
                          borderRadius: "var(--r-sm)",
                          transition: "width 0.3s",
                        }}
                      />
                    </div>
                  </div>
                  <span style={{ width: 20, fontSize: "var(--fs-xs)", color: t.textSecondary, textAlign: "center" }}>
                    {aCount}
                  </span>
                  <span style={{ width: 20, fontSize: "var(--fs-xs)", color: t.textSecondary, textAlign: "center" }}>
                    {bCount}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(!gameA || !gameB) && (
        <div style={{ fontSize: "var(--fs-sm)", color: t.textMuted, padding: "var(--sp-md) 0", textAlign: "center" }}>
          Select two games above to compare them side by side.
        </div>
      )}
    </Card>
  );
}
