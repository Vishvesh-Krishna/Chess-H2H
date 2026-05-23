import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme, makeGame } from "../helpers";
import GameCompare from "@/components/features/GameCompare";

describe("GameCompare", () => {
  const games = [
    makeGame({ id: "g1", white: "Vish", black: "Nithin", dateStr: "Jun 1, 2025" }),
    makeGame({ id: "g2", white: "Nithin", black: "Vish", dateStr: "Jun 5, 2025", result: "0-1" }),
  ];

  it("renders section with title", () => {
    renderWithTheme(<GameCompare games={games} />);
    expect(screen.getByText("Compare Games")).toBeInTheDocument();
  });

  it("shows select dropdowns", () => {
    renderWithTheme(<GameCompare games={games} />);
    expect(screen.getByLabelText("Game A")).toBeInTheDocument();
    expect(screen.getByLabelText("Game B")).toBeInTheDocument();
  });

  it("shows prompt when no games selected", () => {
    renderWithTheme(<GameCompare games={games} />);
    expect(screen.getByText(/Select two games/)).toBeInTheDocument();
  });

  it("shows comparison table when both games selected", async () => {
    const user = userEvent.setup();
    renderWithTheme(<GameCompare games={games} />);

    await user.selectOptions(screen.getByLabelText("Game A"), "g1");
    await user.selectOptions(screen.getByLabelText("Game B"), "g2");

    expect(screen.getByText("Result")).toBeInTheDocument();
    expect(screen.getByText("Moves")).toBeInTheDocument();
    expect(screen.getByText("Move Quality Comparison")).toBeInTheDocument();
  });
});
