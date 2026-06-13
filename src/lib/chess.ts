import { Chess } from "chess.js";

export function generateFens(sans: string[]): string[] {
  const chess = new Chess();
  const fens: string[] = [chess.fen()];
  for (let i = 0; i < sans.length; i++) {
    try {
      chess.move(sans[i]);
      fens.push(chess.fen());
    } catch {
      console.warn("[chess] Invalid move at index " + i + ": " + sans[i]);
      break;
    }
  }
  return fens;
}

export const PIECE_CHARS: Record<string, string> = {
  K: "\u2654",
  Q: "\u2655",
  R: "\u2656",
  B: "\u2657",
  N: "\u2658",
  P: "\u2659",
  k: "\u265A",
  q: "\u265B",
  r: "\u265C",
  b: "\u265D",
  n: "\u265E",
  p: "\u265F",
};

export const FILES_STR = "abcdefgh";

export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export function fenToBoard(fen: string): (string | null)[][] {
  const rows = fen.split(" ")[0].split("/");
  const board: (string | null)[][] = [];
  for (let r = 0; r < 8; r++) {
    board[r] = [];
    let c = 0;
    for (let ci = 0; ci < rows[r].length; ci++) {
      const ch = rows[r][ci];
      if (ch >= "1" && ch <= "8") {
        for (let j = 0; j < parseInt(ch); j++) board[r][c++] = null;
      } else {
        board[r][c++] = ch;
      }
    }
  }
  return board;
}
