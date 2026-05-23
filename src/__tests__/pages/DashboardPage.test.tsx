import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme, makeGame } from "../helpers";
import DashboardPage from "@/components/pages/DashboardPage";

describe("DashboardPage", () => {
  const games = [
    makeGame({ id: "g1" }),
    makeGame({ id: "g2", result: "0-1", white: "Nithin", black: "Vish" }),
    makeGame({ id: "g3", result: "1/2-1/2" }),
  ];

  const onSelectGame = vi.fn();
  const onNav = vi.fn();

  it("renders without crashing", () => {
    renderWithTheme(<DashboardPage games={games} onSelectGame={onSelectGame} onNav={onNav} />);
    expect(screen.getByText("Vish vs Nithin Dashboard")).toBeInTheDocument();
  });

  it("shows win counts", () => {
    renderWithTheme(<DashboardPage games={games} onSelectGame={onSelectGame} onNav={onNav} />);
    expect(screen.getByText("VISH")).toBeInTheDocument();
    expect(screen.getByText("NITHIN")).toBeInTheDocument();
  });

  it("shows game count", () => {
    renderWithTheme(<DashboardPage games={games} onSelectGame={onSelectGame} onNav={onNav} />);
    expect(screen.getByText("3 games played")).toBeInTheDocument();
  });

  it("shows activity heatmap", () => {
    renderWithTheme(<DashboardPage games={games} onSelectGame={onSelectGame} onNav={onNav} />);
    expect(screen.getByLabelText(/Activity heatmap/)).toBeInTheDocument();
  });

  it("shows achievements section", () => {
    renderWithTheme(<DashboardPage games={games} onSelectGame={onSelectGame} onNav={onNav} />);
    expect(screen.getByLabelText("Achievements")).toBeInTheDocument();
  });

  it("renders with empty games", () => {
    renderWithTheme(<DashboardPage games={[]} onSelectGame={onSelectGame} onNav={onNav} />);
    expect(screen.getByText("0 games played")).toBeInTheDocument();
  });
});
