import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import ThemeProvider from "@/components/providers/ThemeProvider";
import Card from "@/components/ui/Card";

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe("Card", () => {
  it("renders children", () => {
    renderWithTheme(<Card>Hello World</Card>);
    expect(screen.getByText("Hello World")).toBeInTheDocument();
  });

  it("applies card class", () => {
    renderWithTheme(<Card>Content</Card>);
    const el = screen.getByText("Content").closest(".card");
    expect(el).toBeInTheDocument();
  });

  it("applies custom className", () => {
    renderWithTheme(<Card className="custom">Content</Card>);
    const el = screen.getByText("Content").closest(".custom");
    expect(el).toBeInTheDocument();
  });

  it("applies aria-label", () => {
    renderWithTheme(<Card ariaLabel="Test card">Content</Card>);
    expect(screen.getByLabelText("Test card")).toBeInTheDocument();
  });

  it("renders as section when specified", () => {
    renderWithTheme(
      <Card as="section" ariaLabel="Section card">
        Content
      </Card>,
    );
    const section = screen.getByLabelText("Section card");
    expect(section.tagName).toBe("SECTION");
  });

  it("adds interactive class when interactive prop is set", () => {
    renderWithTheme(<Card interactive>Interactive</Card>);
    const el = screen.getByText("Interactive").closest(".card-interactive");
    expect(el).toBeInTheDocument();
  });

  it("adds hero class when hero prop is set", () => {
    renderWithTheme(<Card hero>Hero</Card>);
    const el = screen.getByText("Hero").closest(".card-hero");
    expect(el).toBeInTheDocument();
  });
});
