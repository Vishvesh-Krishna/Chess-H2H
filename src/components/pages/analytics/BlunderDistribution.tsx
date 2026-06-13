import { useMemo } from "react";
import { Game } from "@/types";
import { CLASS_CFG } from "@/config/theme";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";

interface BlunderDistributionProps {
  games: Game[];
}

export default function BlunderDistribution({ games }: BlunderDistributionProps) {
  const { t } = useTheme();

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

  return (
    <Card as="section" ariaLabel="Blunder distribution by move number">
      <h2 className="section-header" style={{ color: t.textPrimary }}>
        Blunder Distribution
      </h2>
      {Object.entries(bb).map((entry) => (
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
      ))}
    </Card>
  );
}
