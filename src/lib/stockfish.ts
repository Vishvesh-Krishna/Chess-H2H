/**
 * Stockfish WASM analysis service.
 * Manages a Web Worker running Stockfish for position evaluation.
 */

export interface PositionAnalysis {
  eval: number; // centipawns / 100 (pawn units), positive = white advantage
  mate: number | null; // mate in N, null if no mate
  bestMove: string;
  pvLines: { moves: string; eval: number }[];
}

export interface GameAnalysisResult {
  evals: number[];
  moveClassifications: import("@/types").ClassificationType[];
  engineLines: import("@/types").EngineLine[][];
  bestMoves: string[];
  whiteAccuracy: number;
  blackAccuracy: number;
}

let workerInstance: Worker | null = null;

function getWorker(): Worker {
  if (!workerInstance) {
    // Load stockfish from public/ directory to avoid bundler issues
    workerInstance = new Worker("/stockfish.wasm.js");
  }
  return workerInstance;
}

function sendCommand(worker: Worker, cmd: string): void {
  worker.postMessage(cmd);
}

function waitForLine(worker: Worker, predicate: (line: string) => boolean): Promise<string> {
  return new Promise((resolve) => {
    function handler(e: MessageEvent) {
      const line = String(e.data);
      if (predicate(line)) {
        worker.removeEventListener("message", handler);
        resolve(line);
      }
    }
    worker.addEventListener("message", handler);
  });
}

interface UciAnalysis {
  eval: number;
  mate: number | null;
  bestMove: string;
  pvLines: { moves: string; eval: number }[];
}

async function analyzePosition(worker: Worker, fen: string, depth: number, multipv: number): Promise<UciAnalysis> {
  const lines: string[] = [];

  const readyPromise = new Promise<void>((resolve) => {
    function handler(e: MessageEvent) {
      const line = String(e.data);
      lines.push(line);
      if (line.startsWith("bestmove")) {
        worker.removeEventListener("message", handler);
        resolve();
      }
    }
    worker.addEventListener("message", handler);
  });

  sendCommand(worker, "setoption name MultiPV value " + multipv);
  sendCommand(worker, "position fen " + fen);
  sendCommand(worker, "go depth " + depth);

  await readyPromise;

  // Parse UCI output
  const pvLines: { moves: string; eval: number; depth: number; multipv: number }[] = [];
  let bestMove = "";

  for (const line of lines) {
    if (line.startsWith("bestmove")) {
      const parts = line.split(" ");
      bestMove = parts[1] || "";
    } else if (line.startsWith("info") && line.includes(" pv ")) {
      const depthMatch = line.match(/\bdepth (\d+)/);
      const multipvMatch = line.match(/\bmultipv (\d+)/);
      const pvMatch = line.match(/ pv (.+)/);
      const cpMatch = line.match(/\bcp (-?\d+)/);
      const mateMatch = line.match(/\bmate (-?\d+)/);

      const d = depthMatch ? parseInt(depthMatch[1]) : 0;
      const mpv = multipvMatch ? parseInt(multipvMatch[1]) : 1;
      let ev = 0;
      if (cpMatch) ev = parseInt(cpMatch[1]) / 100;
      else if (mateMatch) ev = parseInt(mateMatch[1]) > 0 ? 99 : -99;

      const pv = pvMatch ? pvMatch[1].trim() : "";

      pvLines.push({ moves: pv, eval: ev, depth: d, multipv: mpv });
    }
  }

  // Keep only the highest-depth lines per multipv
  const bestByPv: Record<number, { moves: string; eval: number; depth: number }> = {};
  for (const pv of pvLines) {
    if (!bestByPv[pv.multipv] || pv.depth > bestByPv[pv.multipv].depth) {
      bestByPv[pv.multipv] = { moves: pv.moves, eval: pv.eval, depth: pv.depth };
    }
  }

  const finalLines = Object.keys(bestByPv)
    .sort((a, b) => parseInt(a) - parseInt(b))
    .map((k) => ({ moves: bestByPv[parseInt(k)].moves, eval: bestByPv[parseInt(k)].eval }));

  const mainEval = finalLines[0]?.eval ?? 0;
  const mainMate = lines.some((l) => l.includes(" mate "))
    ? (() => {
        const m = lines[lines.length - 2]?.match(/\bmate (-?\d+)/);
        return m ? parseInt(m[1]) : null;
      })()
    : null;

  return {
    eval: mainEval,
    mate: mainMate,
    bestMove,
    pvLines: finalLines,
  };
}

function classifyMove(
  evalBefore: number,
  evalAfter: number,
  isWhiteMove: boolean,
): import("@/types").ClassificationType {
  // Eval loss from the moving side's perspective
  const lossBefore = isWhiteMove ? evalBefore : -evalBefore;
  const lossAfter = isWhiteMove ? evalAfter : -evalAfter;
  const loss = lossBefore - lossAfter;

  if (loss < 0.01) return "best";
  if (loss < 0.05) return "excellent";
  if (loss < 0.10) return "good";
  if (loss < 0.50) return "inaccuracy";
  if (loss < 1.00) return "mistake";
  return "blunder";
}

function computeAccuracy(losses: number[]): number {
  if (losses.length === 0) return 100;
  const avgLoss = losses.reduce((s, l) => s + l, 0) / losses.length;
  // Convert avg centipawn loss to accuracy percentage (similar to chess.com formula)
  return Math.max(0, Math.min(100, Math.round(103.1668 * Math.exp(-0.04354 * (avgLoss * 100)) - 3.1669)));
}

export async function analyzeGame(
  fens: string[],
  sans: string[],
  onProgress?: (moveIdx: number, total: number) => void,
): Promise<GameAnalysisResult> {
  const worker = getWorker();

  // Wait for engine to be ready
  sendCommand(worker, "uci");
  await waitForLine(worker, (l) => l === "uciok");
  sendCommand(worker, "isready");
  await waitForLine(worker, (l) => l === "readyok");

  const evals: number[] = [];
  const moveClassifications: import("@/types").ClassificationType[] = [];
  const engineLines: import("@/types").EngineLine[][] = [];
  const bestMoves: string[] = [];
  const whiteLosses: number[] = [];
  const blackLosses: number[] = [];

  // Analyze starting position
  const startAnalysis = await analyzePosition(worker, fens[0], 18, 3);
  let prevEval = startAnalysis.eval;

  for (let i = 0; i < sans.length; i++) {
    // Analyze position after the move
    const fen = fens[i + 1];
    if (!fen) break;

    const analysis = await analyzePosition(worker, fen, 18, 3);

    evals.push(analysis.eval);
    engineLines.push(
      analysis.pvLines.map((pv) => ({
        moves: pv.moves.split(" ").slice(0, 4).join(" "),
        eval: parseFloat(pv.eval.toFixed(2)),
      })),
    );
    bestMoves.push(analysis.bestMove);

    const isWhiteMove = i % 2 === 0;
    const cls = classifyMove(prevEval, analysis.eval, isWhiteMove);
    moveClassifications.push(cls);

    // Track loss for accuracy
    const lossBefore = isWhiteMove ? prevEval : -prevEval;
    const lossAfter = isWhiteMove ? analysis.eval : -analysis.eval;
    const loss = Math.max(0, lossBefore - lossAfter);
    if (isWhiteMove) whiteLosses.push(loss);
    else blackLosses.push(loss);

    prevEval = analysis.eval;

    if (onProgress) onProgress(i + 1, sans.length);
  }

  return {
    evals,
    moveClassifications,
    engineLines,
    bestMoves,
    whiteAccuracy: computeAccuracy(whiteLosses),
    blackAccuracy: computeAccuracy(blackLosses),
  };
}

export function terminateWorker(): void {
  if (workerInstance) {
    workerInstance.terminate();
    workerInstance = null;
  }
}
