import { describe, it, expect } from "vitest";
import { isValidGame } from "@/lib/storage";

describe("isValidGame", () => {
  it("accepts a valid game object with string id", () => {
    const game = {
      id: "test-1",
      white: "Vish",
      black: "Nithin",
      result: "1-0",
      sans: ["e4"],
      fens: ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"],
      evals: [0.2],
      totalMoves: 1,
    };
    expect(isValidGame(game)).toBe(true);
  });

  it("accepts a game with numeric id (legacy migration)", () => {
    const game = {
      id: 12345,
      white: "Vish",
      black: "Nithin",
      result: "1-0",
      sans: ["e4"],
      fens: ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"],
      evals: [0.2],
      totalMoves: 1,
    };
    expect(isValidGame(game)).toBe(true);
  });

  it("rejects null", () => {
    expect(isValidGame(null)).toBe(false);
  });

  it("rejects undefined", () => {
    expect(isValidGame(undefined)).toBe(false);
  });

  it("rejects non-object", () => {
    expect(isValidGame("not a game")).toBe(false);
    expect(isValidGame(42)).toBe(false);
  });

  it("rejects object with missing required fields", () => {
    expect(isValidGame({ id: "test" })).toBe(false);
    expect(isValidGame({ id: "test", white: "Vish" })).toBe(false);
  });

  it("rejects object with wrong field types", () => {
    const game = {
      id: "test-1",
      white: 123, // wrong type
      black: "Nithin",
      result: "1-0",
      sans: ["e4"],
      fens: ["start"],
      evals: [0.2],
      totalMoves: 1,
    };
    expect(isValidGame(game)).toBe(false);
  });
});
