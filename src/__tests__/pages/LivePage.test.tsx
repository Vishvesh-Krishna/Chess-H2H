import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithTheme } from "../helpers";
import LivePage from "@/components/pages/LivePage";

// Mock sounds to avoid actual audio in tests
vi.mock("@/lib/sounds", () => ({
  playSound: vi.fn(),
}));

describe("LivePage", () => {
  it("renders without crashing", () => {
    renderWithTheme(<LivePage />);
    expect(screen.getByText("Live Game")).toBeInTheDocument();
  });

  it("shows connecting status initially", () => {
    renderWithTheme(<LivePage />);
    expect(screen.getByText("CONNECTING...")).toBeInTheDocument();
  });

  it("shows DGT connection info", () => {
    renderWithTheme(<LivePage />);
    expect(screen.getByText(/DGT LiveChess/)).toBeInTheDocument();
  });
});
