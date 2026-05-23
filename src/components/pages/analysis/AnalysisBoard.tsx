"use client";

import { Arrow } from "@/types";
import Board from "@/components/ui/Board";
import EvalBarV from "@/components/ui/EvalBarV";
import EvalGraph from "@/components/ui/EvalGraph";
import TimeGraph from "@/components/ui/TimeGraph";
import Card from "@/components/ui/Card";
import { useTheme } from "@/components/providers/ThemeProvider";

interface AnalysisBoardProps {
  fen: string;
  ev: number;
  boardSize: number;
  flipped: boolean;
  arrows: Arrow[];
  evals: number[];
  moveIdx: number;
  onMoveSelect: (idx: number) => void;
  timesWhite: number[];
  timesBlack: number[];
  whiteName: string;
  blackName: string;
  onGoFirst: () => void;
  onGoPrev: () => void;
  onGoNext: () => void;
  onGoLast: () => void;
}

export default function AnalysisBoard({
  fen,
  ev,
  boardSize,
  flipped,
  arrows,
  evals,
  moveIdx,
  onMoveSelect,
  timesWhite,
  timesBlack,
  whiteName,
  blackName,
  onGoFirst,
  onGoPrev,
  onGoNext,
  onGoLast,
}: AnalysisBoardProps) {
  const { t } = useTheme();

  const navBtnStyle: React.CSSProperties = {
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

  return (
    <div className="mobile-full">
      <div style={{ display: "flex", gap: 3 }}>
        <EvalBarV evaluation={ev} height={boardSize} />
        <Board fen={fen} size={boardSize} flipped={flipped} arrows={arrows} />
      </div>
      <div style={{ marginTop: "var(--sp-sm)" }}>
        <EvalGraph evals={evals} cur={moveIdx} onMove={onMoveSelect} width={boardSize + 33} height={55} />
      </div>
      <div
        role="toolbar"
        aria-label="Move navigation"
        style={{ display: "flex", justifyContent: "center", gap: 4, marginTop: "var(--sp-sm)" }}
      >
        <button className="btn" onClick={onGoFirst} aria-label="Go to first move" style={navBtnStyle}>
          &#x23EE;
        </button>
        <button className="btn" onClick={onGoPrev} aria-label="Previous move" style={navBtnStyle}>
          &#x25C0;
        </button>
        <button className="btn" onClick={onGoNext} aria-label="Next move" style={navBtnStyle}>
          &#x25B6;
        </button>
        <button className="btn" onClick={onGoLast} aria-label="Go to last move" style={navBtnStyle}>
          &#x23ED;
        </button>
      </div>
      <Card as="section" ariaLabel="Time per move chart" style={{ marginTop: "var(--sp-sm)", padding: "var(--sp-md)" }}>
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
        <TimeGraph tw={timesWhite} tb={timesBlack} width={boardSize + 33} height={55} />
        <div
          style={{
            display: "flex",
            gap: "var(--sp-md)",
            marginTop: "var(--sp-xs)",
            fontSize: "var(--fs-xs)",
            justifyContent: "center",
          }}
        >
          <span style={{ color: t.vishColor }}>&bull; {whiteName}</span>
          <span style={{ color: t.nithinColor }}>&bull; {blackName}</span>
        </div>
      </Card>
    </div>
  );
}
