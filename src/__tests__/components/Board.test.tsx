import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import ThemeProvider from "@/components/providers/ThemeProvider";
import Board from "@/components/ui/Board";

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe("Board", () => {
  it("renders 64 squares", () => {
    const { container } = renderWithTheme(<Board />);
    // Each square is a div inside the board div; the board also has an SVG overlay
    const boardEl = container.querySelector('[role="img"]');
    // Squares are direct child divs (not the SVG)
    const squareDivs = boardEl!.querySelectorAll(":scope > div");
    expect(squareDivs).toHaveLength(64);
  });

  it("renders pieces in starting position", () => {
    renderWithTheme(<Board />);
    const boardEl = screen.getByRole("img");
    // Should contain piece characters for starting position
    const text = boardEl.textContent || "";
    // White King (U+2654) and Black King (U+265A) should be present
    expect(text).toContain("\u2654"); // White King
    expect(text).toContain("\u265A"); // Black King
  });

  it("has an accessible label describing the position", () => {
    renderWithTheme(<Board />);
    const boardEl = screen.getByRole("img");
    const label = boardEl.getAttribute("aria-label") || "";
    expect(label).toContain("Chess board position:");
    expect(label).toContain("White King");
    expect(label).toContain("Black King");
  });

  it("renders empty board correctly", () => {
    renderWithTheme(<Board fen="8/8/8/8/8/8/8/8 w - - 0 1" />);
    const boardEl = screen.getByRole("img");
    const label = boardEl.getAttribute("aria-label") || "";
    expect(label).toContain("Empty board");
  });

  it("renders with custom size", () => {
    const { container } = renderWithTheme(<Board size={400} />);
    const boardEl = container.querySelector('[role="img"]') as HTMLElement;
    expect(boardEl.style.width).toBe("400px");
    expect(boardEl.style.height).toBe("400px");
  });
});
