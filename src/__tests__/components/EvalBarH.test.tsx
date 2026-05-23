import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme } from "../helpers";
import EvalBarH from "@/components/ui/EvalBarH";

describe("EvalBarH", () => {
  it("has meter role", () => {
    renderWithTheme(<EvalBarH evaluation={0.5} />);
    expect(screen.getByRole("meter")).toBeInTheDocument();
  });

  it("sets aria-valuenow", () => {
    renderWithTheme(<EvalBarH evaluation={-1.2} />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "-1.2");
  });

  it("sets aria-valuemin and aria-valuemax", () => {
    renderWithTheme(<EvalBarH evaluation={0} />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuemin", "-10");
    expect(meter).toHaveAttribute("aria-valuemax", "10");
  });

  it("shows positive eval text", () => {
    renderWithTheme(<EvalBarH evaluation={2.0} />);
    expect(screen.getByText("+2.0")).toBeInTheDocument();
  });

  it("shows negative eval text", () => {
    renderWithTheme(<EvalBarH evaluation={-1.5} />);
    expect(screen.getByText("-1.5")).toBeInTheDocument();
  });

  it("includes eval in aria-label", () => {
    renderWithTheme(<EvalBarH evaluation={0.8} />);
    const meter = screen.getByRole("meter");
    expect(meter.getAttribute("aria-label")).toContain("+0.8");
  });
});
