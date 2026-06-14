import { useMemo } from "react";
import { Game, ClassificationType } from "@/types";
import { PLAYER_1, PLAYER_2 } from "@/config/players";
import { useResponsive } from "@/hooks/useResponsive";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";

interface TimeMistakesProps {
  games: Game[];
}

const ERROR_TYPES: Set<ClassificationType> = new Set([
  "inaccuracy",
  "mistake",
  "blunder",
  "miss",
]);

interface BucketData {
  moves: number;
  errors: number;
  rate: number;
}

interface TiltData {
  normalErrorRate: number;
  postBlunderErrorRate: number;
  blunderCount: number;
}

interface PlayerTimeMistakes {
  buckets: { quick: BucketData; normal: BucketData; long: BucketData };
  tilt: TiltData;
}

function computeForPlayer(games: Game[], player: string): PlayerTimeMistakes {
  const quick = { moves: 0, errors: 0 };
  const normal = { moves: 0, errors: 0 };
  const long = { moves: 0, errors: 0 };

  let totalMoves = 0;
  let totalErrors = 0;
  let postBlunderMoves = 0;
  let postBlunderErrors = 0;
  let blunderCount = 0;

  games.forEach((g) => {
    const isWhite = g.white === player;
    const isBlack = g.black === player;
    if (!isWhite && !isBlack) return;

    const times = isWhite ? g.timesWhite : g.timesBlack;
    if (!times || times.length === 0) return;

    // Collect player's (time, classification) pairs
    const playerMoves: { time: number; cls: ClassificationType }[] = [];
    for (let i = 0; i < times.length; i++) {
      // White moves are at even indices (0, 2, 4...), Black at odd (1, 3, 5...)
      const clsIdx = isWhite ? i * 2 : i * 2 + 1;
      if (clsIdx >= g.moveClassifications.length) break;
      playerMoves.push({ time: times[i], cls: g.moveClassifications[clsIdx] });
    }

    // Part A: Time buckets
    playerMoves.forEach((m) => {
      const isError = ERROR_TYPES.has(m.cls);
      if (m.time < 10) {
        quick.moves++;
        if (isError) quick.errors++;
      } else if (m.time <= 30) {
        normal.moves++;
        if (isError) normal.errors++;
      } else {
        long.moves++;
        if (isError) long.errors++;
      }
      totalMoves++;
      if (isError) totalErrors++;
    });

    // Part B: Tilt detection
    for (let i = 0; i < playerMoves.length; i++) {
      if (playerMoves[i].cls === "blunder" || playerMoves[i].cls === "miss") {
        blunderCount++;
        // Look at next 3 moves by this player
        for (let j = i + 1; j <= i + 3 && j < playerMoves.length; j++) {
          postBlunderMoves++;
          if (ERROR_TYPES.has(playerMoves[j].cls)) postBlunderErrors++;
        }
      }
    }
  });

  const rate = (b: { moves: number; errors: number }) =>
    b.moves > 0 ? (b.errors / b.moves) * 100 : 0;

  return {
    buckets: {
      quick: { moves: quick.moves, errors: quick.errors, rate: rate(quick) },
      normal: { moves: normal.moves, errors: normal.errors, rate: rate(normal) },
      long: { moves: long.moves, errors: long.errors, rate: rate(long) },
    },
    tilt: {
      normalErrorRate: totalMoves > 0 ? (totalErrors / totalMoves) * 100 : 0,
      postBlunderErrorRate: postBlunderMoves > 0 ? (postBlunderErrors / postBlunderMoves) * 100 : 0,
      blunderCount,
    },
  };
}

function rateColor(rate: number, t: { green: string; accent: string }): string {
  if (rate < 15) return t.green;
  if (rate < 30) return t.accent;
  return "#ca3431";
}

export default function TimeMistakes({ games }: TimeMistakesProps) {
  const { t } = useTheme();
  const { isMobile } = useResponsive();

  const p1 = useMemo(() => computeForPlayer(games, PLAYER_1), [games]);
  const p2 = useMemo(() => computeForPlayer(games, PLAYER_2), [games]);

  const players = [
    { name: PLAYER_1, data: p1, color: t.vishColor },
    { name: PLAYER_2, data: p2, color: t.nithinColor },
  ];

  const bucketLabels = [
    { key: "quick" as const, label: "Quick (<10s)" },
    { key: "normal" as const, label: "Normal (10-30s)" },
    { key: "long" as const, label: "Long (>30s)" },
  ];

  return (
    <Card as="section" ariaLabel="Time and mistakes analysis" style={{ marginBottom: "var(--sp-md)" }}>
      <h2 className="section-header" style={{ color: t.textPrimary }}>
        Time &amp; Mistakes
      </h2>

      <div
        className="mobile-grid-1"
        style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
          gap: "var(--sp-md)",
        }}
      >
        {players.map(({ name, data, color }) => {
          const maxMoves = Math.max(
            data.buckets.quick.moves,
            data.buckets.normal.moves,
            data.buckets.long.moves,
            1,
          );

          return (
            <div key={name}>
              <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: 600, color, marginBottom: "var(--sp-sm)" }}>
                {name}
              </h3>

              {/* Time bucket bars */}
              {bucketLabels.map(({ key, label }) => {
                const bucket = data.buckets[key];
                return (
                  <div key={key} style={{ marginBottom: "var(--sp-sm)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                      <span style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>{label}</span>
                      <span style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: rateColor(bucket.rate, t) }}>
                        {bucket.moves > 0 ? bucket.rate.toFixed(1) + "% errors" : "\u2014"}
                      </span>
                    </div>
                    <div style={{ height: 10, background: t.bgDark, borderRadius: "var(--r-sm)", overflow: "hidden" }}>
                      <div
                        style={{
                          width: (bucket.moves / maxMoves) * 100 + "%",
                          height: "100%",
                          background: rateColor(bucket.rate, t),
                          borderRadius: "var(--r-sm)",
                          opacity: 0.7,
                          transition: "width 0.3s",
                        }}
                      />
                    </div>
                    <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted, marginTop: 1 }}>
                      {bucket.moves + " moves"}
                    </div>
                  </div>
                );
              })}

              {/* Tilt stat */}
              {data.tilt.blunderCount >= 3 && (
                <div
                  style={{
                    marginTop: "var(--sp-sm)",
                    padding: "6px 8px",
                    borderRadius: "var(--r-sm)",
                    background: t.bgDark,
                    fontSize: "var(--fs-xs)",
                    color: t.textSecondary,
                  }}
                >
                  {"After a blunder: "}
                  <span style={{ fontWeight: 700, color: rateColor(data.tilt.postBlunderErrorRate, t) }}>
                    {data.tilt.postBlunderErrorRate.toFixed(1) + "%"}
                  </span>
                  {" error rate (vs " + data.tilt.normalErrorRate.toFixed(1) + "% normally)"}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
