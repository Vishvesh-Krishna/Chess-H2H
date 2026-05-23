import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme } from "../helpers";
import EvalGraph from "@/components/ui/EvalGraph";

describe("EvalGraph", () => {
  it("renders SVG with role img", () => {
    renderWithTheme(<EvalGraph evals={[0.2, 0.5, -0.3, 1.0]} />);
    expect(screen.getByRole("img")).toBeInTheDocument();
  });

  it("returns null for empty evals", () => {
    const { container } = renderWithTheme(<EvalGraph evals={[]} />);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("shows current evaluation in aria-label", () => {
    renderWithTheme(<EvalGraph evals={[0.2, 0.5, -0.3]} cur={1} />);
    const img = screen.getByRole("img");
    expect(img.getAttribute("aria-label")).toContain("+0.5");
  });

  it("includes move count in aria-label", () => {
    renderWithTheme(<EvalGraph evals={[0.2, 0.5, -0.3, 1.0, -1.5]} />);
    const img = screen.getByRole("img");
    expect(img.getAttribute("aria-label")).toContain("5 moves");
  });

  it("renders cursor line when cur is set", () => {
    const { container } = renderWithTheme(<EvalGraph evals={[0.2, 0.5, -0.3]} cur={1} />);
    const lines = container.querySelectorAll("line");
    // midline + cursor line
    expect(lines.length).toBeGreaterThanOrEqual(2);
  });

  it("renders with custom dimensions", () => {
    renderWithTheme(<EvalGraph evals={[0.2, 0.5]} width={600} height={100} />);
    const svg = screen.getByRole("img");
    expect(svg.getAttribute("viewBox")).toBe("0 0 600 100");
  });
});
