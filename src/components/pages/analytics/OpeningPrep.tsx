import { useState, useMemo } from "react";
import { Game } from "@/types";
import { PLAYER_1, PLAYER_2 } from "@/config/players";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";

interface OpeningPrepProps {
  games: Game[];
}

interface OpeningRecord {
  name: string;
  games: number;
  wins: number;
  draws: number;
  losses: number;
  winRate: number;
}

function computeOpenings(
  games: Game[],
  player: string,
  color: "white" | "black",
): OpeningRecord[] {
  const map: Record<string, { w: number; d: number; l: number }> = {};

  games.forEach((g) => {
    if ((color === "white" ? g.white : g.black) !== player) return;
    if (!map[g.opening]) map[g.opening] = { w: 0, d: 0, l: 0 };
    const isWin =
      (color === "white" && g.result === "1-0") ||
      (color === "black" && g.result === "0-1");
    const isDraw = g.result === "1/2-1/2";
    if (isWin) map[g.opening].w++;
    else if (isDraw) map[g.opening].d++;
    else map[g.opening].l++;
  });

  return Object.entries(map)
    .filter(([, v]) => v.w + v.d + v.l >= 2)
    .map(([name, v]) => {
      const total = v.w + v.d + v.l;
      return {
        name,
        games: total,
        wins: v.w,
        draws: v.d,
        losses: v.l,
        winRate: (v.w / total) * 100,
      };
    })
    .sort((a, b) => b.winRate - a.winRate);
}

export default function OpeningPrep({ games }: OpeningPrepProps) {
  const { t } = useTheme();
  const [selected, setSelected] = useState<string>(PLAYER_1);

  const { asWhite, asBlack } = useMemo(() => {
    return {
      asWhite: computeOpenings(games, selected, "white"),
      asBlack: computeOpenings(games, selected, "black"),
    };
  }, [games, selected]);

  return (
    <Card as="section" ariaLabel="Opening preparation by player" style={{ marginBottom: "var(--sp-md)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--sp-sm)" }}>
        <h2 className="section-header" style={{ color: t.textPrimary, marginBottom: 0 }}>
          Opening Preparation
        </h2>
        <div style={{ display: "flex", gap: "var(--sp-xs)" }}>
          {[PLAYER_1, PLAYER_2].map((p) => (
            <button
              key={p}
              onClick={() => setSelected(p)}
              style={{
                padding: "4px 12px",
                borderRadius: "var(--r-sm)",
                border: "1px solid " + (selected === p ? (p === PLAYER_1 ? t.vishColor : t.nithinColor) : t.textMuted),
                background: selected === p ? (p === PLAYER_1 ? t.vishColor : t.nithinColor) : "transparent",
                color: selected === p ? "#fff" : t.textSecondary,
                fontSize: "var(--fs-xs)",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {(["white", "black"] as const).map((color) => {
        const data = color === "white" ? asWhite : asBlack;
        const bestRate = data.length > 0 ? data[0].winRate : -1;
        const worstRate = data.length > 0 ? data[data.length - 1].winRate : -1;

        return (
          <div key={color} style={{ marginBottom: "var(--sp-md)" }}>
            <h3 style={{ fontSize: "var(--fs-sm)", fontWeight: 600, color: t.textSecondary, marginBottom: "var(--sp-xs)" }}>
              {"As " + (color === "white" ? "White" : "Black")}
            </h3>
            {data.length === 0 ? (
              <div style={{ fontSize: "var(--fs-sm)", color: t.textMuted }}>Not enough data</div>
            ) : (
              data.map((op) => {
                const isBest = op.winRate === bestRate && data.length > 1;
                const isWorst = op.winRate === worstRate && data.length > 1 && worstRate !== bestRate;
                return (
                  <div
                    key={op.name}
                    style={{
                      padding: "6px 8px",
                      marginBottom: 2,
                      borderLeft: isBest
                        ? "3px solid " + t.green
                        : isWorst
                          ? "3px solid #ca3431"
                          : "3px solid transparent",
                      borderRadius: "var(--r-sm)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                      <span style={{ fontSize: "var(--fs-sm)", color: t.textPrimary }}>{op.name}</span>
                      <span style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>
                        {op.games + " game" + (op.games !== 1 ? "s" : "") + " \u2022 " + op.winRate.toFixed(0) + "%"}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-sm)" }}>
                      <span style={{ fontSize: "var(--fs-xs)", color: t.textMuted, minWidth: 80 }}>
                        {"W" + op.wins + " D" + op.draws + " L" + op.losses}
                      </span>
                      <div style={{ flex: 1, height: 6, background: t.bgDark, borderRadius: "var(--r-sm)", overflow: "hidden" }}>
                        <div
                          style={{
                            width: op.winRate + "%",
                            height: "100%",
                            background: selected === PLAYER_1 ? t.vishColor : t.nithinColor,
                            borderRadius: "var(--r-sm)",
                            transition: "width 0.3s",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        );
      })}
    </Card>
  );
}
