import { Game } from "@/types";
import { OPENINGS_DATA, makeRng, generateClassifications, generateEngineLines } from "@/lib/data";
import { generateFens } from "@/lib/chess";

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

  const sans = cleaned
    ? cleaned.split(" ").filter((s) => {
        return s.length > 0;
      })
    : [];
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

  // Determine if "Vish" or "Nithin" is playing
  const vishW = partial.white === "Vish";
  const vishB = partial.black === "Vish";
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

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return {
    id: crypto.randomUUID(),
    date,
    dateStr: MONTHS[date.getMonth()] + " " + date.getDate() + ", " + date.getFullYear(),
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
  };
}
