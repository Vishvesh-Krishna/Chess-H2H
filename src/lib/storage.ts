import { Game } from "@/types";

const STORAGE_KEY = "vvn_games";

export function isValidGame(g: unknown): g is Game {
  if (!g || typeof g !== "object") return false;
  const obj = g as Record<string, unknown>;
  if (
    !(typeof obj.id === "string" || typeof obj.id === "number") ||
    typeof obj.white !== "string" ||
    typeof obj.black !== "string" ||
    typeof obj.result !== "string" ||
    !Array.isArray(obj.sans) ||
    !Array.isArray(obj.fens) ||
    !Array.isArray(obj.evals) ||
    typeof obj.totalMoves !== "number"
  ) {
    return false;
  }
  // Validate parallel array lengths
  const sans = obj.sans as unknown[];
  const fens = obj.fens as unknown[];
  const evals = obj.evals as unknown[];
  if (evals.length !== sans.length) return false;
  if (fens.length !== sans.length + 1) return false;
  // Validate optional parallel arrays if present
  if (Array.isArray(obj.moveClassifications) && obj.moveClassifications.length !== sans.length) return false;
  if (Array.isArray(obj.engineLines) && obj.engineLines.length !== sans.length) return false;
  if (Array.isArray(obj.timesWhite) && obj.timesWhite.length !== sans.length) return false;
  if (Array.isArray(obj.timesBlack) && obj.timesBlack.length !== sans.length) return false;
  return true;
}

export function loadUserGames(): Game[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((g) => {
        const valid = isValidGame(g);
        if (!valid) console.warn("[storage] Skipping invalid game:", g?.id ?? g);
        return valid;
      })
      .map((g) => {
        return Object.assign({}, g, {
          date: new Date(g.date),
          id: typeof g.id === "number" ? String(g.id) : g.id,
          analysisSource: g.analysisSource || "synthetic",
        });
      });
  } catch {
    return [];
  }
}

export function saveUserGames(games: Game[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
    return true;
  } catch (e) {
    console.error("[storage] Failed to save games:", e);
    return false;
  }
}
