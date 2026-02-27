import { Chess } from "chess.js";
import { Opening, Game, ClassificationType } from "@/types";
import { generateFens } from "@/lib/chess";

export const OPENINGS_DATA: Opening[] = [
  { name: "Sicilian Defense", eco: "B20", moves: ["e4", "c5"] },
  { name: "Italian Game", eco: "C50", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4"] },
  { name: "Queen's Gambit", eco: "D30", moves: ["d4", "d5", "c4"] },
  { name: "French Defense", eco: "C00", moves: ["e4", "e6"] },
  { name: "Caro-Kann", eco: "B10", moves: ["e4", "c6"] },
  { name: "King's Indian", eco: "E60", moves: ["d4", "Nf6", "c4", "g6"] },
  { name: "Ruy Lopez", eco: "C60", moves: ["e4", "e5", "Nf3", "Nc6", "Bb5"] },
  { name: "English Opening", eco: "A20", moves: ["c4", "e5"] },
  { name: "Pirc Defense", eco: "B07", moves: ["e4", "d6", "d4", "Nf6"] },
  { name: "Scotch Game", eco: "C45", moves: ["e4", "e5", "Nf3", "Nc6", "d4"] },
];

// Keep DEMO_FENS and DEMO_SANS for LivePage which uses them for its simulation
export const DEMO_FENS: string[] = [
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
  "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2",
  "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
  "r1bqkbnr/pp1ppppp/2n5/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
  "r1bqkbnr/pp1ppppp/2n5/2p5/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq d3 0 3",
  "r1bqkbnr/pp1ppppp/2n5/8/3pP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4",
  "r1bqkbnr/pp1ppppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4",
  "r1bqkb1r/pp1ppppp/2n2n2/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq - 1 5",
  "r1bqkb1r/pp1ppppp/2n2n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R b KQkq - 2 5",
  "r1bqkb1r/pp2pppp/2n2n2/3p4/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq d6 0 6",
  "r1bqkb1r/pp2pppp/2n2n2/3pP3/3N4/2N5/PPP2PPP/R1BQKB1R b KQkq - 0 6",
  "r1bqkb1r/pp2pppp/2n5/3pPn2/3N4/2N5/PPP2PPP/R1BQKB1R w KQkq - 1 7",
  "r1bqkb1r/pp2pppp/2n5/3pPN2/8/2N5/PPP2PPP/R1BQKB1R b KQkq - 0 7",
  "r1bqkb1r/pp2pppp/8/3pPn2/8/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 8",
  "r1bqkb1r/pp2pppp/8/3pPN2/8/8/PPP2PPP/R1BQKB1R b KQkq - 0 8",
];

export const DEMO_SANS: string[] = [
  "e4",
  "c5",
  "Nf3",
  "Nc6",
  "d4",
  "cxd4",
  "Nxd4",
  "Nf6",
  "Nc3",
  "d5",
  "e5",
  "Nfd7",
  "Nf5",
  "Nxe5",
  "N3e4",
];

export const TC_LIST = ["Blitz 5+2d", "Blitz 5+0", "Rapid 15+10", "Classical 30+0", "Blitz 3+2", "Rapid 10+5"];
const TAG_LIST = ["casual", "serious", "tournament", "practice", "after-work"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function makeRng(seed: number): () => number {
  let s = seed;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateClassifications(
  rng: () => number,
  total: number,
): { evals: number[]; mc: ClassificationType[] } {
  const evals: number[] = [];
  let ev = 0.2;
  const mc: ClassificationType[] = [];

  for (let m = 0; m < total; m++) {
    const swing = (rng() - 0.45) * (rng() > 0.85 ? 3.5 : rng() > 0.7 ? 1.5 : 0.6);
    ev = Math.max(-8, Math.min(8, ev + swing));
    evals.push(parseFloat(ev.toFixed(2)));
    const a = Math.abs(swing);
    const r2 = rng();
    if (a > 2.5) mc.push("blunder");
    else if (a > 1.5 && r2 < 0.3) mc.push("miss");
    else if (a > 1.0) mc.push("mistake");
    else if (a > 0.3) mc.push("inaccuracy");
    else if (a < 0.02 && r2 < 0.05) mc.push("brilliant");
    else if (a < 0.03 && r2 < 0.1) mc.push("great");
    else if (a < 0.05) mc.push("best");
    else if (a < 0.12) mc.push("excellent");
    else if (a < 0.2) mc.push("good");
    else if (m < 6 && r2 < 0.4) mc.push("book");
    else mc.push("good");
  }

  return { evals, mc };
}

export function generateEngineLines(rng: () => number, evals: number[], total: number) {
  const bestMovePool = ["Nf5", "Bc4", "d5", "Nc3", "Qe2", "Re1", "Bg5", "a3", "h3", "Bb5"];
  const lineMovesA = ["Nf5", "Bxf5", "exf5", "Qd4"];
  const lineMovesB = ["Be7", "Rd1", "O-O"];
  const lineMovesC = ["Bc4", "d5", "Nc3", "Qe2"];
  const lineMovesD = ["Nf6", "e6", "d4"];
  const lineMovesE = ["a3", "h3", "Re1", "Bg5"];
  const lineMovesF = ["a6", "h6", "Rf8"];

  const engineLines = [];
  const bestMoves = [];
  for (let ei = 0; ei < total; ei++) {
    const baseEv = evals[ei] || 0;
    engineLines.push([
      {
        moves: lineMovesA[ei % 4] + " " + lineMovesB[ei % 3],
        eval: parseFloat((baseEv + (rng() - 0.5) * 0.3).toFixed(2)),
      },
      {
        moves: lineMovesC[ei % 4] + " " + lineMovesD[ei % 3],
        eval: parseFloat((baseEv + (rng() - 0.5) * 0.8).toFixed(2)),
      },
      {
        moves: lineMovesE[ei % 4] + " " + lineMovesF[ei % 3],
        eval: parseFloat((baseEv + (rng() - 0.5) * 1.2).toFixed(2)),
      },
    ]);
    bestMoves.push(bestMovePool[ei % 10]);
  }

  return { engineLines, bestMoves };
}

export function buildDemoGames(): Game[] {
  const rng = makeRng(42);
  const games: Game[] = [];
  const resultOpts = ["1-0", "0-1", "1/2-1/2"];

  for (let i = 0; i < 60; i++) {
    const d = new Date(2025, 0, 1 + Math.floor(rng() * 400));
    const op = OPENINGS_DATA[Math.floor(rng() * OPENINGS_DATA.length)];
    const res = resultOpts[Math.floor(rng() * 3 * (rng() > 0.3 ? 1 : 0.5))] || "1/2-1/2";
    const total = 25 + Math.floor(rng() * 40);
    const vishW = rng() > 0.5;

    // Generate unique moves per game using chess.js
    const chess = new Chess();
    const gameSans: string[] = [];

    // Play opening moves first
    for (let oi = 0; oi < op.moves.length; oi++) {
      try {
        chess.move(op.moves[oi]);
        gameSans.push(op.moves[oi]);
      } catch {
        break;
      }
    }

    // Play random legal moves until we reach total or game is over
    while (gameSans.length < total && !chess.isGameOver()) {
      const moves = chess.moves();
      if (moves.length === 0) break;
      const move = moves[Math.floor(rng() * moves.length)];
      chess.move(move);
      gameSans.push(move);
    }

    const gameFens = generateFens(gameSans);

    const { evals, mc } = generateClassifications(rng, gameSans.length);

    const wAcc = 55 + Math.floor(rng() * 40);
    const bAcc = 55 + Math.floor(rng() * 40);

    const { engineLines, bestMoves } = generateEngineLines(rng, evals, gameSans.length);

    const tw: number[] = [];
    const tb: number[] = [];
    for (let ti = 0; ti < gameSans.length; ti++) {
      tw.push(3 + Math.floor(rng() * 90));
      tb.push(3 + Math.floor(rng() * 90));
    }

    games.push({
      id: "demo-" + (i + 1),
      date: d,
      dateStr: MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear(),
      white: vishW ? "Vish" : "Nithin",
      black: vishW ? "Nithin" : "Vish",
      result: res,
      opening: op.name,
      eco: op.eco,
      openingMoves: op.moves,
      totalMoves: gameSans.length,
      evals: evals,
      moveClassifications: mc,
      whiteAccuracy: wAcc,
      blackAccuracy: bAcc,
      vishAccuracy: vishW ? wAcc : bAcc,
      nithinAccuracy: vishW ? bAcc : wAcc,
      fens: gameFens,
      sans: gameSans,
      timesWhite: tw,
      timesBlack: tb,
      engineLines: engineLines,
      bestMoves: bestMoves,
      timeControl: TC_LIST[Math.floor(rng() * TC_LIST.length)],
      tags: [TAG_LIST[Math.floor(rng() * TAG_LIST.length)]],
    });
  }
  games.sort((a, b) => {
    return b.date.getTime() - a.date.getTime();
  });
  return games;
}
