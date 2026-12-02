"use client";

import { useEffect, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";

interface SmoothScrollProviderProps {
  children: ReactNode;
}

/**
 * Wraps the app with:
 *  - Framer Motion's MotionConfig (reducedMotion="user" honours the OS setting)
 *  - Lenis inertia scrolling, skipped entirely when the user prefers reduced motion
 *
 * Lenis drives the native window scroll position, so Framer Motion's
 * `useScroll` stays in sync without extra wiring.
 */
export default function SmoothScrollProvider({
  children,
}: SmoothScrollProviderProps) {
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;

    const start = () => {
      if (lenis || query.matches) return;
      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.1,
        smoothWheel: true,
        anchors: true,
      });
    };

    const stop = () => {
      lenis?.destroy();
      lenis = null;
    };

    const onChange = () => (query.matches ? stop() : start());

    start();
    query.addEventListener("change", onChange);

    return () => {
      query.removeEventListener("change", onChange);
      stop();
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
