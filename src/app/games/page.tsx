"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback } from "react";
import { useDemo } from "@/components/providers/DemoProvider";
import { Game } from "@/types";
import GamesPage from "@/components/pages/GamesPage";

function GamesContent() {
  const { games, addGame, updateGame, removeGame } = useDemo();
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialFilter = searchParams.get("result") || "all";
  const initialTcFilter = searchParams.get("tc") || "all";
  const initialSearch = searchParams.get("q") || "";

  function handleSelectGame(g: Game) {
    router.push("/analysis?gameId=" + g.id);
  }

  const handleFilterChange = useCallback(
    (filter: string, tcFilter: string, search: string) => {
      const params = new URLSearchParams();
      if (filter !== "all") params.set("result", filter);
      if (tcFilter !== "all") params.set("tc", tcFilter);
      if (search) params.set("q", search);
      const qs = params.toString();
      router.replace("/games" + (qs ? "?" + qs : ""), { scroll: false });
    },
    [router],
  );

  return (
    <GamesPage
      games={games}
      onSelectGame={handleSelectGame}
      addGame={addGame}
      updateGame={updateGame}
      removeGame={removeGame}
      initialFilter={initialFilter}
      initialTcFilter={initialTcFilter}
      initialSearch={initialSearch}
      onFilterChange={handleFilterChange}
    />
  );
}

export default function Games() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center", color: "#8b8480" }}>Loading games...</div>}>
      <GamesContent />
    </Suspense>
  );
}
