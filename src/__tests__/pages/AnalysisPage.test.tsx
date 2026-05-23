import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme, makeGame } from "../helpers";
import AnalysisPage from "@/components/pages/AnalysisPage";

// Mock sounds to avoid actual audio in tests
vi.mock("@/lib/sounds", () => ({
  playSound: vi.fn(),
}));

describe("AnalysisPage", () => {
  const game = makeGame();
  const onBack = vi.fn();

  it("renders without crashing", () => {
    renderWithTheme(<AnalysisPage game={game} onBack={onBack} />);
    expect(screen.getByText(/Game Analysis/)).toBeInTheDocument();
  });

  it("shows game result", () => {
    renderWithTheme(<AnalysisPage game={game} onBack={onBack} />);
    expect(screen.getByText("1-0")).toBeInTheDocument();
  });

  it("has back button", () => {
    renderWithTheme(<AnalysisPage game={game} onBack={onBack} />);
    const backBtn = screen.getByLabelText("Back to games list");
    expect(backBtn).toBeInTheDocument();
  });

  it("shows opening name", () => {
    renderWithTheme(<AnalysisPage game={game} onBack={onBack} />);
    expect(screen.getByText(/Sicilian Defense/)).toBeInTheDocument();
  });
});
