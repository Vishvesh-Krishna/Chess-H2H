import { Chess } from "chess.js";
import { Game } from "@/types";
import { PLAYER_1, PLAYER_2 } from "@/config/players";
import { formatGameDate } from "@/lib/utils";
import { OPENINGS_DATA, makeRng, generateClassifications, generateEngineLines } from "@/lib/data";
import { generateFens } from "@/lib/chess";
import { analyzeGame } from "@/lib/stockfish";

/**
 * Parse PGN text and extract headers + move list.
 */
export function parsePGN(text: string): Partial<Game> | null {
  if (!text || !text.trim()) return null;

  // Extract headers
  const headerRegex = /\[(\w+)\s+"([^"]*)"\]/g;
  const headers: Record<string, string> = {};
  let match: RegExpExecArray | null;
  while ((match = headerRegex.exec(text)) !== null) {
    headers[match[1]] = match[2];
  }

  // Extract move text (everything after the last header line)
  const moveSection = text.replace(/\[[^\]]*\]\s*/g, "").trim();
  if (!moveSection) return null;

  // Strip comments {...}, variations (...), NAGs $N, and result
  let cleaned = moveSection;
  // Remove nested variations (...)
  let prev = "";
  while (prev !== cleaned) {
    prev = cleaned;
    cleaned = cleaned.replace(/\([^()]*\)/g, " ");
  }
  // Remove comments {...}
  cleaned = cleaned.replace(/\{[^}]*\}/g, " ");
  // Remove NAGs
  cleaned = cleaned.replace(/\$\d+/g, " ");
  // Remove result at end
  cleaned = cleaned.replace(/\s*(1-0|0-1|1\/2-1\/2|\*)\s*$/, "");
  // Remove move numbers like "1." or "1..."
  cleaned = cleaned.replace(/\d+\.{1,3}\s*/g, " ");
  // Normalize whitespace
  cleaned = cleaned.replace(/\s+/g, " ").trim();

  const rawSans = cleaned
    ? cleaned.split(" ").filter((s) => {
        return s.length > 0;
      })
    : [];
  if (rawSans.length === 0) return null;

  // Validate moves via chess.js, stop at first invalid move
  const chess = new Chess();
  const sans: string[] = [];
  for (let i = 0; i < rawSans.length; i++) {
    try {
      chess.move(rawSans[i]);
      sans.push(rawSans[i]);
    } catch {
      console.warn("[pgn] Invalid move at index " + i + ": " + rawSans[i]);
      break;
    }
  }
  if (sans.length === 0) return null;

  const white = headers["White"] || "White";
  const black = headers["Black"] || "Black";
  const result = headers["Result"] || "*";
  const eco = headers["ECO"] || "";
  const dateStr = headers["Date"] || "";
  const timeControl = headers["TimeControl"] || "";

  // Try to match an opening from ECO or first moves
  let opening = "Unknown Opening";
  let openingMoves: string[] = [];
  if (eco) {
    const found = OPENINGS_DATA.find((o) => {
      return o.eco === eco;
    });
    if (found) {
      opening = found.name;
      openingMoves = found.moves;
    }
  }
  if (opening === "Unknown Opening") {
    // Try to match by first moves
    for (let i = 0; i < OPENINGS_DATA.length; i++) {
      const op = OPENINGS_DATA[i];
      let matches = true;
      for (let j = 0; j < op.moves.length; j++) {
        if (!sans[j] || sans[j] !== op.moves[j]) {
          matches = false;
          break;
        }
      }
      if (matches) {
        opening = op.name;
        openingMoves = op.moves;
        break;
      }
    }
  }
  if (openingMoves.length === 0) {
    openingMoves = sans.slice(0, Math.min(4, sans.length));
  }

  return {
    white,
    black,
    result,
    opening,
    eco: eco || "A00",
    openingMoves,
    sans,
    totalMoves: sans.length,
    dateStr: dateStr || new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    timeControl: timeControl || "Unknown",
  };
}

/**
 * Build a full Game object from PGN text with synthetic analysis data.
 */
export function buildGameFromPGN(text: string): Game | null {
  const partial = parsePGN(text);
  if (!partial || !partial.sans || partial.sans.length === 0) return null;

  const total = partial.sans.length;
  const rng = makeRng(total);

  // Generate proper FENs from the actual moves
  const gameFens = generateFens(partial.sans);

  const { evals, mc } = generateClassifications(rng, total);

  const wAcc = 55 + Math.floor(rng() * 40);
  const bAcc = 55 + Math.floor(rng() * 40);

  const { engineLines, bestMoves } = generateEngineLines(rng, evals, total);

  const tw: number[] = [];
  const tb: number[] = [];
  for (let ti = 0; ti < total; ti++) {
    tw.push(3 + Math.floor(rng() * 90));
    tb.push(3 + Math.floor(rng() * 90));
  }

  // Determine if PLAYER_1 or PLAYER_2 is playing
  const vishW = partial.white === PLAYER_1;
  const vishB = partial.black === PLAYER_1;
  const vishAccuracy = vishW ? wAcc : vishB ? bAcc : wAcc;
  const nithinAccuracy = vishW ? bAcc : vishB ? wAcc : bAcc;

  // Parse date
  let date = new Date();
  if (partial.dateStr && partial.dateStr.indexOf(".") >= 0) {
    // PGN date format: YYYY.MM.DD
    const parts = partial.dateStr.split(".");
    if (parts.length === 3) {
      const y = parseInt(parts[0]);
      const m = parseInt(parts[1]) - 1;
      const d = parseInt(parts[2]);
      if (!isNaN(y) && !isNaN(m) && !isNaN(d)) date = new Date(y, m, d);
    }
  }

  return {
    id: crypto.randomUUID(),
    date,
    dateStr: formatGameDate(date),
    white: partial.white || "White",
    black: partial.black || "Black",
    result: partial.result || "*",
    opening: partial.opening || "Unknown",
    eco: partial.eco || "A00",
    openingMoves: partial.openingMoves || [],
    totalMoves: total,
    evals,
    moveClassifications: mc,
    whiteAccuracy: wAcc,
    blackAccuracy: bAcc,
    vishAccuracy,
    nithinAccuracy,
    fens: gameFens,
    sans: partial.sans,
    timesWhite: tw,
    timesBlack: tb,
    engineLines,
    bestMoves,
    timeControl: partial.timeControl || "Unknown",
    tags: ["imported"],
    analysisSource: "synthetic",
  };
}

/**
 * Run Stockfish WASM analysis on an imported game, replacing synthetic data with real evals.
 */
export async function analyzeImportedGame(
  game: Game,
  onProgress?: (moveIdx: number, total: number) => void,
): Promise<Game> {
  const result = await analyzeGame(game.fens, game.sans, onProgress);

  const vishW = game.white === PLAYER_1;
  const vishB = game.black === PLAYER_1;

  return {
    ...game,
    evals: result.evals,
    moveClassifications: result.moveClassifications,
    engineLines: result.engineLines,
    bestMoves: result.bestMoves,
    whiteAccuracy: result.whiteAccuracy,
    blackAccuracy: result.blackAccuracy,
    vishAccuracy: vishW ? result.whiteAccuracy : vishB ? result.blackAccuracy : result.whiteAccuracy,
    nithinAccuracy: vishW ? result.blackAccuracy : vishB ? result.whiteAccuracy : result.blackAccuracy,
    analysisSource: "stockfish",
  };
}
