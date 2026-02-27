import { describe, it, expect } from "vitest";
import { generateFens, fenToBoard, START_FEN } from "@/lib/chess";

describe("generateFens", () => {
  it("returns starting FEN for empty move list", () => {
    const fens = generateFens([]);
    expect(fens).toHaveLength(1);
    expect(fens[0]).toBe(START_FEN);
  });

  it("generates correct number of FENs for valid moves", () => {
    const fens = generateFens(["e4", "e5", "Nf3"]);
    expect(fens).toHaveLength(4); // start + 3 moves
  });

  it("stops at invalid moves", () => {
    const fens = generateFens(["e4", "INVALID", "Nf3"]);
    expect(fens).toHaveLength(2); // start + e4, then stops
  });

  it("returns correct FEN after 1.e4", () => {
    const fens = generateFens(["e4"]);
    expect(fens[1]).toContain("4P3"); // e4 pawn
  });
});

describe("fenToBoard", () => {
  it("returns 8x8 board", () => {
    const board = fenToBoard(START_FEN);
    expect(board).toHaveLength(8);
    for (const row of board) {
      expect(row).toHaveLength(8);
    }
  });

  it("places pieces correctly in starting position", () => {
    const board = fenToBoard(START_FEN);
    // Black pieces on rank 8 (row 0)
    expect(board[0][0]).toBe("r");
    expect(board[0][4]).toBe("k");
    // White pieces on rank 1 (row 7)
    expect(board[7][0]).toBe("R");
    expect(board[7][4]).toBe("K");
    // Pawns
    expect(board[1][0]).toBe("p");
    expect(board[6][0]).toBe("P");
    // Empty squares
    expect(board[3][3]).toBeNull();
  });

  it("handles empty board", () => {
    const board = fenToBoard("8/8/8/8/8/8/8/8 w - - 0 1");
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        expect(board[r][c]).toBeNull();
      }
    }
  });
});
