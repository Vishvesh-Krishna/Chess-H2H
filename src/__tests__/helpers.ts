import { render } from "@testing-library/react";
import { createElement } from "react";
import ThemeProvider from "@/components/providers/ThemeProvider";
import { Game, ClassificationType } from "@/types";

export function renderWithTheme(ui: React.ReactElement) {
  return render(createElement(ThemeProvider, null, ui));
}

export function makeGame(overrides?: Partial<Game>): Game {
  return {
    id: "test-1",
    date: new Date(2025, 5, 15),
    dateStr: "Jun 15, 2025",
    white: "Vish",
    black: "Nithin",
    result: "1-0",
    opening: "Sicilian Defense",
    eco: "B20",
    openingMoves: ["e4", "c5"],
    totalMoves: 30,
    evals: [0.2, 0.3, -0.1, 0.5, 1.2, 0.8, -0.5, 2.1, 1.5, 0.3],
    moveClassifications: [
      "best",
      "good",
      "inaccuracy",
      "excellent",
      "best",
      "good",
      "blunder",
      "best",
      "good",
      "mistake",
    ] as ClassificationType[],
    whiteAccuracy: 82,
    blackAccuracy: 75,
    vishAccuracy: 82,
    nithinAccuracy: 75,
    fens: [
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
      "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2",
    ],
    sans: ["e4", "c5", "Nf3", "Nc6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "d5"],
    timesWhite: [5, 8, 12, 6, 15, 10, 8, 20, 5, 7],
    timesBlack: [3, 10, 7, 14, 9, 11, 6, 18, 4, 12],
    engineLines: [
      [
        { moves: "Nf3 Nc6", eval: 0.3 },
        { moves: "d4 d5", eval: 0.1 },
      ],
    ],
    bestMoves: ["Nf3", "d5", "Nc6", "Bc4", "d4", "e5", "Nf3", "Bc4", "d5", "Nc3"],
    timeControl: "Blitz 5+2d",
    tags: ["casual"],
    ...overrides,
  };
}
