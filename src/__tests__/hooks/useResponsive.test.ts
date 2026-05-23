import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useResponsive } from "@/hooks/useResponsive";

describe("useResponsive", () => {
  it("returns desktop breakpoint by default (1024)", () => {
    const { result } = renderHook(() => useResponsive());
    // Initial SSR-safe value is 1024
    expect(result.current.width).toBe(1024);
    expect(result.current.isDesktop).toBe(false); // 1024 is not > 1024
    expect(result.current.isTablet).toBe(true); // 1024 is >= 640 && <= 1024
    expect(result.current.isMobile).toBe(false);
  });

  it("updates width on window resize", async () => {
    const { result } = renderHook(() => useResponsive());

    // Simulate resize
    act(() => {
      Object.defineProperty(window, "innerWidth", { writable: true, configurable: true, value: 500 });
      window.dispatchEvent(new Event("resize"));
    });

    // Wait for debounce (150ms)
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 200));
    });

    expect(result.current.width).toBe(500);
    expect(result.current.isMobile).toBe(true);
  });

  it("reports tablet breakpoint", async () => {
    const { result } = renderHook(() => useResponsive());

    act(() => {
      Object.defineProperty(window, "innerWidth", { writable: true, configurable: true, value: 800 });
      window.dispatchEvent(new Event("resize"));
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 200));
    });

    expect(result.current.isTablet).toBe(true);
    expect(result.current.isMobile).toBe(false);
    expect(result.current.isDesktop).toBe(false);
  });
});
