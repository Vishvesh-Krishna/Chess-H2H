import { describe, it, expect } from "vitest";
import { winProb, barPct, getCritical, isVishWin, isNithinWin, getStreaks, makePGN } from "@/lib/utils";
import { Game } from "@/types";

function makeGame(overrides: Partial<Game>): Game {
  return {
    id: "test-1",
    date: new Date("2025-06-01"),
    dateStr: "Jun 1, 2025",
    white: "Vish",
    black: "Nithin",
    result: "1-0",
    opening: "Sicilian Defense",
    eco: "B20",
    openingMoves: ["e4", "c5"],
    totalMoves: 3,
    evals: [0.2, 0.5, -0.1],
    moveClassifications: ["best", "good", "inaccuracy"],
    whiteAccuracy: 85,
    blackAccuracy: 72,
    vishAccuracy: 85,
    nithinAccuracy: 72,
    fens: ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"],
    sans: ["e4", "c5", "Nf3"],
    timesWhite: [10, 15, 8],
    timesBlack: [12, 20, 5],
    engineLines: [],
    bestMoves: [],
    timeControl: "Blitz 5+0",
    tags: [],
    ...overrides,
  };
}

describe("winProb", () => {
  it("returns ~0.5 for eval 0", () => {
    expect(winProb(0)).toBeCloseTo(0.5, 2);
  });

  it("returns > 0.5 for positive eval", () => {
    expect(winProb(2)).toBeGreaterThan(0.5);
  });

  it("returns < 0.5 for negative eval", () => {
    expect(winProb(-2)).toBeLessThan(0.5);
  });

  it("approaches 1 for very large eval", () => {
    expect(winProb(10)).toBeGreaterThan(0.99);
  });
});

describe("barPct", () => {
  it("returns ~50 for eval 0", () => {
    expect(barPct(0)).toBeCloseTo(50, 0);
  });

  it("clamps to at least 3", () => {
    expect(barPct(-100)).toBe(3);
  });

  it("clamps to at most 97", () => {
    expect(barPct(100)).toBe(97);
  });

  it("returns > 50 for positive eval", () => {
    expect(barPct(1)).toBeGreaterThan(50);
  });
});

describe("getCritical", () => {
  it("returns top 3 critical moments sorted by swing", () => {
    const evals = [0, 0.5, -2.0, -1.5, 3.0];
    const result = getCritical(evals);
    expect(result).toHaveLength(3);
    expect(result[0].swing).toBeGreaterThanOrEqual(result[1].swing);
    expect(result[1].swing).toBeGreaterThanOrEqual(result[2].swing);
  });

  it("returns fewer than 3 if not enough evals", () => {
    const result = getCritical([0, 1]);
    expect(result).toHaveLength(1);
  });

  it("returns empty for single eval", () => {
    expect(getCritical([0])).toHaveLength(0);
  });
});

describe("isVishWin", () => {
  it("returns true when Vish is white and result is 1-0", () => {
    expect(isVishWin(makeGame({ white: "Vish", result: "1-0" }))).toBe(true);
  });

  it("returns true when Vish is black and result is 0-1", () => {
    expect(isVishWin(makeGame({ white: "Nithin", black: "Vish", result: "0-1" }))).toBe(true);
  });

  it("returns false on draw", () => {
    expect(isVishWin(makeGame({ result: "1/2-1/2" }))).toBe(false);
  });

  it("returns false when Vish loses", () => {
    expect(isVishWin(makeGame({ white: "Vish", result: "0-1" }))).toBe(false);
  });
});

describe("isNithinWin", () => {
  it("returns true when Nithin is white and result is 1-0", () => {
    expect(isNithinWin(makeGame({ white: "Nithin", black: "Vish", result: "1-0" }))).toBe(true);
  });

  it("returns true when Nithin is black and result is 0-1", () => {
    expect(isNithinWin(makeGame({ white: "Vish", black: "Nithin", result: "0-1" }))).toBe(true);
  });

  it("returns false on draw", () => {
    expect(isNithinWin(makeGame({ white: "Nithin", black: "Vish", result: "1/2-1/2" }))).toBe(false);
  });
});

describe("getStreaks", () => {
  it("calculates consecutive win streaks", () => {
    const games = [
      makeGame({ white: "Vish", result: "1-0" }),
      makeGame({ white: "Vish", result: "1-0" }),
      makeGame({ white: "Nithin", black: "Vish", result: "1-0" }),
    ];
    const streaks = getStreaks(games);
    expect(streaks.vCur).toBe(2);
    expect(streaks.vMax).toBe(2);
    expect(streaks.nCur).toBe(0);
    expect(streaks.nMax).toBe(1);
  });

  it("returns zeros for empty games", () => {
    const streaks = getStreaks([]);
    expect(streaks.vMax).toBe(0);
    expect(streaks.nMax).toBe(0);
    expect(streaks.vCur).toBe(0);
    expect(streaks.nCur).toBe(0);
  });
});

describe("makePGN", () => {
  it("generates valid PGN with headers and moves", () => {
    const game = makeGame({});
    const pgn = makePGN(game);
    expect(pgn).toContain('[White "Vish"]');
    expect(pgn).toContain('[Black "Nithin"]');
    expect(pgn).toContain('[Result "1-0"]');
    expect(pgn).toContain("1. e4 c5 2. Nf3");
    expect(pgn).toContain("1-0");
  });

  it("includes ECO code", () => {
    const game = makeGame({ eco: "B20" });
    const pgn = makePGN(game);
    expect(pgn).toContain('[ECO "B20"]');
  });
});
