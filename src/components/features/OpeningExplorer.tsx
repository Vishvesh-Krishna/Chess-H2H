"use client";

import { useState, useMemo, useCallback } from "react";
import { Game } from "@/types";
import { isVishWin, isNithinWin } from "@/lib/utils";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";
import Board from "@/components/ui/Board";

interface OpeningExplorerProps {
  games: Game[];
}

export default function OpeningExplorer({ games }: OpeningExplorerProps) {
  const { t } = useTheme();
  const [path, setPath] = useState<string[]>([]);

  const matching = useMemo(() => {
    return games.filter((g) => {
      for (let i = 0; i < path.length; i++) {
        if (!g.openingMoves[i] || g.openingMoves[i] !== path[i]) return false;
      }
      return true;
    });
  }, [games, path]);

  const nextMoves = useMemo(() => {
    const nextMap: Record<string, { move: string; count: number; vW: number; nW: number; dr: number }> = {};
    matching.forEach((g) => {
      const next = g.openingMoves[path.length];
      if (next) {
        if (!nextMap[next]) nextMap[next] = { move: next, count: 0, vW: 0, nW: 0, dr: 0 };
        nextMap[next].count++;
        if (isVishWin(g)) nextMap[next].vW++;
        else if (isNithinWin(g)) nextMap[next].nW++;
        else nextMap[next].dr++;
      }
    });
    return Object.values(nextMap).sort((a, b) => {
      return b.count - a.count;
    });
  }, [matching, path.length]);

  const { vW, nW, dr } = useMemo(() => {
    return {
      vW: matching.filter(isVishWin).length,
      nW: matching.filter(isNithinWin).length,
      dr: matching.filter((g) => {
        return g.result === "1/2-1/2";
      }).length,
    };
  }, [matching]);

  const previewFen = useMemo(() => {
    if (path.length === 0) return null;
    // Find a matching game that has a FEN at the path depth
    for (let i = 0; i < matching.length; i++) {
      const g = matching[i];
      if (g.fens && g.fens.length > path.length) {
        return g.fens[path.length];
      }
    }
    return null;
  }, [matching, path.length]);

  const handleReset = useCallback(() => {
    setPath([]);
  }, []);

  const breadcrumbs = useMemo(() => {
    const nodes: React.ReactNode[] = [
      <span
        key="start"
        role="button"
        tabIndex={0}
        className="clickable"
        onClick={handleReset}
        onKeyDown={function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleReset();
          }
        }}
        style={{ fontSize: "var(--fs-md)", color: t.green, fontWeight: 600 }}
      >
        Start
      </span>,
    ];
    path.forEach((m, i) => {
      const idx = i;
      nodes.push(
        <span key={"sep" + i} aria-hidden="true" style={{ color: t.textMuted }}>
          {" "}
          &rsaquo;{" "}
        </span>,
      );
      nodes.push(
        <span
          key={"m" + i}
          role="button"
          tabIndex={0}
          className="clickable"
          onClick={function () {
            setPath(path.slice(0, idx + 1));
          }}
          onKeyDown={function (e) {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setPath(path.slice(0, idx + 1));
            }
          }}
          style={{ fontSize: "var(--fs-md)", color: t.textPrimary, fontWeight: 500 }}
        >
          {i % 2 === 0 ? Math.floor(i / 2) + 1 + "." : ""}
          {m}
        </span>,
      );
    });
    return nodes;
  }, [path, t, handleReset]);

  return (
    <Card as="section" ariaLabel="Opening explorer">
      <h2 className="section-header" style={{ color: t.textPrimary }}>
        Opening Explorer
      </h2>
      <nav
        aria-label="Opening move path"
        style={{ display: "flex", gap: "var(--sp-xs)", marginBottom: "var(--sp-md)", flexWrap: "wrap" }}
      >
        {breadcrumbs}
      </nav>
      {previewFen && (
        <div style={{ marginBottom: "var(--sp-md)" }}>
          <Board fen={previewFen} size={120} />
        </div>
      )}
      <div
        style={{
          display: "flex",
          gap: "var(--sp-sm)",
          marginBottom: "var(--sp-md)",
          fontSize: "var(--fs-sm)",
          flexWrap: "wrap",
        }}
      >
        <span style={{ color: t.textMuted }}>
          Games: <b style={{ color: t.textPrimary }}>{matching.length}</b>
        </span>
        <span style={{ color: t.vishColor }}>Vish: {vW}</span>
        <span style={{ color: t.textMuted }}>Draw: {dr}</span>
        <span style={{ color: t.nithinColor }}>Nithin: {nW}</span>
      </div>
      {matching.length > 0 && (
        <div
          role="img"
          aria-label={"Win ratio: Vish " + vW + ", Draws " + dr + ", Nithin " + nW}
          style={{
            display: "flex",
            height: 7,
            borderRadius: "var(--r-sm)",
            overflow: "hidden",
            marginBottom: "var(--sp-md)",
          }}
        >
          <div
            style={{ width: (vW / matching.length) * 100 + "%", background: t.vishColor, transition: "width 0.5s" }}
          />
          <div
            style={{ width: (dr / matching.length) * 100 + "%", background: t.textMuted, transition: "width 0.5s" }}
          />
          <div
            style={{ width: (nW / matching.length) * 100 + "%", background: t.nithinColor, transition: "width 0.5s" }}
          />
        </div>
      )}
      <div role="list" aria-label="Available moves">
        {nextMoves.length > 0 ? (
          nextMoves.map((nm) => {
            return (
              <div key={nm.move} role="listitem">
                <div
                  role="button"
                  tabIndex={0}
                  className="game-row"
                  onClick={function () {
                    setPath(path.concat([nm.move]));
                  }}
                  onKeyDown={function (e) {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPath(path.concat([nm.move]));
                    }
                  }}
                  aria-label={
                    nm.move + ", " + nm.count + " games. Vish " + nm.vW + ", Draws " + nm.dr + ", Nithin " + nm.nW
                  }
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 12px",
                    borderRadius: "var(--r-sm)",
                    cursor: "pointer",
                    marginBottom: 2,
                    background: t.bgDark,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-sm)" }}>
                    <span style={{ fontSize: "var(--fs-base)", fontWeight: 600, color: t.textPrimary }}>
                      {path.length % 2 === 0 ? Math.floor(path.length / 2) + 1 + "." : ""}
                      {nm.move}
                    </span>
                    <span style={{ fontSize: "var(--fs-xs)", color: t.textMuted }}>{nm.count} games</span>
                  </div>
                  <div
                    aria-hidden="true"
                    style={{ display: "flex", height: 7, width: 80, borderRadius: "var(--r-sm)", overflow: "hidden" }}
                  >
                    <div
                      style={{
                        width: (nm.vW / nm.count) * 100 + "%",
                        background: t.vishColor,
                        transition: "width 0.3s",
                      }}
                    />
                    <div
                      style={{
                        width: (nm.dr / nm.count) * 100 + "%",
                        background: t.textMuted,
                        transition: "width 0.3s",
                      }}
                    />
                    <div
                      style={{
                        width: (nm.nW / nm.count) * 100 + "%",
                        background: t.nithinColor,
                        transition: "width 0.3s",
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div style={{ fontSize: "var(--fs-sm)", color: t.textMuted, padding: "var(--sp-sm)" }}>
            No more moves in database
          </div>
        )}
      </div>
    </Card>
  );
}
