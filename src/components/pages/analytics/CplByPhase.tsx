import { useMemo } from "react";
import { Game } from "@/types";
import { PLAYER_1, PLAYER_2 } from "@/config/players";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";

interface CplByPhaseProps {
  games: Game[];
}

function avg(a: number[]): string {
  return a.length
    ? (
        (a.reduce((s, v) => s + v, 0) / a.length) *
        100
      ).toFixed(0)
    : "\u2014";
}

export default function CplByPhase({ games }: CplByPhaseProps) {
  const { t } = useTheme();

  const ph = useMemo(() => {
    const ph: {
      v: { op: number[]; mid: number[]; end: number[] };
      n: { op: number[]; mid: number[]; end: number[] };
    } = { v: { op: [], mid: [], end: [] }, n: { op: [], mid: [], end: [] } };
    games.forEach((g) => {
      const vIsW = g.white === PLAYER_1;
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

  return (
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
              {PLAYER_1}
            </th>
            <th scope="col" style={{ textAlign: "center", fontSize: "var(--fs-xs)", color: t.nithinColor }}>
              {PLAYER_2}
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
          ).map((row) => (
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
              <td style={{ textAlign: "center", fontSize: "var(--fs-lg)", fontWeight: 700, color: t.vishColor }}>
                {avg(ph.v[row[1]])}
              </td>
              <td style={{ textAlign: "center", fontSize: "var(--fs-lg)", fontWeight: 700, color: t.nithinColor }}>
                {avg(ph.n[row[1]])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
