import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import ThemeProvider from "@/components/providers/ThemeProvider";
import AccRing from "@/components/ui/AccRing";

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe("AccRing", () => {
  it("renders the value", () => {
    renderWithTheme(<AccRing value={85} color="#81b64c" />);
    expect(screen.getByText("85")).toBeInTheDocument();
  });

  it("has meter role", () => {
    renderWithTheme(<AccRing value={72} color="#e8a83e" />);
    const meter = screen.getByRole("meter");
    expect(meter).toBeInTheDocument();
  });

  it("sets aria-valuenow", () => {
    renderWithTheme(<AccRing value={90} color="#81b64c" />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "90");
  });

  it("sets aria-valuemin and aria-valuemax", () => {
    renderWithTheme(<AccRing value={50} color="#81b64c" />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
  });

  it("includes value in aria-label", () => {
    renderWithTheme(<AccRing value={85} color="#81b64c" />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-label", "Accuracy: 85%");
  });

  it("uses custom label in aria-label", () => {
    renderWithTheme(<AccRing value={85} color="#81b64c" label="Vish" />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-label", "Vish: 85%");
  });

  it("renders label text when provided", () => {
    renderWithTheme(<AccRing value={85} color="#81b64c" label="Vish" />);
    expect(screen.getByText("Vish")).toBeInTheDocument();
  });
});
