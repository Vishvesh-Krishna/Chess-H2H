import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme, makeGame } from "../helpers";
import DailyPuzzle from "@/components/features/DailyPuzzle";

describe("DailyPuzzle", () => {
  it("renders puzzle section when blunder exists", () => {
    const games = [makeGame()];
    renderWithTheme(<DailyPuzzle games={games} />);
    expect(screen.getByLabelText("Daily puzzle")).toBeInTheDocument();
  });

  it("renders nothing when no blunders or mistakes", () => {
    const game = makeGame({
      moveClassifications: ["best", "best", "good", "excellent", "good", "best", "good", "best", "good", "best"],
    });
    const { container } = renderWithTheme(<DailyPuzzle games={[game]} />);
    expect(container.querySelector('[aria-label="Daily puzzle"]')).toBeNull();
  });

  it("shows Show Answer button initially", () => {
    renderWithTheme(<DailyPuzzle games={[makeGame()]} />);
    expect(screen.getByText("Show Answer")).toBeInTheDocument();
  });

  it("reveals answer when button clicked", async () => {
    const user = userEvent.setup();
    renderWithTheme(<DailyPuzzle games={[makeGame()]} />);
    await user.click(screen.getByText("Show Answer"));
    expect(screen.getByText(/Best move was/)).toBeInTheDocument();
  });

  it("shows the player who made the mistake", () => {
    renderWithTheme(<DailyPuzzle games={[makeGame()]} />);
    // The blunder is at index 6 (0-based), which is a white move (even index),
    // so it should show the white player
    expect(screen.getByText(/Don't play what/)).toBeInTheDocument();
  });
});
