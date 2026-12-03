"use client";

import { createContext, useCallback, useContext, useEffect, useRef, type MutableRefObject, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollContextValue {
  lenisRef: MutableRefObject<Lenis | null>;
  velocityRef: MutableRefObject<number>;
  scrollProgressRef: MutableRefObject<number>;
  scrollTo: (target: string | number) => void;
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
 * GSAP ticker loop, exposes scroll velocity & progress refs without React re-renders,
 * and ensures fonts/resize settle cleanly with ScrollTrigger.refresh().
 */
export default function SmoothScrollProvider({
  children,
}: SmoothScrollProviderProps) {
  const velocityRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);

  const scrollTo = useCallback((target: string | number) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.05 });
      return;
    }
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "auto" });
      return;
    }
    const id = target.startsWith("#") ? target.slice(1) : target;
    document.getElementById(id)?.scrollIntoView({ behavior: "auto" });
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    let tickerCallback: ((time: number) => void) | null = null;
    let nativeScrollHandler: (() => void) | null = null;
    let resizeTimer: number | null = null;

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

      if (lenisRef.current) return;

      const instance = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        anchors: true,
      });
      lenisRef.current = instance;

      instance.on("scroll", (e: Lenis) => {
        velocityRef.current = e.velocity || 0;
        const limit = e.limit || 1;
        scrollProgressRef.current = Math.min(1, Math.max(0, (e.scroll || 0) / limit));
        ScrollTrigger.update();
      });

      tickerCallback = (time: number) => {
        instance.raf(time * 1000);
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
      lenisRef.current?.destroy();
      lenisRef.current = null;
      velocityRef.current = 0;
    };

    const onChange = () => {
      stop();
      start();
    };

    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    };

    start();
    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh();
    });

    query.addEventListener("change", onChange);
    window.addEventListener("resize", onResize);

    return () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      query.removeEventListener("change", onChange);
      window.removeEventListener("resize", onResize);
      stop();
    };
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ lenisRef, velocityRef, scrollProgressRef, scrollTo }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SmoothScrollContext.Provider>
  );
}
