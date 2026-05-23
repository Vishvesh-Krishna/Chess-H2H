import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme, makeGame } from "../helpers";
import GamesPage from "@/components/pages/GamesPage";

describe("GamesPage", () => {
  const games = [
    makeGame({ id: "g1", opening: "Sicilian Defense" }),
    makeGame({ id: "g2", opening: "Italian Game", result: "0-1" }),
  ];
  const onSelectGame = vi.fn();

  it("renders without crashing", () => {
    renderWithTheme(<GamesPage games={games} onSelectGame={onSelectGame} />);
    expect(screen.getByText("Games")).toBeInTheDocument();
  });

  it("shows filter buttons", () => {
    renderWithTheme(<GamesPage games={games} onSelectGame={onSelectGame} />);
    expect(screen.getByText("All")).toBeInTheDocument();
    expect(screen.getByText("Vish Wins")).toBeInTheDocument();
    expect(screen.getByText("Nithin Wins")).toBeInTheDocument();
    expect(screen.getByText("Draws")).toBeInTheDocument();
  });

  it("shows game count", () => {
    renderWithTheme(<GamesPage games={games} onSelectGame={onSelectGame} />);
    expect(screen.getByText("2 games")).toBeInTheDocument();
  });

  it("has import PGN button", () => {
    renderWithTheme(<GamesPage games={games} onSelectGame={onSelectGame} />);
    expect(screen.getByText("Import PGN")).toBeInTheDocument();
  });

  it("has export button", () => {
    renderWithTheme(<GamesPage games={games} onSelectGame={onSelectGame} />);
    expect(screen.getByText("Export All")).toBeInTheDocument();
  });
});
