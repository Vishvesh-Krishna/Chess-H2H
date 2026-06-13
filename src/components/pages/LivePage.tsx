"use client";

import { useState, useEffect, useMemo } from "react";
import { START_FEN } from "@/lib/chess";
import { PLAYER_1, PLAYER_2 } from "@/config/players";
import { DEMO_FENS, DEMO_SANS } from "@/lib/data";
import { playSound } from "@/lib/sounds";
import { useResponsive, useContainerWidth } from "@/hooks/useResponsive";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";
import Board from "@/components/ui/Board";
import EvalBarV from "@/components/ui/EvalBarV";
import EvalBarH from "@/components/ui/EvalBarH";
import EvalGraph from "@/components/ui/EvalGraph";

export default function LivePage() {
  const { t } = useTheme();
  const { isMobile } = useResponsive();
  const { ref: containerRef, containerWidth } = useContainerWidth(0);
  const [connected, setConnected] = useState(false);
  const [mc, setMc] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setConnected(true);
    }, 1000);
    return function () {
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!connected) return;
    const interval = setInterval(() => {
      setMc((c) => {
        if (c < DEMO_FENS.length - 1) {
          playSound();
          return c + 1;
        }
        return c;
      });
    }, 2500);
    return function () {
      clearInterval(interval);
    };
  }, [connected]);

  const fen = DEMO_FENS[mc] || START_FEN;
  const ev = mc > 0 ? mc * 0.15 - 0.3 : 0.2;
  const moveNum = Math.floor(mc / 2) + 1;
  const phase = moveNum <= 5 ? "Opening" : moveNum <= 15 ? "Middlegame" : "Endgame";

  const liveEvals = useMemo(() => {
    const evals: number[] = [];
    for (let i = 0; i <= mc; i++) evals.push(i > 0 ? i * 0.15 - 0.3 : 0.2);
    return evals;
  }, [mc]);

  const boardSize = isMobile ? Math.min(containerWidth - 36, 400) : 360;

  const moveEls = useMemo(() => {
    const els: React.ReactNode[] = [];
    for (let p = 0; p < Math.ceil((mc + 1) / 2); p++) {
      els.push(
        <div key={p} style={{ display: "flex", marginBottom: 1 }}>
          <span style={{ width: 28, fontSize: "var(--fs-xs)", color: t.textMuted }}>{p + 1}.</span>
          <span
            style={{ flex: 1, fontSize: "var(--fs-sm)", color: t.textPrimary, fontWeight: p * 2 === mc ? 700 : 400 }}
          >
            {DEMO_SANS[p * 2] || ""}
          </span>
          <span
            style={{
              flex: 1,
              fontSize: "var(--fs-sm)",
              color: t.textPrimary,
              fontWeight: p * 2 + 1 === mc ? 700 : 400,
            }}
          >
            {DEMO_SANS[p * 2 + 1] || ""}
          </span>
        </div>,
      );
    }
    return els;
  }, [mc, t.textMuted, t.textPrimary]);

  return (
    <div ref={containerRef}>
      <h1 className="sr-only">Live Game</h1>

      {/* Status bar */}
      <Card
        as="section"
        ariaLabel="Connection status"
        style={{
          marginBottom: "var(--sp-md)",
          padding: "10px 16px",
          display: "flex",
          alignItems: "center",
          gap: "var(--sp-md)",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-sm)" }}>
          <div
            aria-hidden="true"
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: connected ? "#e05252" : t.textMuted,
              animation: connected ? "livePulse 2s infinite" : "none",
            }}
          />
          <span
            aria-live="polite"
            style={{ fontSize: "var(--fs-md)", fontWeight: 700, color: connected ? "#e05252" : t.textMuted }}
          >
            {connected ? "LIVE" : "CONNECTING..."}
          </span>
        </div>
        <span className="badge" style={{ background: t.bgDark, color: t.accent }}>
          {phase}
        </span>
        <span style={{ fontSize: "var(--fs-xs)", color: t.textMuted, marginLeft: "auto", fontFamily: "monospace" }}>
          DGT LiveChess &middot; localhost:1982
        </span>
      </Card>

      {connected && (
        <div className="mobile-stack" style={{ display: "flex", gap: "var(--sp-md)", flexWrap: "wrap" }}>
          {/* Board area */}
          <div className="mobile-full">
            {/* Top player */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 12px",
                background: t.bgCard,
                borderRadius: "var(--r-md) var(--r-md) 0 0",
                borderTop: "1px solid " + t.border,
                borderLeft: "1px solid " + t.border,
                borderRight: "1px solid " + t.border,
                borderBottom: "none",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-sm)" }}>
                <div
                  aria-hidden="true"
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: "var(--r-sm)",
                    background: t.evalBlack,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "var(--fs-xs)",
                    fontWeight: 700,
                    color: "#fff",
                  }}
                >
                  N
                </div>
                <span style={{ fontSize: "var(--fs-md)", fontWeight: 600, color: t.textPrimary }}>{PLAYER_2}</span>
              </div>
              <span
                aria-label={PLAYER_2 + " clock: 12 minutes 47 seconds"}
                style={{
                  fontSize: "var(--fs-lg)",
                  fontFamily: "monospace",
                  fontWeight: 700,
                  color: t.textPrimary,
                  background: t.bgDark,
                  padding: "3px 10px",
                  borderRadius: "var(--r-sm)",
                }}
              >
                12:47
              </span>
            </div>
            {/* Board + eval */}
            <div style={{ display: "flex" }}>
              <EvalBarV evaluation={ev} height={boardSize} />
              <Board fen={fen} size={boardSize} />
            </div>
            {/* Bottom player */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 12px",
                background: t.bgCard,
                borderRadius: "0 0 var(--r-md) var(--r-md)",
                borderBottom: "1px solid " + t.border,
                borderLeft: "1px solid " + t.border,
                borderRight: "1px solid " + t.border,
                borderTop: "none",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-sm)" }}>
                <div
                  aria-hidden="true"
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: "var(--r-sm)",
                    background: t.evalWhite,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "var(--fs-xs)",
                    fontWeight: 700,
                    color: t.bgDark,
                  }}
                >
                  V
                </div>
                <span style={{ fontSize: "var(--fs-md)", fontWeight: 600, color: t.textPrimary }}>{PLAYER_1}</span>
              </div>
              <span
                aria-label={PLAYER_1 + " clock: 14 minutes 32 seconds"}
                style={{
                  fontSize: "var(--fs-lg)",
                  fontFamily: "monospace",
                  fontWeight: 700,
                  color: t.textPrimary,
                  background: t.bgDark,
                  padding: "3px 10px",
                  borderRadius: "var(--r-sm)",
                }}
              >
                14:32
              </span>
            </div>
            {/* Eval graph */}
            <div style={{ marginTop: "var(--sp-sm)" }}>
              <EvalGraph evals={liveEvals} cur={mc} width={boardSize + 30} height={50} />
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ flex: 1, minWidth: isMobile ? "100%" : 240 }}>
            <Card as="section" ariaLabel="Move list" style={{ marginBottom: "var(--sp-sm)", padding: "var(--sp-md)" }}>
              <h2 className="section-header" style={{ color: t.textPrimary }}>
                Moves
              </h2>
              <div aria-live="polite" aria-atomic="false">
                {moveEls}
              </div>
            </Card>
            <Card
              as="section"
              ariaLabel="Engine evaluation"
              style={{ marginBottom: "var(--sp-sm)", padding: "var(--sp-md)" }}
            >
              <h2 className="section-header" style={{ color: t.textPrimary }}>
                Engine
              </h2>
              <EvalBarH evaluation={ev} />
              <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted, marginTop: "var(--sp-xs)" }}>
                Stockfish 17.1 &middot; depth 22
              </div>
            </Card>
            <Card
              as="section"
              ariaLabel="Clock prediction"
              style={{ marginBottom: "var(--sp-sm)", padding: "var(--sp-md)" }}
            >
              <h2 className="section-header" style={{ color: t.textPrimary }}>
                Clock Prediction
              </h2>
              <div aria-live="polite" style={{ fontSize: "var(--fs-xs)", color: t.textSecondary, lineHeight: 1.8 }}>
                {PLAYER_1 + ": ~" + Math.max(1, Math.floor((15 * 60 - mc * 22) / 22)) + " moves before time pressure"}
                <br />
                {PLAYER_2 + ": ~" + Math.max(1, Math.floor((12 * 60 - mc * 19) / 19)) + " moves before time pressure"}
              </div>
            </Card>
            <Card style={{ textAlign: "center", padding: "var(--sp-md)" }}>
              <div style={{ fontSize: "var(--fs-xs)", color: t.textMuted, marginBottom: "var(--sp-xs)" }}>
                Spectator Link
              </div>
              <div style={{ fontSize: "var(--fs-sm)", color: t.green, fontFamily: "monospace", fontWeight: 600 }}>
                vishvsnithin.com/live
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
