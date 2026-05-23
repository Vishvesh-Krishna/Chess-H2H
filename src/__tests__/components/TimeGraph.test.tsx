import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme } from "../helpers";
import TimeGraph from "@/components/ui/TimeGraph";

describe("TimeGraph", () => {
  it("renders SVG with role img", () => {
    renderWithTheme(<TimeGraph tw={[5, 10, 15]} tb={[8, 12, 6]} />);
    expect(screen.getByRole("img")).toBeInTheDocument();
  });

  it("includes max time in aria-label", () => {
    renderWithTheme(<TimeGraph tw={[5, 10, 30]} tb={[8, 12, 6]} />);
    const img = screen.getByRole("img");
    expect(img.getAttribute("aria-label")).toContain("30 seconds");
  });

  it("includes move count in aria-label", () => {
    renderWithTheme(<TimeGraph tw={[5, 10, 15, 20]} tb={[8, 12, 6, 9]} />);
    const img = screen.getByRole("img");
    expect(img.getAttribute("aria-label")).toContain("4 moves");
  });

  it("renders two polylines (one per player)", () => {
    const { container } = renderWithTheme(<TimeGraph tw={[5, 10]} tb={[8, 12]} />);
    const polylines = container.querySelectorAll("polyline");
    expect(polylines).toHaveLength(2);
  });

  it("renders with custom dimensions", () => {
    renderWithTheme(<TimeGraph tw={[5]} tb={[8]} width={500} height={80} />);
    const svg = screen.getByRole("img");
    expect(svg.getAttribute("viewBox")).toBe("0 0 500 80");
  });
});
