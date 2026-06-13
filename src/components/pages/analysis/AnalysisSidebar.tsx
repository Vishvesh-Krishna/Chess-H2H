"use client";

import { useMemo, useCallback } from "react";
import { Game, ClassificationType } from "@/types";
import { CLASS_CFG } from "@/config/theme";
import { PLAYER_1 } from "@/config/players";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";
import AccRing from "@/components/ui/AccRing";

interface AnalysisSidebarProps {
  game: Game;
  moveIdx: number;
  isMobile: boolean;
  goTo: (idx: number) => void;
  notes: Record<number, string>;
  noteInput: string;
  onNoteInputChange: (val: string) => void;
  onAddNote: () => void;
}

export default function AnalysisSidebar({
  game,
  moveIdx,
  isMobile,
  goTo,
  notes,
  noteInput,
  onNoteInputChange,
  onAddNote,
}: AnalysisSidebarProps) {
  const { t } = useTheme();

  const cls = game.moveClassifications[Math.min(moveIdx, game.moveClassifications.length - 1)];
  const moveNum = Math.floor(moveIdx / 2) + 1;
  const lines = game.engineLines[Math.min(moveIdx, game.engineLines.length - 1)] || [];
  const bestMove = game.bestMoves[Math.min(moveIdx, game.bestMoves.length - 1)];

  const clsBadge =
    cls && CLASS_CFG[cls] ? (
      <span
        className="badge"
        aria-label={"Classification: " + CLASS_CFG[cls].label}
        style={{
          padding: "3px 10px",
          borderRadius: "var(--r-sm)",
          background: CLASS_CFG[cls].bg,
          fontSize: "var(--fs-sm)",
          fontWeight: 600,
          color: CLASS_CFG[cls].color,
        }}
      >
        <span aria-hidden="true">{CLASS_CFG[cls].icon}</span> {CLASS_CFG[cls].label}
      </span>
    ) : null;

  const moveRows = useMemo(() => {
    const rows: React.ReactNode[] = [];
    const numPairs = Math.ceil(game.sans.length / 2);
    for (let pi = 0; pi < numPairs; pi++) {
      const cells: React.ReactNode[] = [];
      cells.push(
        <span key="num" style={{ width: 28, fontSize: "var(--fs-xs)", color: t.textMuted, fontWeight: 600 }}>
          {pi + 1}.
        </span>,
      );
      for (let j = 0; j < 2; j++) {
        const idx = pi * 2 + j;
        if (idx >= game.sans.length) {
          cells.push(<span key={j} style={{ flex: 1 }} />);
        } else {
          const mc: ClassificationType = game.moveClassifications[idx];
          const isCur = idx === moveIdx;
          const cfg = CLASS_CFG[mc];
          const showIcon = mc && ["brilliant", "blunder", "mistake", "great", "miss"].indexOf(mc) >= 0;
          const capturedIdx = idx;
          cells.push(
            <span
              key={j}
              role="button"
              tabIndex={0}
              className="clickable"
              onClick={function () {
                goTo(capturedIdx);
              }}
              onKeyDown={function (e) {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  goTo(capturedIdx);
                }
              }}
              aria-label={
                "Move " +
                (Math.floor(idx / 2) + 1) +
                (idx % 2 === 0 ? "." : "...") +
                " " +
                game.sans[capturedIdx] +
                (mc ? ", " + CLASS_CFG[mc].label : "")
              }
              aria-current={isCur ? "step" : undefined}
              style={{
                flex: 1,
                padding: "3px 6px",
                borderRadius: "var(--r-sm)",
                fontSize: "var(--fs-sm)",
                fontWeight: isCur ? 700 : 400,
                background: isCur ? t.bgHover : "transparent",
                color: cfg ? cfg.color : t.textSecondary,
                display: "flex",
                alignItems: "center",
                gap: 3,
                transition: "background 0.1s",
              }}
            >
              {game.sans[capturedIdx]}
              {showIcon && (
                <span aria-hidden="true" style={{ fontSize: 8, opacity: 0.7 }}>
                  {cfg.icon}
                </span>
              )}
              {notes[capturedIdx] && (
                <span aria-hidden="true" style={{ fontSize: 8, color: t.accent }}>
                  &#x1F4DD;
                </span>
              )}
            </span>,
          );
        }
      }
      rows.push(
        <div key={pi} style={{ display: "flex", marginBottom: 1 }}>
          {cells}
        </div>,
      );
    }
    return rows;
  }, [game.sans, game.moveClassifications, moveIdx, t, notes, goTo]);

  return (
    <div style={{ flex: 1, minWidth: isMobile ? "100%" : 260 }}>
      {/* Current move */}
      <Card
        as="section"
        ariaLabel="Current move"
        style={{
          marginBottom: "var(--sp-sm)",
          padding: "10px 14px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div aria-live="polite">
          <span style={{ fontSize: "var(--fs-sm)", color: t.textMuted }}>
            {"Move " + moveNum + (moveIdx % 2 === 0 ? "." : "...")}
          </span>
          {game.sans[moveIdx] && (
            <span
              style={{
                fontSize: "var(--fs-lg)",
                fontWeight: 700,
                color: t.textPrimary,
                marginLeft: "var(--sp-sm)",
              }}
            >
              {game.sans[moveIdx]}
            </span>
          )}
        </div>
        {clsBadge}
      </Card>

      {/* Engine lines */}
      <Card
        as="section"
        ariaLabel="Engine analysis lines"
        style={{ marginBottom: "var(--sp-sm)", padding: "var(--sp-md)" }}
      >
        <h2
          style={{
            fontSize: "var(--fs-xs)",
            fontWeight: 700,
            color: t.textMuted,
            letterSpacing: 0.5,
            textTransform: "uppercase",
            margin: "0 0 var(--sp-sm) 0",
          }}
        >
          Engine Lines &middot; depth 22
        </h2>
        <div role="list" aria-label="Engine variations">
          {lines.map((l, i) => {
            return (
              <div
                key={i}
                role="listitem"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--sp-sm)",
                  padding: "4px 0",
                  borderBottom: i < 2 ? "1px solid " + t.border : "none",
                }}
              >
                <span
                  style={{
                    fontSize: "var(--fs-sm)",
                    fontWeight: 700,
                    color: l.eval >= 0 ? "#fff" : "#aaa",
                    background: l.eval >= 0 ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.2)",
                    padding: "2px 8px",
                    borderRadius: "var(--r-sm)",
                    minWidth: 44,
                    textAlign: "center",
                  }}
                >
                  {(l.eval >= 0 ? "+" : "") + l.eval.toFixed(1)}
                </span>
                <span style={{ fontSize: "var(--fs-sm)", color: i === 0 ? t.green : t.textSecondary }}>{l.moves}</span>
                {i === 0 && (
                  <span className="badge" style={{ background: "rgba(129,182,76,0.15)", color: t.green }}>
                    Best
                  </span>
                )}
              </div>
            );
          })}
        </div>
        {bestMove && (
          <div style={{ marginTop: "var(--sp-sm)", fontSize: "var(--fs-sm)", color: t.green }}>
            {"Best move: "}
            <b>{bestMove}</b>
          </div>
        )}
      </Card>

      {/* Move list */}
      <Card
        as="section"
        ariaLabel="Move list"
        style={{ marginBottom: "var(--sp-sm)", padding: "var(--sp-sm)", maxHeight: 140, overflowY: "auto" }}
      >
        {moveRows}
      </Card>

      {/* Accuracy rings */}
      <div
        className="mobile-grid-2"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--sp-sm)" }}
      >
        <Card
          as="section"
          ariaLabel={game.white + " accuracy"}
          style={{ textAlign: "center", padding: "var(--sp-md)" }}
        >
          <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted, marginBottom: 4 }}>{game.white}</div>
          <AccRing
            value={game.whiteAccuracy}
            size={56}
            color={game.white === PLAYER_1 ? t.vishColor : t.nithinColor}
            label={game.white + " accuracy"}
          />
        </Card>
        <Card
          as="section"
          ariaLabel={game.black + " accuracy"}
          style={{ textAlign: "center", padding: "var(--sp-md)" }}
        >
          <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted, marginBottom: 4 }}>{game.black}</div>
          <AccRing
            value={game.blackAccuracy}
            size={56}
            color={game.black === PLAYER_1 ? t.vishColor : t.nithinColor}
            label={game.black + " accuracy"}
          />
        </Card>
      </div>

      {/* Notes */}
      <Card
        as="section"
        ariaLabel={"Notes for move " + moveNum}
        style={{ marginTop: "var(--sp-sm)", padding: "var(--sp-sm)" }}
      >
        <h2 style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: t.textMuted, margin: "0 0 var(--sp-xs) 0" }}>
          {"Notes (Move " + moveNum + ")"}
        </h2>
        {notes[moveIdx] && (
          <div
            style={{
              fontSize: "var(--fs-sm)",
              color: t.textSecondary,
              marginBottom: "var(--sp-xs)",
              padding: "var(--sp-xs) var(--sp-sm)",
              background: t.bgDark,
              borderRadius: "var(--r-sm)",
            }}
          >
            {notes[moveIdx]}
          </div>
        )}
        <div style={{ display: "flex", gap: "var(--sp-xs)" }}>
          <label className="sr-only" htmlFor="note-input">
            Add a note for this move
          </label>
          <input
            id="note-input"
            value={noteInput}
            onChange={function (e) {
              onNoteInputChange(e.target.value);
            }}
            onKeyDown={function (e) {
              if (e.key === "Enter") onAddNote();
            }}
            placeholder="Add a note..."
            style={{
              flex: 1,
              padding: "5px 10px",
              borderRadius: "var(--r-sm)",
              border: "1px solid " + t.border,
              background: t.bgDark,
              color: t.textSecondary,
              fontSize: "var(--fs-xs)",
            }}
          />
          <button
            className="btn btn-primary"
            onClick={onAddNote}
            aria-label="Add note"
            style={{
              padding: "5px 12px",
              borderRadius: "var(--r-sm)",
              background: t.green,
              color: "#fff",
              fontSize: "var(--fs-xs)",
            }}
          >
            Add
          </button>
        </div>
      </Card>
    </div>
  );
}
