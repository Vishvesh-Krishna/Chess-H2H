import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme, makeGame } from "../helpers";
import AnalyticsPage from "@/components/pages/AnalyticsPage";

describe("AnalyticsPage", () => {
  const games = [
    makeGame({ id: "g1" }),
    makeGame({ id: "g2", result: "0-1", white: "Nithin", black: "Vish" }),
  ];

  it("renders without crashing", () => {
    renderWithTheme(<AnalyticsPage games={games} />);
    expect(screen.getByText("Analytics")).toBeInTheDocument(); // sr-only h1
  });

  it("shows stat cards", () => {
    renderWithTheme(<AnalyticsPage games={games} />);
    expect(screen.getByText("Vish Elo")).toBeInTheDocument();
    expect(screen.getByText("Nithin Elo")).toBeInTheDocument();
  });

  it("shows opening matchups", () => {
    renderWithTheme(<AnalyticsPage games={games} />);
    expect(screen.getByText("Opening Matchups")).toBeInTheDocument();
  });

  it("shows overall move quality", () => {
    renderWithTheme(<AnalyticsPage games={games} />);
    expect(screen.getByText("Overall Move Quality")).toBeInTheDocument();
  });

  it("renders with empty games", () => {
    renderWithTheme(<AnalyticsPage games={[]} />);
    expect(screen.getByText("Analytics")).toBeInTheDocument(); // sr-only h1
  });
});
