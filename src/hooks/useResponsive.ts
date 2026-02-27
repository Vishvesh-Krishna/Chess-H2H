"use client";

import { useState, useEffect, useRef, useCallback } from "react";

export function useResponsive() {
  const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1024);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    function handleResize() {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setWidth(window.innerWidth);
      }, 150);
    }
    window.addEventListener("resize", handleResize);
    return function () {
      clearTimeout(timeoutId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return {
    width: width,
    isMobile: width < 640,
    isTablet: width >= 640 && width <= 1024,
    isDesktop: width > 1024,
  };
}

export function useContainerWidth(padding?: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  const measure = useCallback(() => {
    if (ref.current) {
      setContainerWidth(ref.current.offsetWidth - (padding || 0));
    }
  }, [padding]);

  useEffect(() => {
    measure();
    const obs = new ResizeObserver(measure);
    if (ref.current) obs.observe(ref.current);
    return function () {
      obs.disconnect();
    };
  }, [measure]);

  return { ref, containerWidth };
}
