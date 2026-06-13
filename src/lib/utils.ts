import { Game, CriticalMoment, Streaks, Achievement } from "@/types";
import { PLAYER_1, PLAYER_2 } from "@/config/players";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatGameDate(d: Date): string {
  return MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
}

export function getPlayerAccuracy(g: Game, player: string): number {
  return g.white === player ? g.whiteAccuracy : g.blackAccuracy;
}

export function winProb(ev: number): number {
  return 1 / (1 + Math.pow(10, -ev / 4));
}

export function barPct(ev: number): number {
  return Math.max(3, Math.min(97, winProb(ev) * 100));
}

export function getCritical(evals: number[]): CriticalMoment[] {
  const arr: CriticalMoment[] = [];
  for (let i = 1; i < evals.length; i++) {
    arr.push({ idx: i, swing: Math.abs(evals[i] - evals[i - 1]), eval: evals[i], prev: evals[i - 1] });
  }
  arr.sort((a, b) => {
    return b.swing - a.swing;
  });
  return arr.slice(0, 3);
}

export function isVishWin(g: Game): boolean {
  return (g.white === PLAYER_1 && g.result === "1-0") || (g.black === PLAYER_1 && g.result === "0-1");
}

export function isNithinWin(g: Game): boolean {
  return (g.white === PLAYER_2 && g.result === "1-0") || (g.black === PLAYER_2 && g.result === "0-1");
}

export function getStreaks(games: Game[]): Streaks {
  let vC = 0,
    vM = 0,
    nC = 0,
    nM = 0;
  const rev = games.slice().reverse();
  for (let i = 0; i < rev.length; i++) {
    const g = rev[i];
    const vWon = isVishWin(g);
    const nWon = isNithinWin(g);
    if (vWon) {
      vC++;
      nC = 0;
    } else if (nWon) {
      nC++;
      vC = 0;
    } else {
      vC = 0;
      nC = 0;
    }
    vM = Math.max(vM, vC);
    nM = Math.max(nM, nC);
  }
  return { vMax: vM, nMax: nM, vCur: vC, nCur: nC };
}

export function makePGN(g: Game): string {
  let pgn = '[Event "' + PLAYER_1 + ' vs ' + PLAYER_2 + '"]\n';
  pgn += '[White "' + g.white + '"]\n[Black "' + g.black + '"]\n';
  pgn += '[Result "' + g.result + '"]\n[ECO "' + g.eco + '"]\n\n';
  for (let i = 0; i < g.sans.length; i++) {
    if (i % 2 === 0) pgn += Math.floor(i / 2) + 1 + ". ";
    pgn += g.sans[i] + " ";
  }
  return pgn + g.result;
}

export function computeAchievements(games: Game[]): Achievement[] {
  if (games.length === 0) return [];
  const achs: Achievement[] = [];
  const hasBrill = games.some((g) => {
    return g.moveClassifications.indexOf("brilliant") >= 0;
  });
  if (hasBrill) achs.push({ icon: "\uD83D\uDC8E", name: "First Brilliant", desc: "Played a brilliant move" });
  const s = getStreaks(games);
  if (s.vMax >= 5) achs.push({ icon: "\uD83D\uDD25", name: "On Fire (" + PLAYER_1 + ")", desc: s.vMax + "-game win streak" });
  if (s.nMax >= 5) achs.push({ icon: "\uD83D\uDD25", name: "On Fire (" + PLAYER_2 + ")", desc: s.nMax + "-game win streak" });
  let longest = 0,
    shortest = 999;
  games.forEach((g) => {
    longest = Math.max(longest, g.totalMoves);
    shortest = Math.min(shortest, g.totalMoves);
  });
  achs.push({ icon: "\uD83C\uDFD4\uFE0F", name: "Marathon", desc: "Longest: " + longest + " moves" });
  achs.push({ icon: "\u26A1", name: "Speed Demon", desc: "Shortest: " + shortest + " moves" });
  achs.push({ icon: "\u265F\uFE0F", name: games.length + " Games", desc: "Total played" });
  return achs;
}
