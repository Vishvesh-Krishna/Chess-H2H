"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Game } from "@/types";
import { isVishWin, isNithinWin, makePGN, getPlayerAccuracy } from "@/lib/utils";
import { PLAYER_1, PLAYER_2 } from "@/config/players";
import { parsePGN, buildGameFromPGN, analyzeImportedGame } from "@/lib/pgn";
import { downloadAllPGN } from "@/lib/export";
import { TC_LIST } from "@/lib/data";
import { useResponsive } from "@/hooks/useResponsive";
import { useTheme } from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";

interface GamesPageProps {
  games: Game[];
  onSelectGame: (g: Game) => void;
  addGame?: (game: Game) => void;
  updateGame?: (game: Game) => void;
  removeGame?: (id: string) => void;
  initialFilter?: string;
  initialTcFilter?: string;
  initialSearch?: string;
  onFilterChange?: (filter: string, tcFilter: string, search: string) => void;
}

export default function GamesPage({
  games,
  onSelectGame,
  addGame,
  updateGame,
  removeGame,
  initialFilter,
  initialTcFilter,
  initialSearch,
  onFilterChange,
}: GamesPageProps) {
  const { t } = useTheme();
  const { isMobile } = useResponsive();
  const [filter, setFilter] = useState(initialFilter || "all");
  const [search, setSearch] = useState(initialSearch || "");
  const [tcFilter, setTcFilter] = useState(initialTcFilter || "all");
  const [showImport, setShowImport] = useState(false);
  const [pgnText, setPgnText] = useState("");
  const [importMsg, setImportMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (onFilterChange) onFilterChange(filter, tcFilter, search);
  }, [filter, tcFilter, search, onFilterChange]);

  const filtered = useMemo(() => {
    return games.filter((g) => {
      if (filter === "vish" && !isVishWin(g)) return false;
      if (filter === "nithin" && !isNithinWin(g)) return false;
      if (filter === "draws" && g.result !== "1/2-1/2") return false;
      if (tcFilter !== "all" && g.timeControl !== tcFilter) return false;
      if (search && g.opening.toLowerCase().indexOf(search.toLowerCase()) < 0) return false;
      return true;
    });
  }, [games, filter, search, tcFilter]);

  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => listRef.current,
    estimateSize: () => (isMobile ? 62 : 66),
    overscan: 5,
  });

  const handleToggleImport = useCallback(() => {
    setShowImport((v) => {
      return !v;
    });
    setImportMsg(null);
  }, []);

  const handleImport = useCallback(() => {
    if (!pgnText.trim()) {
      setImportMsg({ type: "error", text: "Please paste a PGN first." });
      return;
    }
    // Attempt parse first for specific error messages
    const partial = parsePGN(pgnText);
    if (!partial) {
      const hasHeaders = /\[\w+\s+"[^"]*"\]/.test(pgnText);
      if (hasHeaders) {
        setImportMsg({ type: "error", text: "Headers found but no valid moves. Check the move text." });
      } else {
        setImportMsg({ type: "error", text: "No moves found. Paste a valid PGN with move text." });
      }
      return;
    }
    const game = buildGameFromPGN(pgnText);
    if (!game) {
      setImportMsg({ type: "error", text: "Illegal moves detected. The PGN contains invalid chess moves." });
      return;
    }
    if (addGame) {
      addGame(game);
    }
    setPgnText("");
    setShowImport(false);
    setImportMsg({ type: "success", text: "Game imported: " + game.white + " vs " + game.black + ". Stockfish analysis starting..." });

    // Start async Stockfish analysis in background
    if (updateGame) {
      analyzeImportedGame(game).then(
        (analyzed) => {
          updateGame(analyzed);
          setImportMsg({ type: "success", text: "Stockfish analysis complete for " + game.white + " vs " + game.black });
          setTimeout(() => setImportMsg(null), 3000);
        },
        (err) => {
          console.error("[stockfish] Analysis failed:", err);
          setImportMsg({ type: "error", text: "Stockfish analysis failed. Synthetic data retained." });
          setTimeout(() => setImportMsg(null), 5000);
        },
      );
    } else {
      setTimeout(() => setImportMsg(null), 3000);
    }
  }, [pgnText, addGame]);

  const handleClearPgn = useCallback(() => {
    setPgnText("");
    setImportMsg(null);
  }, []);

  const handleExportAll = useCallback(() => {
    if (filtered.length > 0) downloadAllPGN(filtered);
  }, [filtered]);

  const filterBtns: [string, string][] = [
    ["all", "All"],
    ["vish", PLAYER_1 + " Wins"],
    ["nithin", PLAYER_2 + " Wins"],
    ["draws", "Draws"],
  ];

  return (
    <div>
      <h1 className="sr-only">Games</h1>

      {importMsg && (
        <div
          role="alert"
          style={{
            padding: "8px 14px",
            borderRadius: "var(--r-sm)",
            marginBottom: "var(--sp-sm)",
            background: importMsg.type === "success" ? "rgba(129,182,76,0.15)" : "rgba(202,52,49,0.15)",
            color: importMsg.type === "success" ? t.green : "#ca3431",
            fontSize: "var(--fs-sm)",
            fontWeight: 600,
          }}
        >
          {importMsg.text}
        </div>
      )}

      {/* Filter bar */}
      <div role="toolbar" aria-label="Game filters" className="flex flex-wrap items-center gap-sm mb-md">
        <div role="group" aria-label="Result filter">
          {filterBtns.map((fb) => {
            return (
              <button
                key={fb[0]}
                className="btn"
                onClick={function () {
                  setFilter(fb[0]);
                }}
                aria-pressed={filter === fb[0]}
                style={{
                  padding: "7px 16px",
                  borderRadius: "var(--r-full)",
                  fontSize: "var(--fs-sm)",
                  fontWeight: 600,
                  background: filter === fb[0] ? t.green : "transparent",
                  color: filter === fb[0] ? "#fff" : t.textSecondary,
                  border: filter === fb[0] ? "none" : "1px solid " + t.border,
                  boxShadow: filter === fb[0] ? "0 2px 8px rgba(129,182,76,0.25)" : "none",
                  marginRight: 4,
                }}
              >
                {fb[1]}
              </button>
            );
          })}
        </div>
        <label className="sr-only" htmlFor="tc-filter">
          Time control
        </label>
        <select
          id="tc-filter"
          value={tcFilter}
          onChange={function (e) {
            setTcFilter(e.target.value);
          }}
          style={{
            padding: "6px 10px",
            borderRadius: "var(--r-sm)",
            border: "1px solid " + t.border,
            background: t.bgDark,
            color: t.textSecondary,
            fontSize: "var(--fs-sm)",
          }}
        >
          <option value="all">All Time Controls</option>
          {TC_LIST.map((tc) => {
            return (
              <option key={tc} value={tc}>
                {tc}
              </option>
            );
          })}
        </select>
        <label className="sr-only" htmlFor="opening-search">
          Search openings
        </label>
        <input
          id="opening-search"
          value={search}
          onChange={function (e) {
            setSearch(e.target.value);
          }}
          placeholder="Search opening..."
          style={{
            marginLeft: isMobile ? 0 : "auto",
            padding: "7px 14px",
            borderRadius: "var(--r-sm)",
            border: "1px solid " + t.border,
            background: t.bgDark,
            color: t.textSecondary,
            fontSize: "var(--fs-sm)",
            width: isMobile ? "100%" : 180,
          }}
        />
        <button
          className="btn"
          onClick={handleExportAll}
          style={{
            padding: "7px 14px",
            borderRadius: "var(--r-sm)",
            border: "1px solid " + t.border,
            background: t.bgDark,
            color: t.accent,
            fontSize: "var(--fs-sm)",
            fontWeight: 600,
          }}
        >
          Export All
        </button>
        <button
          className="btn"
          onClick={handleToggleImport}
          aria-expanded={showImport}
          style={{
            padding: "7px 14px",
            borderRadius: "var(--r-sm)",
            border: "1px solid " + t.border,
            background: t.bgDark,
            color: t.green,
            fontSize: "var(--fs-sm)",
            fontWeight: 600,
          }}
        >
          {showImport ? "Close" : "Import PGN"}
        </button>
      </div>

      {showImport && (
        <Card style={{ marginBottom: "var(--sp-md)", animation: "slideDown 0.2s ease" }}>
          <div className="section-header" style={{ color: t.textPrimary }}>
            Import PGN
          </div>
          <label className="sr-only" htmlFor="pgn-input">
            PGN text
          </label>
          <textarea
            id="pgn-input"
            value={pgnText}
            onChange={function (e) {
              setPgnText(e.target.value);
            }}
            placeholder="Paste PGN here..."
            style={{
              width: "100%",
              height: 80,
              background: t.bgDark,
              border: "1px solid " + t.border,
              borderRadius: "var(--r-sm)",
              color: t.textSecondary,
              fontSize: "var(--fs-sm)",
              padding: "var(--sp-sm)",
              resize: "vertical",
              fontFamily: "monospace",
            }}
          />
          <div className="flex gap-sm" style={{ marginTop: "var(--sp-sm)" }}>
            <button
              className="btn btn-primary"
              onClick={handleImport}
              style={{
                padding: "7px 18px",
                borderRadius: "var(--r-sm)",
                background: t.green,
                color: "#fff",
                fontSize: "var(--fs-sm)",
                fontWeight: 600,
              }}
            >
              Import
            </button>
            <button
              className="btn"
              onClick={handleClearPgn}
              style={{
                padding: "7px 18px",
                borderRadius: "var(--r-sm)",
                background: "transparent",
                color: t.textMuted,
                fontSize: "var(--fs-sm)",
                border: "1px solid " + t.border,
              }}
            >
              Clear
            </button>
          </div>
        </Card>
      )}

      <div aria-live="polite" className="text-sm text-muted mb-sm">
        {filtered.length} games
      </div>

      <div
        ref={listRef}
        role="list"
        aria-label="Game list"
        style={{ height: Math.min(filtered.length * (isMobile ? 62 : 66), 600), overflow: "auto" }}
      >
        <div style={{ height: virtualizer.getTotalSize(), width: "100%", position: "relative" }}>
          {virtualizer.getVirtualItems().map((virtualRow) => {
            const g = filtered[virtualRow.index];
            const vW = isVishWin(g);
            const nW = isNithinWin(g);
            const isUserGame = g.tags.includes("imported");
            return (
              <div
                key={g.id}
                role="listitem"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: virtualRow.size,
                  transform: "translateY(" + virtualRow.start + "px)",
                }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  className="game-row flex items-center justify-between"
                  onClick={function () {
                    onSelectGame(g);
                  }}
                  onKeyDown={function (e) {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectGame(g);
                    }
                  }}
                  aria-label={
                    g.white +
                    " vs " +
                    g.black +
                    ", " +
                    g.result +
                    ". " +
                    g.opening +
                    ", " +
                    g.timeControl +
                    ", " +
                    g.dateStr
                  }
                  style={{
                    padding: isMobile ? "10px 12px" : "12px 16px",
                    background: t.bgCard,
                    borderRadius: "var(--r-md)",
                    marginBottom: "var(--sp-xs)",
                    cursor: "pointer",
                    border: "1px solid " + t.border,
                    boxShadow: "var(--shadow-sm)",
                  }}
                >
                  <div className="flex items-center flex-1 gap-md" style={{ minWidth: 0 }}>
                    <div
                      aria-hidden="true"
                      className="shrink-0"
                      style={{
                        width: 3,
                        height: 30,
                        borderRadius: 2,
                        background: vW ? t.vishColor : nW ? t.nithinColor : t.textMuted,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div className="text-md" style={{ color: t.textPrimary }}>
                        <b>{g.white}</b> <span className="text-xs text-muted">vs</span> <b>{g.black}</b>
                      </div>
                      <div className="text-xs text-muted truncate">
                        {g.opening} &middot; {g.eco} &middot; {g.totalMoves}m &middot; {g.timeControl}
                        {!isMobile &&
                          g.tags.map((tag) => {
                            return (
                              <span key={tag} className="badge text-xs" style={{ marginLeft: 4, background: t.bgDark }}>
                                {tag}
                              </span>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center shrink-0 gap-md">
                    {!isMobile && (
                      <div className="text-xs text-muted">
                        <span className="text-vish">{getPlayerAccuracy(g, PLAYER_1)}%</span> &middot;{" "}
                        <span className="text-nithin">{getPlayerAccuracy(g, PLAYER_2)}%</span>
                      </div>
                    )}
                    <div style={{ textAlign: "right" }}>
                      <div
                        className="text-md font-bold"
                        style={{ color: vW ? t.vishColor : nW ? t.nithinColor : t.textMuted }}
                      >
                        {g.result}
                      </div>
                      <div className="text-xs text-muted">{g.dateStr}</div>
                    </div>
                    <button
                      className="btn btn-ghost"
                      aria-label={"Copy PGN for " + g.white + " vs " + g.black}
                      onClick={function (e) {
                        e.stopPropagation();
                        if (navigator.clipboard) navigator.clipboard.writeText(makePGN(g));
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontSize: 14,
                        color: t.textMuted,
                        padding: "var(--sp-xs)",
                      }}
                    >
                      <span aria-hidden="true">&#x1F4CB;</span>
                    </button>
                    {isUserGame && removeGame && (
                      <button
                        className="btn btn-ghost"
                        aria-label={"Delete game " + g.white + " vs " + g.black}
                        onClick={function (e) {
                          e.stopPropagation();
                          if (window.confirm("Delete " + g.white + " vs " + g.black + "? This cannot be undone.")) {
                            removeGame(g.id);
                          }
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: 14,
                          color: "#ca3431",
                          padding: "var(--sp-xs)",
                        }}
                      >
                        <span aria-hidden="true">&#x1F5D1;</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
