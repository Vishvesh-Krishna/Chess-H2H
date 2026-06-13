import { useMemo } from "react";
import { Game } from "@/types";
import { CLASS_CFG, CLASS_LIST } from "@/config/theme";
import { useResponsive } from "@/hooks/useResponsive";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";

interface MoveQualityProps {
  games: Game[];
}

export default function MoveQuality({ games }: MoveQualityProps) {
  const { t } = useTheme();
  const { isMobile } = useResponsive();

  const { gc, totalC } = useMemo(() => {
    let allC: string[] = [];
    games.forEach((g) => {
      allC = allC.concat(g.moveClassifications);
    });
    const totalC = allC.length || 1;
    const gc: Record<string, number> = {};
    CLASS_LIST.forEach((c) => {
      gc[c] = allC.filter((m) => m === c).length;
    });
    return { gc, totalC };
  }, [games]);

  return (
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
        {CLASS_LIST.map((cat) => (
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
        ))}
      </div>
    </Card>
  );
}
