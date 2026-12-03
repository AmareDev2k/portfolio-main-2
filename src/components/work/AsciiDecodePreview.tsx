"use client";

import { useEffect, useRef, useState } from "react";
import useReducedMotionPreference from "../motion/useReducedMotionPreference";

interface AsciiDecodePreviewProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  hovered: boolean;
}

const ASCII_RAMP = " .:-=+*#%@";

/**
 * Renders a crisp project thumbnail with a real-time monochrome ASCII/dithered
 * canvas layer at rest on desktop hover-capable viewports. Hovering decodes &
 * wipes cleanly into the full-color HD screenshot.
 * Falls back safely to deterministic monochrome halftone luminance if external
 * image CORS blocks pixel readback.
 */
export default function AsciiDecodePreview({
  src,
  alt,
  width,
  height,
  hovered,
}: AsciiDecodePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduce = useReducedMotionPreference();
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduce) return;

    const desktopHover =
      window.innerWidth >= 768 && window.matchMedia("(hover: hover)").matches;
    if (!desktopHover) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    let rafId = 0;
    let isVisible = true;
    let sampledGrid: number[] | null = null;
    let gridCols = 0;
    let gridRows = 0;

    const cellW = 10;
    const cellH = 12;

    const sampleSource = (img: HTMLImageElement) => {
      if (cancelled) return;
      const rect = canvas.getBoundingClientRect();
      const cw = Math.max(240, Math.round(rect.width || 480));
      const ch = Math.max(140, Math.round((cw * height) / Math.max(width, 1)));
      gridCols = Math.max(24, Math.floor(cw / cellW));
      gridRows = Math.max(12, Math.floor(ch / cellH));

      try {
        const off = document.createElement("canvas");
        off.width = gridCols;
        off.height = gridRows;
        const octx = off.getContext("2d");
        if (!octx) return;
        octx.drawImage(img, 0, 0, gridCols, gridRows);
        const data = octx.getImageData(0, 0, gridCols, gridRows).data;
        const lum: number[] = new Array(gridCols * gridRows);
        for (let i = 0; i < gridCols * gridRows; i++) {
          const idx = i * 4;
          const v = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
          lum[i] = v;
        }
        sampledGrid = lum;
      } catch {
        // Fallback deterministic architectural luminance field when CDN lacks CORS ACAO
        sampledGrid = null;
      }
    };

    const probeImg = new Image();
    probeImg.crossOrigin = "anonymous";
    probeImg.onload = () => sampleSource(probeImg);
    probeImg.src = src;

    const drawAscii = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const cw = rect.width || 480;
      const ch = rect.height || 300;
      if (cw <= 0 || ch <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const targetW = Math.floor(cw * dpr);
      const targetH = Math.floor(ch * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.max(24, Math.floor(cw / cellW));
      const rows = Math.max(12, Math.floor(ch / cellH));
      const tick = Math.floor(now / 170);

      ctx.fillStyle = "rgba(17, 19, 15, 0.72)";
      ctx.fillRect(0, 0, cw, ch);

      ctx.font = '600 10px "JetBrains Mono", "Geist Mono", monospace';
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let lum = 0.25;
          if (sampledGrid && gridCols > 0 && gridRows > 0) {
            const sc = Math.min(gridCols - 1, Math.floor((c / cols) * gridCols));
            const sr = Math.min(gridRows - 1, Math.floor((r / rows) * gridRows));
            lum = sampledGrid[sr * gridCols + sc];
          } else {
            const wave = Math.sin(c * 0.34 + r * 0.28) * 0.28 + Math.cos(c * 0.16 - r * 0.41) * 0.22;
            lum = Math.max(0.06, Math.min(0.88, 0.4 + wave));
          }

          if (lum < 0.24) continue;

          const flicker = Math.sin(c * 17.3 + r * 31.7 + tick * 2.3);
          const idx = Math.min(
            ASCII_RAMP.length - 1,
            Math.max(1, Math.floor(lum * (ASCII_RAMP.length - 1) + (flicker > 0.9 ? 1 : 0)))
          );
          const chGlyph = ASCII_RAMP[idx];
          if (chGlyph === " ") continue;

          if (flicker > 0.955 && lum > 0.45) {
            ctx.fillStyle = "rgba(210, 255, 0, 0.92)";
          } else {
            const alpha = 0.24 + lum * 0.5;
            ctx.fillStyle = `rgba(232, 236, 222, ${alpha.toFixed(2)})`;
          }
          ctx.fillText(chGlyph, c * cellW + cellW * 0.5, r * cellH + cellH * 0.5);
        }
      }
    };

    let lastDraw = -Infinity;
    const loop = (now: number) => {
      if (isVisible && !hovered) {
        if (now - lastDraw >= 140) {
          drawAscii(now);
          lastDraw = now;
        }
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    };

    const start = () => {
      if (isVisible && !hovered && !rafId) {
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

    const ro = new ResizeObserver(() => drawAscii(performance.now()));
    ro.observe(canvas);

    drawAscii(performance.now());
    start();

    return () => {
      cancelled = true;
      stop();
      io.disconnect();
      ro.disconnect();
    };
  }, [src, width, height, hovered, reduce]);

  return (
    <div className={`ascii-decode-frame${hovered ? " is-decoded" : ""}${imageLoaded ? " is-img-ready" : ""}`}>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        onLoad={() => setImageLoaded(true)}
      />
      {!reduce && (
        <>
          <canvas ref={canvasRef} className="ascii-decode-canvas" aria-hidden="true" />
          <span className="ascii-decode-tag micro" aria-hidden="true">
            {hovered ? "HD // DECODED" : "ASCII // HOVER_TO_DECODE"}
          </span>
        </>
      )}
    </div>
  );
}
