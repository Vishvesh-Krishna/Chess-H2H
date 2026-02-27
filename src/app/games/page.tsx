"use client";

import { useRouter } from "next/navigation";
import { useDemo } from "@/components/providers/DemoProvider";
import { Game } from "@/types";
import GamesPage from "@/components/pages/GamesPage";

export default function Games() {
  const { games, addGame, removeGame } = useDemo();
  const router = useRouter();

  function handleSelectGame(g: Game) {
    router.push("/analysis?gameId=" + g.id);
  }

  return <GamesPage games={games} onSelectGame={handleSelectGame} addGame={addGame} removeGame={removeGame} />;
}
