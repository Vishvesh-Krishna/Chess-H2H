import { useMemo } from "react";
import { Game } from "@/types";
import { PLAYER_1, PLAYER_2 } from "@/config/players";
import { useResponsive } from "@/hooks/useResponsive";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";

interface ConversionRateProps {
  games: Game[];
}

interface ConversionData {
  opportunities: number;
  converted: number;
  rate: number;
  squandered: number;
}

function computeConversion(games: Game[], player: string): ConversionData {
  let opportunities = 0;
  let converted = 0;

  games.forEach((g) => {
    const isWhite = g.white === player;
    const isBlack = g.black === player;
    if (!isWhite && !isBlack) return;

    const hadWinning = g.evals.some((ev) =>
      isWhite ? ev >= 2.0 : ev <= -2.0,
    );

    if (hadWinning) {
      opportunities++;
      const won =
        (isWhite && g.result === "1-0") || (isBlack && g.result === "0-1");
      if (won) converted++;
    }
  });

  return {
    opportunities,
    converted,
    rate: opportunities > 0 ? (converted / opportunities) * 100 : 0,
    squandered: opportunities - converted,
  };
}

export default function ConversionRate({ games }: ConversionRateProps) {
  const { t } = useTheme();
  const { isMobile } = useResponsive();

  const p1 = useMemo(() => computeConversion(games, PLAYER_1), [games]);
  const p2 = useMemo(() => computeConversion(games, PLAYER_2), [games]);

  const players = [
    { name: PLAYER_1, data: p1, color: t.vishColor },
    { name: PLAYER_2, data: p2, color: t.nithinColor },
  ];

  return (
    <div
      className="mobile-grid-1"
      style={{
        display: "grid",
        gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
        gap: "var(--sp-md)",
        marginBottom: "var(--sp-md)",
      }}
    >
      {players.map(({ name, data, color }) => (
        <Card key={name} as="section" ariaLabel={name + " conversion rate"}>
          <h2 className="section-header" style={{ color: t.textPrimary }}>
            {name + " Conversion"}
          </h2>
          {data.opportunities === 0 ? (
            <div style={{ fontSize: "var(--fs-sm)", color: t.textMuted }}>
              No winning advantages reached
            </div>
          ) : (
            <>
              <div style={{ fontSize: "var(--fs-2xl)", fontWeight: 800, color }}>
                {data.rate.toFixed(0) + "%"}
              </div>
              <div style={{ fontSize: "var(--fs-sm)", color: t.textSecondary, marginTop: "var(--sp-xs)" }}>
                {data.converted + " of " + data.opportunities + " winning positions converted"}
              </div>
              {data.squandered > 0 && (
                <div style={{ fontSize: "var(--fs-sm)", color: t.accent, marginTop: "var(--sp-xs)" }}>
                  {data.squandered + " game" + (data.squandered !== 1 ? "s" : "") + " squandered"}
                </div>
              )}
            </>
          )}
        </Card>
      ))}
    </div>
  );
}
