import { describe, it, expect } from "vitest";
import { parsePGN, buildGameFromPGN } from "@/lib/pgn";

const SAMPLE_PGN = `[Event "Casual Game"]
[White "Vish"]
[Black "Nithin"]
[Result "1-0"]
[ECO "B20"]
[Date "2025.06.01"]

1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 1-0`;

describe("parsePGN", () => {
  it("extracts headers correctly", () => {
    const result = parsePGN(SAMPLE_PGN);
    expect(result).not.toBeNull();
    expect(result!.white).toBe("Vish");
    expect(result!.black).toBe("Nithin");
    expect(result!.result).toBe("1-0");
    expect(result!.eco).toBe("B20");
  });

  it("extracts moves correctly", () => {
    const result = parsePGN(SAMPLE_PGN);
    expect(result!.sans).toEqual(["e4", "c5", "Nf3", "Nc6", "d4", "cxd4"]);
    expect(result!.totalMoves).toBe(6);
  });

  it("returns null for empty input", () => {
    expect(parsePGN("")).toBeNull();
    expect(parsePGN("   ")).toBeNull();
  });

  it("returns null for headers only (no moves)", () => {
    expect(parsePGN('[White "Vish"]\n')).toBeNull();
  });

  it("matches opening from ECO code", () => {
    const result = parsePGN(SAMPLE_PGN);
    expect(result!.opening).toBe("Sicilian Defense");
  });

  it("strips comments and variations from moves", () => {
    const pgn = `1. e4 {good move} c5 (1...e5) 2. Nf3 1-0`;
    const result = parsePGN(pgn);
    expect(result!.sans).toEqual(["e4", "c5", "Nf3"]);
  });
});

describe("buildGameFromPGN", () => {
  it("creates a full Game object", () => {
    const game = buildGameFromPGN(SAMPLE_PGN);
    expect(game).not.toBeNull();
    expect(game!.white).toBe("Vish");
    expect(game!.black).toBe("Nithin");
    expect(game!.result).toBe("1-0");
    expect(game!.totalMoves).toBe(6);
    expect(game!.tags).toContain("imported");
  });

  it("generates a string UUID for id", () => {
    const game = buildGameFromPGN(SAMPLE_PGN);
    expect(typeof game!.id).toBe("string");
    expect(game!.id.length).toBeGreaterThan(0);
  });

  it("generates evals and classifications", () => {
    const game = buildGameFromPGN(SAMPLE_PGN);
    expect(game!.evals).toHaveLength(6);
    expect(game!.moveClassifications).toHaveLength(6);
  });

  it("generates FENs from moves", () => {
    const game = buildGameFromPGN(SAMPLE_PGN);
    expect(game!.fens.length).toBeGreaterThan(0);
  });

  it("returns null for empty input", () => {
    expect(buildGameFromPGN("")).toBeNull();
  });

  it("returns a game even for non-standard move text", () => {
    // buildGameFromPGN parses any token sequence as moves
    const game = buildGameFromPGN("not a pgn");
    expect(game).not.toBeNull();
    expect(game!.tags).toContain("imported");
  });

  it("parses PGN date format correctly", () => {
    const game = buildGameFromPGN(SAMPLE_PGN);
    expect(game!.date.getFullYear()).toBe(2025);
    expect(game!.date.getMonth()).toBe(5); // June = 5 (0-indexed)
    expect(game!.date.getDate()).toBe(1);
  });
});
