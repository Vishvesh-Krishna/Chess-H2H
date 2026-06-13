export interface Theme {
  bg: string;
  bgCard: string;
  bgDark: string;
  bgHover: string;
  border: string;
  borderLight: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  sqLight: string;
  sqDark: string;
  green: string;
  accent: string;
  vishColor: string;
  nithinColor: string;
  bgDarkest: string;
  evalWhite: string;
  evalBlack: string;
}

export type ClassificationType =
  | "brilliant"
  | "great"
  | "best"
  | "excellent"
  | "good"
  | "book"
  | "inaccuracy"
  | "mistake"
  | "blunder"
  | "miss";

export interface ClassConfig {
  color: string;
  icon: string;
  label: string;
  bg: string;
}

export interface Opening {
  name: string;
  eco: string;
  moves: string[];
}

export interface EngineLine {
  moves: string;
  eval: number;
}

export interface Game {
  id: string;
  date: Date;
  dateStr: string;
  white: string;
  black: string;
  result: string;
  opening: string;
  eco: string;
  openingMoves: string[];
  totalMoves: number;
  evals: number[];
  moveClassifications: ClassificationType[];
  whiteAccuracy: number;
  blackAccuracy: number;
  vishAccuracy: number;
  nithinAccuracy: number;
  fens: string[];
  sans: string[];
  timesWhite: number[];
  timesBlack: number[];
  engineLines: EngineLine[][];
  bestMoves: string[];
  timeControl: string;
  tags: string[];
  analysisSource?: "synthetic" | "stockfish";
}

export interface CriticalMoment {
  idx: number;
  swing: number;
  eval: number;
  prev: number;
}

export interface Streaks {
  vMax: number;
  nMax: number;
  vCur: number;
  nCur: number;
}

export interface Achievement {
  icon: string;
  name: string;
  desc: string;
}

export interface Arrow {
  from: string;
  to: string;
  color: "green" | "red";
}

export interface Puzzle {
  game: Game;
  moveIdx: number;
  bestMove: string;
  playedSan: string;
  cls: ClassificationType;
  player: string;
}
