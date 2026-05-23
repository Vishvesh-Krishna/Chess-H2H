"use client";

import { memo, useMemo } from "react";
import { Arrow } from "@/types";
import { PIECE_CHARS, FILES_STR, START_FEN, fenToBoard } from "@/lib/chess";

interface BoardProps {
  fen?: string;
  size?: number;
  flipped?: boolean;
  arrows?: Arrow[];
}

const PIECE_NAMES: Record<string, string> = {
  K: "White King",
  Q: "White Queen",
  R: "White Rook",
  B: "White Bishop",
  N: "White Knight",
  P: "White Pawn",
  k: "Black King",
  q: "Black Queen",
  r: "Black Rook",
  b: "Black Bishop",
  n: "Black Knight",
  p: "Black Pawn",
};

const Board = memo(({ fen, size, flipped, arrows }: BoardProps) => {
  const f = fen || START_FEN;
  const s = size || 340;
  const fl = flipped || false;
  const arrs = arrows || [];
  const board = useMemo(() => fenToBoard(f), [f]);
  const sq = s / 8;

  const positionDescription = useMemo(() => {
    const pieces: string[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r] ? board[r][c] : null;
        if (piece && PIECE_NAMES[piece]) {
          pieces.push(PIECE_NAMES[piece] + " on " + FILES_STR[c] + (8 - r));
        }
      }
    }
    return pieces.length > 0 ? pieces.join(", ") : "Empty board";
  }, [board]);

  const squares = [];
  for (let idx = 0; idx < 64; idx++) {
    const row = fl ? 7 - Math.floor(idx / 8) : Math.floor(idx / 8);
    const col = fl ? 7 - (idx % 8) : idx % 8;
    const isLight = (row + col) % 2 === 0;
    const piece = board[row] ? board[row][col] : null;
    const fileLabel = Math.floor(idx / 8) === 7 ? FILES_STR[fl ? 7 - (idx % 8) : idx % 8] : null;
    const rankLabel = idx % 8 === 0 ? (fl ? row + 1 : 8 - Math.floor(idx / 8)) : null;

    squares.push(
      <div
        key={idx}
        style={{
          position: "absolute",
          left: (idx % 8) * sq,
          top: Math.floor(idx / 8) * sq,
          width: sq,
          height: sq,
          background: isLight ? "var(--c-sq-light)" : "var(--c-sq-dark)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: sq * 0.72,
          userSelect: "none",
          transition: "background 0.15s ease",
        }}
      >
        {piece && (
          <span aria-hidden="true" style={{ textShadow: "0 1px 3px rgba(0,0,0,0.4)", lineHeight: 1 }}>
            {PIECE_CHARS[piece]}
          </span>
        )}
        {rankLabel != null && (
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              top: 1,
              left: 2,
              fontSize: Math.max(7, sq * 0.18),
              fontWeight: 700,
              color: isLight ? "var(--c-sq-dark)" : "var(--c-sq-light)",
            }}
          >
            {rankLabel}
          </span>
        )}
        {fileLabel && (
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              bottom: 0,
              right: 2,
              fontSize: Math.max(7, sq * 0.18),
              fontWeight: 700,
              color: isLight ? "var(--c-sq-dark)" : "var(--c-sq-light)",
            }}
          >
            {fileLabel}
          </span>
        )}
      </div>,
    );
  }

  const arrowEls = arrs.map((a, i) => {
    const fc = fl ? 7 - FILES_STR.indexOf(a.from[0]) : FILES_STR.indexOf(a.from[0]);
    const fr = fl ? parseInt(a.from[1]) - 1 : 8 - parseInt(a.from[1]);
    const tc = fl ? 7 - FILES_STR.indexOf(a.to[0]) : FILES_STR.indexOf(a.to[0]);
    const tr = fl ? parseInt(a.to[1]) - 1 : 8 - parseInt(a.to[1]);
    const col = a.color === "green" ? "#26c2a3" : "#ca3431";
    const mid = a.color === "green" ? "arrowG" : "arrowR";
    return (
      <line
        key={i}
        x1={(fc + 0.5) * sq}
        y1={(fr + 0.5) * sq}
        x2={(tc + 0.5) * sq}
        y2={(tr + 0.5) * sq}
        stroke={col}
        strokeWidth={3}
        opacity={0.7}
        markerEnd={"url(#" + mid + ")"}
      />
    );
  });

  return (
    <div
      role="img"
      aria-label={"Chess board position: " + positionDescription}
      style={{
        width: s,
        height: s,
        position: "relative",
        borderRadius: "var(--r-sm)",
        overflow: "hidden",
        boxShadow: "var(--shadow-md)",
      }}
    >
      {squares}
      <svg
        width={s}
        height={s}
        aria-hidden="true"
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      >
        <defs>
          <marker id="arrowG" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <path d="M0,0 L8,3 L0,6Z" fill="#26c2a3" />
          </marker>
          <marker id="arrowR" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <path d="M0,0 L8,3 L0,6Z" fill="#ca3431" />
          </marker>
        </defs>
        {arrowEls}
      </svg>
    </div>
  );
});

Board.displayName = "Board";
export default Board;
