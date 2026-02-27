"use client";

import { useState, useMemo, useCallback } from "react";
import { Game, Puzzle } from "@/types";
import { CLASS_CFG } from "@/config/theme";
import { useResponsive } from "@/hooks/useResponsive";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";
import Board from "@/components/ui/Board";

interface DailyPuzzleProps {
  games: Game[];
}

export default function DailyPuzzle({ games }: DailyPuzzleProps) {
  const { t } = useTheme();
  const { isMobile } = useResponsive();
  const [revealed, setRevealed] = useState(false);
  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const puzzle = useMemo<Puzzle | null>(() => {
    for (let i = 0; i < games.length; i++) {
      const g = games[i];
      const idx = g.moveClassifications.findIndex((c) => {
        return c === "blunder" || c === "mistake";
      });
      if (idx >= 0) {
        const player = idx % 2 === 0 ? g.white : g.black;
        return {
          game: g,
          moveIdx: idx,
          bestMove: g.bestMoves[idx],
          playedSan: g.sans[Math.min(idx, g.sans.length - 1)],
          cls: g.moveClassifications[idx],
          player: player,
        };
      }
    }
    return null;
  }, [games]);

  const handleReveal = useCallback(() => {
    setRevealed(true);
  }, []);

  if (!puzzle) return null;

  const boardSize = isMobile ? 180 : 200;

  return (
    <Card as="section" ariaLabel="Daily puzzle">
      <div
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--sp-md)" }}
      >
        <h2 className="section-header" style={{ color: t.textPrimary, marginBottom: 0 }}>
          Daily Puzzle
        </h2>
        <span className="badge" style={{ background: t.bgDark, color: t.textMuted }}>
          From your games
        </span>
      </div>
      <div style={{ fontSize: "var(--fs-sm)", color: t.accent, marginBottom: "var(--sp-sm)" }}>
        {"Don't play what " + puzzle.player + " played!"}
      </div>
      <Board fen={puzzle.game.fens[Math.min(puzzle.moveIdx, puzzle.game.fens.length - 1)]} size={boardSize} />
      <div style={{ marginTop: "var(--sp-sm)" }}>
        {!revealed ? (
          <button
            className="btn btn-primary"
            onClick={handleReveal}
            aria-label="Reveal the answer"
            style={{
              padding: "8px 18px",
              borderRadius: "var(--r-md)",
              background: t.green,
              color: "#fff",
              fontSize: "var(--fs-md)",
              fontWeight: 600,
            }}
          >
            Show Answer
          </button>
        ) : (
          <div aria-live="polite" style={{ animation: "slideUp 0.2s ease" }}>
            <div style={{ fontSize: "var(--fs-md)", color: CLASS_CFG[puzzle.cls].color, marginBottom: "var(--sp-xs)" }}>
              {puzzle.player + " played "}
              <b>{puzzle.playedSan}</b>
              {" ("}
              <span aria-hidden="true">{CLASS_CFG[puzzle.cls].icon}</span>
              {" " + CLASS_CFG[puzzle.cls].label + ")"}
            </div>
            <div style={{ fontSize: "var(--fs-md)", color: "#26c2a3" }}>
              {"Best move was "}
              <b>{puzzle.bestMove}</b>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
