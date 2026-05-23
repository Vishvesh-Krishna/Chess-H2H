import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ThemeProvider from "@/components/providers/ThemeProvider";
import DemoProvider, { useDemo } from "@/components/providers/DemoProvider";
import { makeGame } from "../helpers";

function DemoConsumer() {
  const { games, isDemoMode, toggleDemo, addGame, removeGame } = useDemo();
  return (
    <div>
      <span data-testid="mode">{isDemoMode ? "demo" : "real"}</span>
      <span data-testid="count">{games.length}</span>
      <button onClick={toggleDemo}>Toggle Demo</button>
      <button
        onClick={() => {
          addGame(makeGame({ id: "user-added" }));
        }}
      >
        Add Game
      </button>
      <button
        onClick={() => {
          removeGame("user-added");
        }}
      >
        Remove Game
      </button>
    </div>
  );
}

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <DemoProvider>{children}</DemoProvider>
    </ThemeProvider>
  );
}

describe("DemoProvider", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it(
    "defaults to non-demo mode with no games",
    () => {
      render(
        <Wrapper>
          <DemoConsumer />
        </Wrapper>,
      );
      expect(screen.getByTestId("mode").textContent).toBe("real");
      expect(screen.getByTestId("count").textContent).toBe("0");
    },
    10000,
  );

  it(
    "toggles demo mode",
    async () => {
      const user = userEvent.setup();
      render(
        <Wrapper>
          <DemoConsumer />
        </Wrapper>,
      );
      await user.click(screen.getByText("Toggle Demo"));
      expect(screen.getByTestId("mode").textContent).toBe("demo");
      // Demo mode adds demo games
      expect(parseInt(screen.getByTestId("count").textContent || "0")).toBeGreaterThan(0);
    },
    15000,
  );

  it("persists demo mode to localStorage", async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <DemoConsumer />
      </Wrapper>,
    );
    await user.click(screen.getByText("Toggle Demo"));
    expect(localStorage.getItem("demoMode")).toBe("true");
  });

  it("adds a user game", async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <DemoConsumer />
      </Wrapper>,
    );
    await user.click(screen.getByText("Add Game"));
    expect(screen.getByTestId("count").textContent).toBe("1");
  });

  it("removes a user game", async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <DemoConsumer />
      </Wrapper>,
    );
    await user.click(screen.getByText("Add Game"));
    expect(screen.getByTestId("count").textContent).toBe("1");
    await user.click(screen.getByText("Remove Game"));
    expect(screen.getByTestId("count").textContent).toBe("0");
  });
});
