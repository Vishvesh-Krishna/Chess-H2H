"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Game, Arrow } from "@/types";
import { START_FEN } from "@/lib/chess";
import { playSound } from "@/lib/sounds";
import { getCritical, isVishWin, makePGN, winProb } from "@/lib/utils";
import { downloadPGN, copyShareUrl } from "@/lib/export";
import { useResponsive, useContainerWidth } from "@/hooks/useResponsive";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";
import EvalGraph from "@/components/ui/EvalGraph";
import ClassBar from "@/components/ui/ClassBar";
import AnalysisBoard from "@/components/pages/analysis/AnalysisBoard";
import AnalysisSidebar from "@/components/pages/analysis/AnalysisSidebar";
import CriticalMoments from "@/components/pages/analysis/CriticalMoments";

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
  const [notes, setNotes] = useState<Record<number, string>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const stored = localStorage.getItem("notes-" + game.id);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });
  const [noteInput, setNoteInput] = useState("");
  const [progress, setProgress] = useState(0);

  const maxMoves = Math.min(game.fens.length - 1, game.evals.length - 1);
  const fen = game.fens[Math.min(moveIdx, game.fens.length - 1)] || START_FEN;
  const ev = game.evals[Math.min(moveIdx, game.evals.length - 1)] || 0;
  const cls = game.moveClassifications[Math.min(moveIdx, game.moveClassifications.length - 1)];
  const critical = useMemo(() => getCritical(game.evals), [game]);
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
        setProgress((p) => Math.min(100, p + Math.floor(Math.random() * 15) + 5));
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
        setMoveIdx((i) => Math.min(i + 1, maxMoves));
        playSound();
      }
      if (e.key === "ArrowLeft") {
        setMoveIdx((i) => Math.max(i - 1, 0));
        playSound();
      }
      if (e.key === "f" || e.key === "F") setFlipped((f) => !f);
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
      try {
        localStorage.setItem("notes-" + game.id, JSON.stringify(n));
      } catch {
        /* storage full */
      }
      setNoteInput("");
    }
  }, [noteInput, notes, moveIdx, game.id]);

  const goTo = useCallback(
    (idx: number) => {
      setMoveIdx(Math.min(idx, maxMoves));
      playSound();
    },
    [maxMoves],
  );

  const handleBack = useCallback(() => onBack(), [onBack]);
  const handleToggleKeys = useCallback(() => setShowKeys((v) => !v), []);
  const handleFlip = useCallback(() => setFlipped((f) => !f), []);
  const handleCopyPGN = useCallback(() => {
    if (navigator.clipboard) navigator.clipboard.writeText(makePGN(game));
  }, [game]);
  const handleDownloadPGN = useCallback(() => downloadPGN(game), [game]);
  const handleShare = useCallback(() => copyShareUrl(game.id), [game.id]);
  const handleGoFirst = useCallback(() => setMoveIdx(0), []);
  const handleGoPrev = useCallback(() => goTo(Math.max(0, moveIdx - 1)), [goTo, moveIdx]);
  const handleGoNext = useCallback(() => goTo(Math.min(maxMoves, moveIdx + 1)), [goTo, maxMoves, moveIdx]);
  const handleGoLast = useCallback(() => setMoveIdx(maxMoves), [maxMoves]);

  const winProbEvals = useMemo(() => {
    return game.evals.slice(0, maxMoves + 1).map((e) => winProb(e) * 10 - 5);
  }, [game.evals, maxMoves]);

  const slicedEvals = useMemo(() => game.evals.slice(0, maxMoves + 1), [game.evals, maxMoves]);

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
        <AnalysisBoard
          fen={fen}
          ev={ev}
          boardSize={boardSize}
          flipped={flipped}
          arrows={arrows}
          evals={slicedEvals}
          moveIdx={moveIdx}
          onMoveSelect={goTo}
          timesWhite={game.timesWhite}
          timesBlack={game.timesBlack}
          whiteName={game.white}
          blackName={game.black}
          onGoFirst={handleGoFirst}
          onGoPrev={handleGoPrev}
          onGoNext={handleGoNext}
          onGoLast={handleGoLast}
        />
        <AnalysisSidebar
          game={game}
          moveIdx={moveIdx}
          isMobile={isMobile}
          goTo={goTo}
          notes={notes}
          noteInput={noteInput}
          onNoteInputChange={setNoteInput}
          onAddNote={addNote}
        />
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

      <CriticalMoments critical={critical} goTo={goTo} />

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
