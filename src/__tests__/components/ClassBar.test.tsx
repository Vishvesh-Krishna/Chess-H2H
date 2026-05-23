import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme } from "../helpers";
import ClassBar from "@/components/ui/ClassBar";
import { ClassificationType } from "@/types";

const sample: ClassificationType[] = ["best", "good", "blunder", "excellent", "inaccuracy", "good", "best", "mistake"];

describe("ClassBar", () => {
  it("renders with list role", () => {
    renderWithTheme(<ClassBar classifications={sample} isWhite={true} />);
    expect(screen.getByRole("list")).toBeInTheDocument();
  });

  it("has aria-label indicating player color", () => {
    renderWithTheme(<ClassBar classifications={sample} isWhite={true} />);
    const list = screen.getByRole("list");
    expect(list.getAttribute("aria-label")).toContain("White");
  });

  it("indicates Black player in aria-label", () => {
    renderWithTheme(<ClassBar classifications={sample} isWhite={false} />);
    const list = screen.getByRole("list");
    expect(list.getAttribute("aria-label")).toContain("Black");
  });

  it("renders classification labels", () => {
    renderWithTheme(<ClassBar classifications={sample} isWhite={true} />);
    expect(screen.getByText("Best")).toBeInTheDocument();
    expect(screen.getByText("Good")).toBeInTheDocument();
    expect(screen.getByText("Blunder")).toBeInTheDocument();
  });

  it("handles all-same type", () => {
    const allBest: ClassificationType[] = ["best", "best", "best", "best"];
    renderWithTheme(<ClassBar classifications={allBest} isWhite={true} />);
    expect(screen.getByText("Best")).toBeInTheDocument();
  });
});
