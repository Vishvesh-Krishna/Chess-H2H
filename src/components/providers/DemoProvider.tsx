"use client";

/**
 * Demo mode provider — shows placeholder data to preview what the app looks like
 * with games. Remove this file + DemoToggle + references when real games are flowing.
 */

import { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef, ReactNode } from "react";
import { Game } from "@/types";
import { buildDemoGames } from "@/lib/data";
import { loadUserGames, saveUserGames } from "@/lib/storage";

interface DemoContextValue {
  games: Game[];
  isDemoMode: boolean;
  storageError: string | null;
  toggleDemo: () => void;
  addGame: (game: Game) => void;
  updateGame: (game: Game) => void;
  removeGame: (id: string) => void;
}

const DemoContext = createContext<DemoContextValue>({
  games: [],
  isDemoMode: false,
  storageError: null,
  toggleDemo: () => {},
  addGame: () => {},
  updateGame: () => {},
  removeGame: () => {},
});

export function useDemo() {
  return useContext(DemoContext);
}

export default function DemoProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [userGames, setUserGames] = useState<Game[]>(() => {
    if (typeof window === "undefined") return [];
    return loadUserGames();
  });
  const demoGamesRef = useRef<Game[] | null>(null);
  const demoGames = useMemo(() => {
    if (!isDemoMode) return [];
    if (!demoGamesRef.current) demoGamesRef.current = buildDemoGames();
    return demoGamesRef.current;
  }, [isDemoMode]);

  useEffect(() => {
    const stored = localStorage.getItem("demoMode");
    if (stored === "true") setIsDemoMode(true);
  }, []);

  const games = useMemo(() => {
    if (isDemoMode) {
      return [...userGames, ...demoGames].sort((a, b) => {
        return b.date.getTime() - a.date.getTime();
      });
    }
    return userGames;
  }, [isDemoMode, userGames, demoGames]);

  function persistGames(next: Game[]) {
    const ok = saveUserGames(next);
    if (!ok) {
      setStorageError("Failed to save games. Storage may be full.");
    } else {
      setStorageError(null);
    }
  }

  function toggleDemo() {
    setIsDemoMode((prev) => {
      const next = !prev;
      localStorage.setItem("demoMode", String(next));
      return next;
    });
  }

  const addGame = useCallback((game: Game) => {
    setUserGames((prev) => {
      const next = [game, ...prev];
      persistGames(next);
      return next;
    });
  }, []);

  const updateGame = useCallback((game: Game) => {
    setUserGames((prev) => {
      const next = prev.map((g) => (g.id === game.id ? game : g));
      persistGames(next);
      return next;
    });
  }, []);

  const removeGame = useCallback((id: string) => {
    setUserGames((prev) => {
      const next = prev.filter((g) => {
        return g.id !== id;
      });
      persistGames(next);
      return next;
    });
  }, []);

  return (
    <DemoContext.Provider value={{ games, isDemoMode, storageError, toggleDemo, addGame, updateGame, removeGame }}>
      {storageError && (
        <div
          role="alert"
          style={{
            padding: "8px 14px",
            background: "rgba(202,52,49,0.15)",
            color: "#ca3431",
            fontSize: "var(--fs-sm)",
            fontWeight: 600,
            textAlign: "center",
          }}
        >
          {storageError}
        </div>
      )}
      {children}
    </DemoContext.Provider>
  );
}
