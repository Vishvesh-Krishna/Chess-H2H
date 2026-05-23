import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ThemeProvider, { useTheme } from "@/components/providers/ThemeProvider";

function ThemeConsumer() {
  const { isDark, toggleTheme, t } = useTheme();
  return (
    <div>
      <span data-testid="mode">{isDark ? "dark" : "light"}</span>
      <span data-testid="bg">{t.bg}</span>
      <button onClick={toggleTheme}>Toggle</button>
    </div>
  );
}

describe("ThemeProvider", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("defaults to dark theme", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("mode").textContent).toBe("dark");
  });

  it("toggles to light theme", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );
    await user.click(screen.getByText("Toggle"));
    expect(screen.getByTestId("mode").textContent).toBe("light");
  });

  it("persists theme to localStorage on toggle", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );
    await user.click(screen.getByText("Toggle"));
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("restores light theme from localStorage", async () => {
    localStorage.setItem("theme", "light");
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );
    // useEffect runs after initial render, so wait for update
    await screen.findByTestId("mode");
    // After the useEffect fires it should switch to light
    expect(screen.getByTestId("mode").textContent).toBe("light");
  });

  it("syncs CSS variables to document", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );
    const root = document.documentElement;
    expect(root.getAttribute("data-theme")).toBe("dark");
    expect(root.style.getPropertyValue("--c-bg")).toBeTruthy();
  });
});
