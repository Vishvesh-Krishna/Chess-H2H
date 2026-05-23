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
  toggleDemo: () => void;
  addGame: (game: Game) => void;
  removeGame: (id: string) => void;
}

const DemoContext = createContext<DemoContextValue>({
  games: [],
  isDemoMode: false,
  toggleDemo: () => {},
  addGame: () => {},
  removeGame: () => {},
});

export function useDemo() {
  return useContext(DemoContext);
}

export default function DemoProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState(false);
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
      saveUserGames(next);
      return next;
    });
  }, []);

  const removeGame = useCallback((id: string) => {
    setUserGames((prev) => {
      const next = prev.filter((g) => {
        return g.id !== id;
      });
      saveUserGames(next);
      return next;
    });
  }, []);

  return (
    <DemoContext.Provider value={{ games, isDemoMode, toggleDemo, addGame, removeGame }}>
      {children}
    </DemoContext.Provider>
  );
}
