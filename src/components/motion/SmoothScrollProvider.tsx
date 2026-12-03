"use client";

import { createContext, useContext, useEffect, useRef, type MutableRefObject, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollContextValue {
  velocityRef: MutableRefObject<number>;
  scrollProgressRef: MutableRefObject<number>;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null);

export function useSmoothScrollMetrics() {
  return useContext(SmoothScrollContext);
}

interface SmoothScrollProviderProps {
  children: ReactNode;
}

/**
 * Synchronizes Lenis smooth scrolling with GSAP ScrollTrigger via a single
 * GSAP ticker loop, and exposes scroll velocity & progress refs without triggering
 * React re-renders on scroll frames.
 */
export default function SmoothScrollProvider({
  children,
}: SmoothScrollProviderProps) {
  const velocityRef = useRef(0);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;
    let nativeScrollHandler: (() => void) | null = null;

    const updateProgressNative = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / max));
    };

    const start = () => {
      if (query.matches) {
        nativeScrollHandler = updateProgressNative;
        window.addEventListener("scroll", nativeScrollHandler, { passive: true });
        updateProgressNative();
        return;
      }

      if (lenis) return;

      lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        anchors: true,
      });

      lenis.on("scroll", (e: Lenis) => {
        velocityRef.current = e.velocity || 0;
        const limit = e.limit || 1;
        scrollProgressRef.current = Math.min(1, Math.max(0, (e.scroll || 0) / limit));
        ScrollTrigger.update();
      });

      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };

      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
      ScrollTrigger.refresh();
    };

    const stop = () => {
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
        tickerCallback = null;
      }
      if (nativeScrollHandler) {
        window.removeEventListener("scroll", nativeScrollHandler);
        nativeScrollHandler = null;
      }
      lenis?.destroy();
      lenis = null;
      velocityRef.current = 0;
    };

    const onChange = () => {
      stop();
      start();
    };

    start();
    query.addEventListener("change", onChange);

    return () => {
      query.removeEventListener("change", onChange);
      stop();
    };
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ velocityRef, scrollProgressRef }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SmoothScrollContext.Provider>
  );
}
