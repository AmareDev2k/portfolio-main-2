"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import useReducedMotionPreference from "./useReducedMotionPreference";

interface PreloaderProps {
  onComplete?: () => void;
}

let hasPlayedThisSession = false;

const CUBE_VERTICES: [number, number, number][] = [
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
];

const CUBE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

/**
 * Technical preloader (1.4s): rotating isometric wireframe cube with neon-lime core,
 * a percentage counter, and a vertical curtain wipe reveal.
 */
export default function Preloader({ onComplete }: PreloaderProps) {
  const reduce = useReducedMotionPreference();
  const [done, setDone] = useState(() => reduce || hasPlayedThisSession);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const percentRef = useRef<HTMLSpanElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (done) {
      hasPlayedThisSession = true;
      onCompleteRef.current?.();
      return;
    }

    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) {
      setDone(true);
      onCompleteRef.current?.();
      return;
    }

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 160;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let angle = 0;

    const renderCube = () => {
      if (!ctx) return;
      angle += 0.028;

      ctx.clearRect(0, 0, size, size);
      const cx = size * 0.5;
      const cy = size * 0.5;
      const scale = 36;

      const rx = 0.615 + Math.sin(angle * 0.6) * 0.14;
      const ry = Math.PI / 4 + angle;

      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);

      const projected = CUBE_VERTICES.map(([x, y, z]) => {
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const perspective = 3.6 / (3.6 - z2 * 0.35);
        return [cx + x1 * scale * perspective, cy + y2 * scale * perspective, z2] as const;
      });

      ctx.lineWidth = 1.35;
      ctx.strokeStyle = "rgba(244, 244, 240, 0.72)";
      ctx.beginPath();
      for (const [a, b] of CUBE_EDGES) {
        ctx.moveTo(projected[a][0], projected[a][1]);
        ctx.lineTo(projected[b][0], projected[b][1]);
      }
      ctx.stroke();

      ctx.lineWidth = 0.75;
      ctx.strokeStyle = "rgba(210, 255, 0, 0.25)";
      ctx.beginPath();
      ctx.moveTo(projected[0][0], projected[0][1]);
      ctx.lineTo(projected[6][0], projected[6][1]);
      ctx.moveTo(projected[1][0], projected[1][1]);
      ctx.lineTo(projected[7][0], projected[7][1]);
      ctx.stroke();

      for (const [px, py] of projected) {
        ctx.fillStyle = "#D2FF00";
        ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
      }

      const pulse = 5 + Math.sin(angle * 3.5) * 1.4;
      const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 22);
      grad.addColorStop(0, "rgba(210, 255, 0, 0.95)");
      grad.addColorStop(0.35, "rgba(210, 255, 0, 0.35)");
      grad.addColorStop(1, "rgba(210, 255, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#D2FF00";
      ctx.beginPath();
      ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
      ctx.fill();

      rafId = requestAnimationFrame(renderCube);
    };

    rafId = requestAnimationFrame(renderCube);

    const progressState = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        hasPlayedThisSession = true;
        cancelAnimationFrame(rafId);
        setDone(true);
        onCompleteRef.current?.();
      },
    });

    tl.to(progressState, {
      value: 100,
      duration: 1.25,
      ease: "power2.inOut",
      onUpdate: () => {
        const pct = Math.round(progressState.value);
        if (percentRef.current) percentRef.current.textContent = `${pct}%`;
        if (barRef.current) barRef.current.style.transform = `scaleX(${progressState.value / 100})`;
      },
    }).to(
      root,
      {
        yPercent: -100,
        duration: 0.55,
        ease: "power4.inOut",
        onStart: () => {
          root.style.pointerEvents = "none";
        },
      },
      "+=0.08"
    );

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        tl.progress(1);
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKey);
      tl.kill();
    };
  }, [done]);

  if (done) return null;

  return (
    <div ref={rootRef} className="preloader" role="status" aria-live="polite" aria-label="Loading portfolio">
      <div className="preloader-center">
        <canvas ref={canvasRef} className="preloader-cube" width={160} height={160} aria-hidden="true" />
      </div>
      <div className="preloader-meta">
        <span ref={percentRef} className="preloader-percent">0%</span>
        <span className="preloader-status">Loading portfolio</span>
      </div>
      <div className="preloader-track" aria-hidden="true">
        <div ref={barRef} className="preloader-bar" />
      </div>
    </div>
  );
}
