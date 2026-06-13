"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import dynamic from "next/dynamic";
import { useDemo } from "@/components/providers/DemoProvider";
import { Game } from "@/types";

const AnalysisPage = dynamic(() => import("@/components/pages/AnalysisPage"));
const GamesPage = dynamic(() => import("@/components/pages/GamesPage"));

function AnalysisContent() {
  const { games, addGame, updateGame, removeGame } = useDemo();
  const searchParams = useSearchParams();
  const router = useRouter();
  const gameId = searchParams.get("gameId");

  const game = gameId
    ? games.find((g) => {
        return g.id === gameId;
      })
    : null;

  if (!game) {
    function handleSelectGame(g: Game) {
      router.push("/analysis?gameId=" + g.id);
    }
    return <GamesPage games={games} onSelectGame={handleSelectGame} addGame={addGame} updateGame={updateGame} removeGame={removeGame} />;
  }

  function handleBack() {
    router.push("/games");
  }

  return <AnalysisPage game={game} onBack={handleBack} />;
}

export default function Analysis() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center", color: "#8b8480" }}>Loading analysis...</div>}>
      <AnalysisContent />
    </Suspense>
  );
}
