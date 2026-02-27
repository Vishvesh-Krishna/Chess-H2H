"use client";

import { useRouter } from "next/navigation";
import { useDemo } from "@/components/providers/DemoProvider";
import { Game } from "@/types";
import DashboardPage from "@/components/pages/DashboardPage";

export default function Home() {
  const { games } = useDemo();
  const router = useRouter();

  function handleSelectGame(g: Game) {
    router.push("/analysis?gameId=" + g.id);
  }

  function handleNav(page: string) {
    router.push("/" + (page === "dashboard" ? "" : page));
  }

  return <DashboardPage games={games} onSelectGame={handleSelectGame} onNav={handleNav} />;
}
