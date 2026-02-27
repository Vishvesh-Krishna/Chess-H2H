import { Game } from "@/types";

const STORAGE_KEY = "vvn_games";

export function isValidGame(g: unknown): g is Game {
  if (!g || typeof g !== "object") return false;
  const obj = g as Record<string, unknown>;
  return (
    (typeof obj.id === "string" || typeof obj.id === "number") &&
    typeof obj.white === "string" &&
    typeof obj.black === "string" &&
    typeof obj.result === "string" &&
    Array.isArray(obj.sans) &&
    Array.isArray(obj.fens) &&
    Array.isArray(obj.evals) &&
    typeof obj.totalMoves === "number"
  );
}

export function loadUserGames(): Game[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidGame).map((g) => {
      return Object.assign({}, g, {
        date: new Date(g.date),
        id: typeof g.id === "number" ? String(g.id) : g.id,
      });
    });
  } catch {
    return [];
  }
}

export function saveUserGames(games: Game[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
  } catch {
    /* storage full or unavailable */
  }
}
