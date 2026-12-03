"use client";

import { useEffect, useRef } from "react";
import useReducedMotionPreference from "./useReducedMotionPreference";

interface AsciiWaveDividerProps {
  topColor?: string;
  bottomColor?: string;
  accentColor?: string;
  mutedColor?: string;
  seed?: number;
  height?: number;
  className?: string;
}

const CHARS = ["0", "1", "/", "_", "+", "A", "R", "V"] as const;

function hash2D(x: number, y: number, t: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + t * 17.3) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Full-width living ASCII character-matrix horizon divider bridging
 * light-to-dark and dark-to-light sections without harsh horizontal rules.
 */
export default function AsciiWaveDivider({
  topColor = "#F4F4F0",
  bottomColor = "#11130F",
  accentColor = "#D2FF00",
  mutedColor = "#8C9675",
  seed = 1.7,
  height = 120,
  className = "",
}: AsciiWaveDividerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; active: boolean }>({ x: -1, active: false });
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let isVisible = true;
    let isPageVisible = !document.hidden;
    let width = 0;
    let dpr = 1;

    const cellW = 13;
    const cellH = 15;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(canvas.width / Math.max(width, 1), 0, 0, canvas.height / Math.max(height, 1), 0, 0);
      drawFrame(performance.now());
    };

    const drawFrame = (now: number) => {
      if (width <= 0) return;
      const t = reduce ? 0 : now * 0.0012;
      const flickerTick = reduce ? 0 : Math.floor(now / 150);

      const cols = Math.ceil(width / cellW) + 1;
      const rows = Math.ceil(height / cellH);

      // Compute quantized jagged horizon per column
      const horizonY: number[] = new Array(cols);
      for (let c = 0; c < cols; c++) {
        const nx = c * 0.14 + seed;
        const primary = Math.sin(nx + t * 1.15) * 0.24;
        const secondary = Math.sin(nx * 2.35 - t * 1.8) * 0.14;
        const jagged = (hash2D(c, 3, Math.floor(t * 2)) - 0.5) * 0.14;

        let pointerRipple = 0;
        if (!reduce && pointerRef.current.active) {
          const px = pointerRef.current.x;
          const dist = Math.abs(c * cellW - px);
          if (dist < 140) {
            pointerRipple = Math.cos((dist / 140) * Math.PI * 0.5) * Math.sin(t * 7 + dist * 0.08) * 0.14;
          }
        }

        const ratio = Math.max(0.18, Math.min(0.82, 0.5 + primary + secondary + jagged + pointerRipple));
        // Snap lightly to row bands so the split reads crisp and engineered
        horizonY[c] = Math.round((ratio * height) / 6) * 6;
      }

      ctx.clearRect(0, 0, width, height);

      // Top section background
      if (topColor !== "transparent") {
        ctx.fillStyle = topColor;
        ctx.fillRect(0, -2, width, height + 4);
      }

      // Stepped bottom section fill matching the jagged horizon
      ctx.fillStyle = bottomColor;
      ctx.beginPath();
      ctx.moveTo(-2, height + 3);
      for (let c = 0; c < cols; c++) {
        const x = c * cellW;
        const y = horizonY[c];
        ctx.lineTo(x, y);
        ctx.lineTo(x + cellW, y);
      }
      ctx.lineTo(width + cellW + 2, height + 3);
      ctx.closePath();
      ctx.fill();

      // Render scattered + horizon ASCII glyphs
      ctx.font = '600 11px "JetBrains Mono", "Geist Mono", monospace';
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      for (let c = 0; c < cols; c++) {
        const x = c * cellW + cellW * 0.5;
        const hY = horizonY[c];

        for (let r = 0; r < rows; r++) {
          const y = r * cellH + cellH * 0.5;
          const distRows = Math.abs(y - hY) / cellH;

          const noise = hash2D(c, r, flickerTick);
          const isCrest = distRows < 0.72;
          const isShoulder = distRows < 2.15 && noise > 0.42;
          const isFarScatter = distRows < 3.4 && noise > 0.86;

          if (!isCrest && !isShoulder && !isFarScatter) continue;

          const charIndex = Math.floor(hash2D(c * 3, r * 5, flickerTick + 11) * CHARS.length) % CHARS.length;
          const glyph = CHARS[charIndex];
          const onDarkSide = y >= hY;

          if (isCrest) {
            ctx.globalAlpha = 0.92;
            ctx.fillStyle = onDarkSide ? accentColor : "#161813";
          } else if (isShoulder) {
            ctx.globalAlpha = 0.28 + noise * 0.42;
            ctx.fillStyle = onDarkSide ? (noise > 0.78 ? accentColor : "#D8DEC9") : mutedColor;
          } else {
            ctx.globalAlpha = 0.22;
            ctx.fillStyle = onDarkSide ? "#7B8469" : "#8F9682";
          }

          ctx.fillText(glyph, x, y);
        }
      }

      ctx.globalAlpha = 1;
    };

    let lastRender = -Infinity;
    const loop = (now: number) => {
      if (!reduce && isVisible && isPageVisible) {
        if (now - lastRender >= 32) {
          drawFrame(now);
          lastRender = now;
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

    const onVisibility = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onPointerMove = (e: PointerEvent) => {
      if (reduce) return;
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = { x: e.clientX - rect.left, active: true };
    };
    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    resize();
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [topColor, bottomColor, accentColor, mutedColor, seed, height, reduce]);

  const wrapperBackground =
    topColor === "transparent"
      ? "transparent"
      : `linear-gradient(to bottom, ${topColor} 0%, ${topColor} 48%, ${bottomColor} 52%, ${bottomColor} 100%)`;

  return (
    <div
      className={`ascii-wave-divider ${className}`}
      style={{
        height: `${height}px`,
        background: wrapperBackground,
        marginBlock: topColor === "transparent" ? undefined : "-1px",
      }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="ascii-wave-canvas" />
    </div>
  );
}
