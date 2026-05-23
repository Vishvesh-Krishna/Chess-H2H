import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme } from "../helpers";
import EvalBarV from "@/components/ui/EvalBarV";

describe("EvalBarV", () => {
  it("has meter role", () => {
    renderWithTheme(<EvalBarV evaluation={1.5} />);
    expect(screen.getByRole("meter")).toBeInTheDocument();
  });

  it("sets aria-valuenow", () => {
    renderWithTheme(<EvalBarV evaluation={2.3} />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "2.3");
  });

  it("sets aria-valuemin and aria-valuemax", () => {
    renderWithTheme(<EvalBarV evaluation={0} />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuemin", "-10");
    expect(meter).toHaveAttribute("aria-valuemax", "10");
  });

  it("shows evaluation text in aria-label", () => {
    renderWithTheme(<EvalBarV evaluation={1.5} />);
    const meter = screen.getByRole("meter");
    expect(meter.getAttribute("aria-label")).toContain("+1.5");
  });

  it("shows M for extreme evaluations", () => {
    renderWithTheme(<EvalBarV evaluation={15} />);
    const meter = screen.getByRole("meter");
    expect(meter.getAttribute("aria-label")).toContain("M");
  });

  it("renders with custom height", () => {
    const { container } = renderWithTheme(<EvalBarV evaluation={0} height={500} />);
    const bar = container.querySelector('[role="meter"]') as HTMLElement;
    expect(bar.style.height).toBe("500px");
  });
});
