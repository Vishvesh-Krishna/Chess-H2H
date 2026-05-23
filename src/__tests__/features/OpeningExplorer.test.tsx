import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme, makeGame } from "../helpers";
import OpeningExplorer from "@/components/features/OpeningExplorer";

describe("OpeningExplorer", () => {
  const games = [
    makeGame({ id: "g1", openingMoves: ["e4", "c5"] }),
    makeGame({ id: "g2", openingMoves: ["e4", "c5"] }),
    makeGame({ id: "g3", openingMoves: ["d4", "d5"] }),
  ];

  it("renders section with title", () => {
    renderWithTheme(<OpeningExplorer games={games} />);
    expect(screen.getByText("Opening Explorer")).toBeInTheDocument();
  });

  it("shows Start breadcrumb", () => {
    renderWithTheme(<OpeningExplorer games={games} />);
    expect(screen.getByText("Start")).toBeInTheDocument();
  });

  it("shows total game count", () => {
    renderWithTheme(<OpeningExplorer games={games} />);
    // The game count is inside a bold element next to "Games:"
    const gamesLabel = screen.getByText(/Games:/);
    expect(gamesLabel.querySelector("b")?.textContent).toBe("3");
  });

  it("shows available moves", () => {
    renderWithTheme(<OpeningExplorer games={games} />);
    // e4 appears in 2 games, d4 in 1
    expect(screen.getByText(/e4/)).toBeInTheDocument();
    expect(screen.getByText(/d4/)).toBeInTheDocument();
  });

  it("navigates to a move when clicked", async () => {
    const user = userEvent.setup();
    renderWithTheme(<OpeningExplorer games={games} />);

    // Click on the e4 move row
    const e4Button = screen.getByLabelText(/e4, 2 games/);
    await user.click(e4Button);

    // Game count should be 2 (only e4 games)
    const gamesLabel = screen.getByText(/Games:/);
    expect(gamesLabel.querySelector("b")?.textContent).toBe("2");
  });

  it("resets when Start is clicked", async () => {
    const user = userEvent.setup();
    renderWithTheme(<OpeningExplorer games={games} />);

    const e4Button = screen.getByLabelText(/e4, 2 games/);
    await user.click(e4Button);

    await user.click(screen.getByText("Start"));
    const gamesLabel = screen.getByText(/Games:/);
    expect(gamesLabel.querySelector("b")?.textContent).toBe("3");
  });
});
