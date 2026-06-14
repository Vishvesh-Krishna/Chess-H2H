"use client";

import { useMemo } from "react";
import { Game } from "@/types";
import { PLAYER_1, PLAYER_2 } from "@/config/players";
import { isVishWin, isNithinWin } from "@/lib/utils";
import { useResponsive, useContainerWidth } from "@/hooks/useResponsive";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";
import Heatmap from "@/components/ui/Heatmap";
import OpeningExplorer from "@/components/features/OpeningExplorer";
import GameCompare from "@/components/features/GameCompare";
import StatCards from "@/components/pages/analytics/StatCards";
import MoveQuality from "@/components/pages/analytics/MoveQuality";
import BlunderDistribution from "@/components/pages/analytics/BlunderDistribution";
import CplByPhase from "@/components/pages/analytics/CplByPhase";
import EloTrend from "@/components/pages/analytics/EloTrend";
import ComebackGames from "@/components/pages/analytics/ComebackGames";
import ConversionRate from "@/components/pages/analytics/ConversionRate";
import OpeningPrep from "@/components/pages/analytics/OpeningPrep";
import TimeMistakes from "@/components/pages/analytics/TimeMistakes";

interface AnalyticsPageProps {
  games: Game[];
}

export default function AnalyticsPage({ games }: AnalyticsPageProps) {
  const { t } = useTheme();
  const { isMobile } = useResponsive();
  const { ref: containerRef, containerWidth } = useContainerWidth(0);

  const { whiteWR } = useMemo(() => {
    const n = games.length || 1;
    const whiteWins = games.filter((g) => g.result === "1-0").length;
    const whiteWR = ((whiteWins / n) * 100).toFixed(1);
    return { whiteWR };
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
      .sort((a, b) => b[1].total - a[1].total)
      .slice(0, 8);
  }, [games]);

  const knightHeat = useMemo(() => {
    const heat: number[][] = [];
    for (let r = 0; r < 8; r++) {
      heat[r] = [0, 0, 0, 0, 0, 0, 0, 0];
    }
    games.forEach((g) => {
      for (const fen of g.fens) {
        const boardStr = fen.split(" ")[0];
        let r = 0,
          c = 0;
        for (const ch of boardStr) {
          if (ch === "/") {
            r++;
            c = 0;
          } else if (ch >= "1" && ch <= "8") {
            c += parseInt(ch);
          } else {
            if (ch === "N" || ch === "n") heat[r][c]++;
            c++;
          }
        }
      }
    });
    return heat;
  }, [games]);

  return (
    <div ref={containerRef}>
      <h1 className="sr-only">Analytics</h1>

      <StatCards games={games} />

      <ConversionRate games={games} />

      <div style={{ marginBottom: "var(--sp-md)" }}>
        <GameCompare games={games} />
      </div>

      <MoveQuality games={games} />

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
                  aria-label={name + ": " + PLAYER_1 + " " + s.vW + ", Draws " + s.dr + ", " + PLAYER_2 + " " + s.nW}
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
          <BlunderDistribution games={games} />
          <CplByPhase games={games} />
        </div>
      </div>

      <OpeningPrep games={games} />

      <TimeMistakes games={games} />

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
                <div style={{ width: whiteWR + "%", background: t.evalWhite, transition: "width 0.5s" }} />
                <div
                  style={{ width: 100 - parseFloat(whiteWR) + "%", background: t.evalBlack, transition: "width 0.5s" }}
                />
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

      <ComebackGames games={games} />

      <div style={{ marginBottom: "var(--sp-md)" }}>
        <OpeningExplorer games={games} />
      </div>

      <EloTrend games={games} />
    </div>
  );
}
