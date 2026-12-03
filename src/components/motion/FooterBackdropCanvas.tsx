"use client";

import { useEffect, useRef } from "react";
import useReducedMotionPreference from "./useReducedMotionPreference";

/**
 * Animated dithered/halftone geometric matrix behind the dark Footer CTA,
 * with subtle mouse proximity illumination and zero offscreen GPU work.
 */
export default function FooterBackdropCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -500,
    y: -500,
    active: false,
  });
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;
    let isPageVisible = !document.hidden;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth || 1200;
      height = canvas.clientHeight || 480;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    const draw = (now: number) => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const t = reduce ? 0 : now * 0.0009;
      const cell = 18;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const active = pointerRef.current.active && !reduce;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * cell + cell * 0.5;
          const y = r * cell + cell * 0.5;

          // Bayer-inspired ordered dither threshold
          const bayer = ((c % 2) * 2 + (r % 2)) * 0.14;
          const wave = Math.sin(c * 0.22 + t) * Math.cos(r * 0.28 - t * 0.7) * 0.5 + 0.5;
          const density = wave * 0.72 + bayer * 0.28;

          let boost = 0;
          if (active) {
            const dx = x - px;
            const dy = y - py;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 180) {
              boost = 1 - dist / 180;
            }
          }

          if (density < 0.34 && boost < 0.1) continue;

          const size = 2 + density * 2.4 + boost * 2.5;
          if (boost > 0.38) {
            ctx.fillStyle = `rgba(210, 255, 0, ${(0.14 + boost * 0.26).toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(178, 199, 58, ${(0.04 + density * 0.09).toFixed(2)})`;
          }
          ctx.fillRect(x - size * 0.5, y - size * 0.5, size, size);
        }
      }
    };

    let lastDraw = -Infinity;
    const loop = (now: number) => {
      if (!reduce && isVisible && isPageVisible) {
        if (now - lastDraw >= 45) {
          draw(now);
          lastDraw = now;
        }
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    };

    const start = () => {
      if (!reduce && isVisible && isPageVisible && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    };
    const stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
        if (isVisible) start();
        else stop();
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const parent = canvas.parentElement;
    const onMove = (e: PointerEvent) => {
      if (reduce || e.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };

    parent?.addEventListener("pointermove", onMove, { passive: true });
    parent?.addEventListener("pointerleave", onLeave);

    const onVisibility = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    resize();
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      parent?.removeEventListener("pointermove", onMove);
      parent?.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduce]);

  return <canvas ref={canvasRef} className="footer-halftone-canvas" aria-hidden="true" />;
}
