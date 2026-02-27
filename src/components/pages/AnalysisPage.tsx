"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Game, Arrow, Theme } from "@/types";
import { CLASS_CFG } from "@/config/theme";
import { START_FEN } from "@/lib/chess";
import { playSound } from "@/lib/sounds";
import { getCritical, isVishWin, makePGN, winProb } from "@/lib/utils";
import { downloadPGN, copyShareUrl } from "@/lib/export";
import { useResponsive, useContainerWidth } from "@/hooks/useResponsive";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";
import AccRing from "@/components/ui/AccRing";
import Board from "@/components/ui/Board";
import EvalBarV from "@/components/ui/EvalBarV";
import EvalGraph from "@/components/ui/EvalGraph";
import TimeGraph from "@/components/ui/TimeGraph";
import ClassBar from "@/components/ui/ClassBar";

function navBtn(t: Theme): React.CSSProperties {
  return {
    width: 40,
    height: 32,
    borderRadius: "var(--r-sm)",
    border: "none",
    background: t.bgCard,
    color: t.textSecondary,
    cursor: "pointer",
    fontSize: 14,
    boxShadow: "var(--shadow-sm)",
    transition: "background 0.15s, transform 0.1s",
  };
}

interface AnalysisPageProps {
  game: Game;
  onBack: () => void;
}

export default function AnalysisPage({ game, onBack }: AnalysisPageProps) {
  const { t } = useTheme();
  const { isMobile, isTablet } = useResponsive();
  const { ref: boardContainerRef, containerWidth } = useContainerWidth(0);
  const [moveIdx, setMoveIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [noteInput, setNoteInput] = useState("");
  const [progress, setProgress] = useState(0);

  const maxMoves = Math.min(game.fens.length - 1, game.evals.length - 1);
  const fen = game.fens[Math.min(moveIdx, game.fens.length - 1)] || START_FEN;
  const ev = game.evals[Math.min(moveIdx, game.evals.length - 1)] || 0;
  const cls = game.moveClassifications[Math.min(moveIdx, game.moveClassifications.length - 1)];
  const lines = game.engineLines[Math.min(moveIdx, game.engineLines.length - 1)] || [];
  const bestMove = game.bestMoves[Math.min(moveIdx, game.bestMoves.length - 1)];
  const critical = useMemo(() => {
    return getCritical(game.evals);
  }, [game]);
  const moveNum = Math.floor(moveIdx / 2) + 1;
  const phase = moveNum <= 10 ? "Opening" : moveNum <= 30 ? "Middlegame" : "Endgame";

  const boardSize = isMobile
    ? Math.min(containerWidth - 36, 400)
    : isTablet
      ? Math.min(containerWidth * 0.5 - 20, 360)
      : 340;

  useEffect(() => {
    if (progress < 100) {
      const timer = setTimeout(() => {
        setProgress((p) => {
          return Math.min(100, p + Math.floor(Math.random() * 15) + 5);
        });
      }, 80);
      return function () {
        clearTimeout(timer);
      };
    }
  }, [progress]);

  const arrows = useMemo<Arrow[]>(() => {
    if (!cls || ["blunder", "mistake", "miss", "inaccuracy"].indexOf(cls) < 0) return [];
    const fromSqs = ["e2", "d2", "g1", "b1", "c1", "f1", "e1", "d1"];
    const toSqs = ["e4", "d4", "f3", "c3", "c4", "e3", "g1", "d2"];
    const idx = moveIdx % 8;
    return [
      { from: fromSqs[idx], to: toSqs[idx], color: "green" as const },
      { from: fromSqs[(idx + 3) % 8], to: toSqs[(idx + 5) % 8], color: "red" as const },
    ];
  }, [cls, moveIdx]);

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.target as HTMLElement).tagName === "TEXTAREA" || (e.target as HTMLElement).tagName === "INPUT") return;
      if (e.key === "ArrowRight") {
        setMoveIdx((i) => {
          return Math.min(i + 1, maxMoves);
        });
        playSound();
      }
      if (e.key === "ArrowLeft") {
        setMoveIdx((i) => {
          return Math.max(i - 1, 0);
        });
        playSound();
      }
      if (e.key === "f" || e.key === "F")
        setFlipped((f) => {
          return !f;
        });
      if (e.key === "Home") setMoveIdx(0);
      if (e.key === "End") setMoveIdx(maxMoves);
    }
    window.addEventListener("keydown", handler);
    return function () {
      window.removeEventListener("keydown", handler);
    };
  }, [maxMoves]);

  const addNote = useCallback(() => {
    if (noteInput.trim()) {
      const n = Object.assign({}, notes);
      n[moveIdx] = noteInput.trim();
      setNotes(n);
      setNoteInput("");
    }
  }, [noteInput, notes, moveIdx]);

  const goTo = useCallback(
    (idx: number) => {
      setMoveIdx(Math.min(idx, maxMoves));
      playSound();
    },
    [maxMoves],
  );

  const handleBack = useCallback(() => {
    onBack();
  }, [onBack]);
  const handleToggleKeys = useCallback(() => {
    setShowKeys((v) => {
      return !v;
    });
  }, []);
  const handleFlip = useCallback(() => {
    setFlipped((f) => {
      return !f;
    });
  }, []);
  const handleCopyPGN = useCallback(() => {
    if (navigator.clipboard) navigator.clipboard.writeText(makePGN(game));
  }, [game]);
  const handleDownloadPGN = useCallback(() => {
    downloadPGN(game);
  }, [game]);
  const handleShare = useCallback(() => {
    copyShareUrl(game.id);
  }, [game.id]);
  const handleGoFirst = useCallback(() => {
    setMoveIdx(0);
  }, []);
  const handleGoPrev = useCallback(() => {
    goTo(Math.max(0, moveIdx - 1));
  }, [goTo, moveIdx]);
  const handleGoNext = useCallback(() => {
    goTo(Math.min(maxMoves, moveIdx + 1));
  }, [goTo, maxMoves, moveIdx]);
  const handleGoLast = useCallback(() => {
    setMoveIdx(maxMoves);
  }, [maxMoves]);

  // Move list — memoized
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
          const mc = game.moveClassifications[idx];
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

  // Win probability evals — memoized
  const winProbEvals = useMemo(() => {
    return game.evals.slice(0, maxMoves + 1).map((e) => {
      return winProb(e) * 10 - 5;
    });
  }, [game.evals, maxMoves]);

  const slicedEvals = useMemo(() => {
    return game.evals.slice(0, maxMoves + 1);
  }, [game.evals, maxMoves]);

  return (
    <div ref={boardContainerRef}>
      <h1 className="sr-only">{game.white + " vs " + game.black + " — Game Analysis"}</h1>

      {/* Top bar */}
      <div
        role="toolbar"
        aria-label="Analysis controls"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--sp-md)" }}
      >
        <button
          className="btn btn-ghost"
          onClick={handleBack}
          aria-label="Back to games list"
          style={{
            background: "none",
            border: "none",
            color: t.green,
            fontSize: "var(--fs-md)",
            fontWeight: 600,
            padding: "var(--sp-xs) var(--sp-sm)",
          }}
        >
          &larr; Back
        </button>
        <div style={{ display: "flex", gap: "var(--sp-sm)" }}>
          {!isMobile && (
            <button
              className="btn btn-ghost"
              onClick={handleToggleKeys}
              aria-expanded={showKeys}
              aria-label="Toggle keyboard shortcuts"
              style={{
                padding: "5px 12px",
                borderRadius: "var(--r-sm)",
                border: "1px solid " + t.border,
                background: t.bgCard,
                color: t.textMuted,
                fontSize: "var(--fs-xs)",
              }}
            >
              Keys
            </button>
          )}
          <button
            className="btn btn-ghost"
            onClick={handleFlip}
            aria-label="Flip board"
            style={{
              padding: "5px 12px",
              borderRadius: "var(--r-sm)",
              border: "1px solid " + t.border,
              background: t.bgCard,
              color: t.textMuted,
              fontSize: "var(--fs-xs)",
            }}
          >
            Flip
          </button>
          <button
            className="btn btn-ghost"
            onClick={handleCopyPGN}
            aria-label="Copy PGN to clipboard"
            style={{
              padding: "5px 12px",
              borderRadius: "var(--r-sm)",
              border: "1px solid " + t.border,
              background: t.bgCard,
              color: t.textMuted,
              fontSize: "var(--fs-xs)",
            }}
          >
            PGN
          </button>
          <button
            className="btn btn-ghost"
            onClick={handleDownloadPGN}
            aria-label="Download PGN file"
            style={{
              padding: "5px 12px",
              borderRadius: "var(--r-sm)",
              border: "1px solid " + t.border,
              background: t.bgCard,
              color: t.green,
              fontSize: "var(--fs-xs)",
            }}
          >
            Download
          </button>
          <button
            className="btn btn-ghost"
            onClick={handleShare}
            aria-label="Copy share link"
            style={{
              padding: "5px 12px",
              borderRadius: "var(--r-sm)",
              border: "1px solid " + t.border,
              background: t.bgCard,
              color: t.accent,
              fontSize: "var(--fs-xs)",
            }}
          >
            Share
          </button>
        </div>
      </div>

      {showKeys && (
        <Card
          as="section"
          ariaLabel="Keyboard shortcuts"
          style={{ marginBottom: "var(--sp-sm)", padding: "var(--sp-md)", animation: "slideDown 0.2s ease" }}
        >
          <div
            style={{
              display: "flex",
              gap: "var(--sp-lg)",
              flexWrap: "wrap",
              fontSize: "var(--fs-xs)",
              color: t.textSecondary,
            }}
          >
            <span>
              <b>&larr;&rarr;</b> Navigate
            </span>
            <span>
              <b>Home/End</b> First/Last
            </span>
            <span>
              <b>F</b> Flip board
            </span>
          </div>
        </Card>
      )}

      {progress < 100 && (
        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={"Analysis progress: " + progress + "%"}
          style={{ marginBottom: "var(--sp-sm)" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "var(--fs-xs)",
              color: t.textMuted,
              marginBottom: 2,
            }}
          >
            <span>
              {"Analyzing... move " + Math.floor((progress / 100) * game.totalMoves) + " of " + game.totalMoves}
            </span>
            <span>{progress}%</span>
          </div>
          <div style={{ height: 3, background: t.bgDark, borderRadius: 2, overflow: "hidden" }}>
            <div className="progress-fill" style={{ width: progress + "%", height: "100%", background: t.green }} />
          </div>
        </div>
      )}

      {/* Game info header */}
      <Card
        as="section"
        ariaLabel="Game information"
        style={{
          marginBottom: "var(--sp-md)",
          padding: isMobile ? "10px 12px" : "12px 18px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "var(--sp-sm)",
        }}
      >
        <div>
          <b>{game.white}</b> <span style={{ color: t.textMuted, fontSize: "var(--fs-sm)" }}>vs</span>{" "}
          <b>{game.black}</b>
          {!isMobile && (
            <span style={{ fontSize: "var(--fs-xs)", color: t.textMuted, marginLeft: "var(--sp-md)" }}>
              {game.opening} &middot; {game.eco} &middot; {game.timeControl}
            </span>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-md)" }}>
          <span className="badge" style={{ background: t.bgDark, color: t.accent }}>
            {phase}
          </span>
          {!isMobile && <span style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>{game.dateStr}</span>}
          <span
            style={{
              fontSize: "var(--fs-lg)",
              fontWeight: 800,
              color: game.result === "1/2-1/2" ? t.textMuted : isVishWin(game) ? t.vishColor : t.nithinColor,
            }}
          >
            {game.result}
          </span>
        </div>
      </Card>

      {/* Main analysis layout */}
      <div className="mobile-stack" style={{ display: "flex", gap: "var(--sp-md)", flexWrap: "wrap" }}>
        {/* Board column */}
        <div className="mobile-full">
          <div style={{ display: "flex", gap: 3 }}>
            <EvalBarV evaluation={ev} height={boardSize} />
            <Board fen={fen} size={boardSize} flipped={flipped} arrows={arrows} />
          </div>
          <div style={{ marginTop: "var(--sp-sm)" }}>
            <EvalGraph evals={slicedEvals} cur={moveIdx} onMove={goTo} width={boardSize + 33} height={55} />
          </div>
          <div
            role="toolbar"
            aria-label="Move navigation"
            style={{ display: "flex", justifyContent: "center", gap: 4, marginTop: "var(--sp-sm)" }}
          >
            <button className="btn" onClick={handleGoFirst} aria-label="Go to first move" style={navBtn(t)}>
              &#x23EE;
            </button>
            <button className="btn" onClick={handleGoPrev} aria-label="Previous move" style={navBtn(t)}>
              &#x25C0;
            </button>
            <button className="btn" onClick={handleGoNext} aria-label="Next move" style={navBtn(t)}>
              &#x25B6;
            </button>
            <button className="btn" onClick={handleGoLast} aria-label="Go to last move" style={navBtn(t)}>
              &#x23ED;
            </button>
          </div>
          <Card
            as="section"
            ariaLabel="Time per move chart"
            style={{ marginTop: "var(--sp-sm)", padding: "var(--sp-md)" }}
          >
            <h2
              style={{
                fontSize: "var(--fs-xs)",
                fontWeight: 600,
                color: t.textMuted,
                marginBottom: "var(--sp-xs)",
                margin: 0,
              }}
            >
              Time per Move (sec)
            </h2>
            <TimeGraph tw={game.timesWhite} tb={game.timesBlack} width={boardSize + 33} height={55} />
            <div
              style={{
                display: "flex",
                gap: "var(--sp-md)",
                marginTop: "var(--sp-xs)",
                fontSize: "var(--fs-xs)",
                justifyContent: "center",
              }}
            >
              <span style={{ color: t.vishColor }}>&bull; {game.white}</span>
              <span style={{ color: t.nithinColor }}>&bull; {game.black}</span>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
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
                    <span style={{ fontSize: "var(--fs-sm)", color: i === 0 ? t.green : t.textSecondary }}>
                      {l.moves}
                    </span>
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
                color={game.white === "Vish" ? t.vishColor : t.nithinColor}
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
                color={game.black === "Vish" ? t.vishColor : t.nithinColor}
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
                  setNoteInput(e.target.value);
                }}
                onKeyDown={function (e) {
                  if (e.key === "Enter") addNote();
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
                onClick={addNote}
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
      </div>

      {/* Classification bars */}
      <div
        className="mobile-grid-1"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--sp-md)", marginTop: "var(--sp-md)" }}
      >
        <Card as="section" ariaLabel={game.white + " move classifications"}>
          <h2 className="section-header" style={{ color: t.textPrimary }}>
            {game.white} (White)
          </h2>
          <ClassBar classifications={game.moveClassifications} isWhite={true} />
        </Card>
        <Card as="section" ariaLabel={game.black + " move classifications"}>
          <h2 className="section-header" style={{ color: t.textPrimary }}>
            {game.black} (Black)
          </h2>
          <ClassBar classifications={game.moveClassifications} isWhite={false} />
        </Card>
      </div>

      {/* Critical moments */}
      <Card as="section" ariaLabel="Critical moments" style={{ marginTop: "var(--sp-md)" }}>
        <h2 className="section-header" style={{ color: t.textPrimary }}>
          Critical Moments
        </h2>
        <div role="list" style={{ display: "flex", gap: "var(--sp-md)", flexWrap: "wrap" }}>
          {critical.map((cm, i) => {
            const col =
              cm.swing > 2
                ? CLASS_CFG.blunder.color
                : cm.swing > 1
                  ? CLASS_CFG.mistake.color
                  : CLASS_CFG.inaccuracy.color;
            return (
              <div key={i} role="listitem">
                <div
                  role="button"
                  tabIndex={0}
                  className="card-interactive"
                  onClick={function () {
                    goTo(cm.idx);
                  }}
                  onKeyDown={function (e) {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      goTo(cm.idx);
                    }
                  }}
                  aria-label={
                    "Move " +
                    (Math.floor(cm.idx / 2) + 1) +
                    ", eval swing from " +
                    cm.prev.toFixed(1) +
                    " to " +
                    cm.eval.toFixed(1) +
                    ", swing " +
                    cm.swing.toFixed(1)
                  }
                  style={{
                    background: t.bgDark,
                    borderRadius: "var(--r-md)",
                    padding: "10px 14px",
                    cursor: "pointer",
                    border: "1px solid " + t.border,
                    flex: "1 1 140px",
                    transition: "transform 0.15s, box-shadow 0.15s",
                  }}
                >
                  <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>
                    {"Move " + (Math.floor(cm.idx / 2) + 1)}
                  </div>
                  <div style={{ fontSize: "var(--fs-lg)", fontWeight: 700, color: col }}>
                    {(cm.prev >= 0 ? "+" : "") +
                      cm.prev.toFixed(1) +
                      " \u2192 " +
                      (cm.eval >= 0 ? "+" : "") +
                      cm.eval.toFixed(1)}
                  </div>
                  <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>{"Swing: " + cm.swing.toFixed(1)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Win probability */}
      <Card as="section" ariaLabel="Win probability chart" style={{ marginTop: "var(--sp-md)" }}>
        <h2 className="section-header" style={{ color: t.textPrimary }}>
          Win Probability
        </h2>
        <EvalGraph evals={winProbEvals} cur={moveIdx} onMove={goTo} width={740} height={60} />
      </Card>
    </div>
  );
}
