"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import useReducedMotionPreference from "../motion/useReducedMotionPreference";

gsap.registerPlugin(ScrollTrigger);

interface WireframeServerBackdropProps {
  triggerRef: React.RefObject<HTMLElement | null>;
}

type Vec3 = [number, number, number];

function buildServerChassisGeometry() {
  const vertices: Vec3[] = [];
  const edges: [number, number][] = [];
  const limeNodes: number[] = [];

  const addBox = (cx: number, cy: number, cz: number, w: number, h: number, d: number, markFrontNodes = false) => {
    const base = vertices.length;
    const hw = w * 0.5;
    const hh = h * 0.5;
    const hd = d * 0.5;
    vertices.push(
      [cx - hw, cy - hh, cz - hd],
      [cx + hw, cy - hh, cz - hd],
      [cx + hw, cy + hh, cz - hd],
      [cx - hw, cy + hh, cz - hd],
      [cx - hw, cy - hh, cz + hd],
      [cx + hw, cy - hh, cz + hd],
      [cx + hw, cy + hh, cz + hd],
      [cx - hw, cy + hh, cz + hd]
    );
    const boxEdges: [number, number][] = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    for (const [a, b] of boxEdges) edges.push([base + a, base + b]);
    if (markFrontNodes) {
      limeNodes.push(base + 4, base + 5);
    }
  };

  // Outer rack frame
  addBox(0, 0, 0, 2.2, 3.1, 1.5);
  // Four modular blade units stacked inside
  const bladeYs = [-1.05, -0.35, 0.35, 1.05];
  for (const by of bladeYs) {
    addBox(0, by, 0, 1.9, 0.44, 1.28, true);
  }

  return { vertices, edges, limeNodes };
}

const GEOMETRY = buildServerChassisGeometry();

/**
 * Scroll-scrubbed isometric 3D wireframe hardware/server module anchored behind
 * the Selected Work section so project cards glide over it with depth.
 */
export default function WireframeServerBackdrop({ triggerRef }: WireframeServerBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const canvas = canvasRef.current;
    const triggerEl = triggerRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const state = {
      rotY: -0.58,
      rotX: 0.44,
      scrollShift: 0,
    };

    let dpr = 1;
    let width = 0;
    let height = 0;

    const draw = () => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5 + state.scrollShift;
      const scale = Math.min(width, height) * 0.16;

      const cosY = Math.cos(state.rotY);
      const sinY = Math.sin(state.rotY);
      const cosX = Math.cos(state.rotX);
      const sinX = Math.sin(state.rotX);

      const projected = GEOMETRY.vertices.map(([x, y, z]) => {
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const p = 5.2 / (5.2 - z2 * 0.45);
        return [cx + x1 * scale * p, cy + y2 * scale * p, z2] as const;
      });

      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(178, 199, 58, 0.14)";
      ctx.beginPath();
      for (const [a, b] of GEOMETRY.edges) {
        ctx.moveTo(projected[a][0], projected[a][1]);
        ctx.lineTo(projected[b][0], projected[b][1]);
      }
      ctx.stroke();

      // Subtle electric-lime telemetry LEDs on front blade corners
      ctx.fillStyle = "rgba(210, 255, 0, 0.34)";
      for (const idx of GEOMETRY.limeNodes) {
        const [px, py] = projected[idx];
        ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
      }

      // Faint calibration crosshair centered on module
      ctx.strokeStyle = "rgba(244, 244, 240, 0.05)";
      ctx.beginPath();
      ctx.moveTo(cx - scale * 2.2, cy);
      ctx.lineTo(cx + scale * 2.2, cy);
      ctx.moveTo(cx, cy - scale * 2.2);
      ctx.lineTo(cx, cy + scale * 2.2);
      ctx.stroke();
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    if (reduce || !triggerEl) {
      return () => ro.disconnect();
    }

    const st = ScrollTrigger.create({
      trigger: triggerEl,
      start: "top bottom",
      end: "bottom top",
      scrub: 0.8,
      onUpdate: (self) => {
        state.rotY = -0.58 + self.progress * Math.PI * 1.15;
        state.rotX = 0.44 + Math.sin(self.progress * Math.PI) * 0.18;
        state.scrollShift = (self.progress - 0.5) * -28;
        draw();
      },
    });

    return () => {
      st.kill();
      ro.disconnect();
    };
  }, [triggerRef, reduce]);

  return (
    <div className="work-wireframe-anchor" aria-hidden="true">
      <div className="work-wireframe-sticky">
        <canvas ref={canvasRef} className="work-wireframe-canvas" />
      </div>
    </div>
  );
}
