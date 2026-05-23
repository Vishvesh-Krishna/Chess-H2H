import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme } from "../helpers";
import Heatmap from "@/components/ui/Heatmap";

function makeGrid(value: number): number[][] {
  const grid: number[][] = [];
  for (let r = 0; r < 8; r++) {
    grid[r] = [];
    for (let c = 0; c < 8; c++) {
      grid[r][c] = value;
    }
  }
  return grid;
}

describe("Heatmap", () => {
  it("renders SVG with role img", () => {
    renderWithTheme(<Heatmap data={makeGrid(1)} />);
    expect(screen.getByRole("img")).toBeInTheDocument();
  });

  it("renders 64 rects for 8x8 grid", () => {
    const { container } = renderWithTheme(<Heatmap data={makeGrid(1)} />);
    const rects = container.querySelectorAll("rect");
    expect(rects).toHaveLength(64);
  });

  it("handles zero grid", () => {
    const { container } = renderWithTheme(<Heatmap data={makeGrid(0)} />);
    const rects = container.querySelectorAll("rect");
    expect(rects).toHaveLength(64);
  });

  it("shows label when provided", () => {
    renderWithTheme(<Heatmap data={makeGrid(1)} label="Knight positions" />);
    // The label text appears both as a visible div and in the SVG aria-label
    const img = screen.getByRole("img");
    expect(img.getAttribute("aria-label")).toContain("Knight positions");
  });

  it("includes max value in aria-label", () => {
    const grid = makeGrid(0);
    grid[3][4] = 10;
    renderWithTheme(<Heatmap data={grid} label="Test" />);
    const img = screen.getByRole("img");
    expect(img.getAttribute("aria-label")).toContain("10 occurrences");
  });

  it("renders with custom size", () => {
    renderWithTheme(<Heatmap data={makeGrid(1)} size={200} />);
    const svg = screen.getByRole("img");
    expect(svg.getAttribute("viewBox")).toBe("0 0 200 200");
  });
});
