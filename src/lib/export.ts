import { Game } from "@/types";
import { makePGN } from "@/lib/utils";

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadPGN(game: Game): void {
  const pgn = makePGN(game);
  const blob = new Blob([pgn], { type: "application/x-chess-pgn" });
  const name = game.white + "_vs_" + game.black + "_" + game.dateStr.replace(/[, ]+/g, "_") + ".pgn";
  downloadBlob(blob, name);
}

export function downloadAllPGN(games: Game[]): void {
  const all = games
    .map((g) => {
      return makePGN(g);
    })
    .join("\n\n");
  const blob = new Blob([all], { type: "application/x-chess-pgn" });
  downloadBlob(blob, "all_games.pgn");
}

export function copyShareUrl(gameId: string): void {
  const url = window.location.origin + "/analysis?gameId=" + gameId;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url);
  }
}
