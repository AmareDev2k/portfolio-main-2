"use client";

import { useEffect, useRef } from "react";
import useReducedMotionPreference from "./motion/useReducedMotionPreference";

interface WorkflowCanvasProps {
  activeStep: number;
}

interface ParticleTarget {
  tx: number;
  ty: number;
  glyph: string;
  accent: boolean;
}

const PARTICLE_COUNT = 84;
const STEP_LABELS = [
  "01 // ARCHITECTURAL_GRID",
  "02 // DEPENDENCY_GRAPH",
  "03 // WIREFRAME_BLOCKS",
  "04 // VERIFICATION_MATRIX",
];

function computeStepTargets(step: number): ParticleTarget[] {
  const targets: ParticleTarget[] = [];

  if (step === 0) {
    // 01 System Design: Architectural modular grid + pillar symmetry
    const cols = 12;
    const rows = 7;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const tx = 0.12 + (c / (cols - 1)) * 0.76;
      const ty = 0.16 + (r / (rows - 1)) * 0.68;
      const isBorder = c === 0 || c === cols - 1 || r === 0 || r === rows - 1 || c === 5 || r === 3;
      targets.push({
        tx,
        ty,
        glyph: isBorder ? "+" : ":",
        accent: (c === 5 && r === 3) || (c % 4 === 0 && r % 3 === 0),
      });
    }
  } else if (step === 1) {
    // 02 Repository Mapping: Clustered service dependency node graph
    const hubs: [number, number][] = [
      [0.24, 0.28],
      [0.5, 0.22],
      [0.76, 0.3],
      [0.34, 0.68],
      [0.66, 0.68],
      [0.5, 0.48],
    ];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const hubIdx = i % hubs.length;
      const [hx, hy] = hubs[hubIdx];
      const localIdx = Math.floor(i / hubs.length);
      const isCenter = localIdx === 0;
      const angle = (localIdx / 13) * Math.PI * 2;
      const rad = isCenter ? 0 : 0.055 + (localIdx % 3) * 0.028;
      targets.push({
        tx: hx + Math.cos(angle) * rad,
        ty: hy + Math.sin(angle) * rad,
        glyph: isCenter ? "@" : localIdx % 2 === 0 ? "o" : "-",
        accent: isCenter,
      });
    }
  } else if (step === 2) {
    // 03 Prototyping: Layered isometric wireframe blocks
    const blocks = [
      { cx: 0.3, cy: 0.38, w: 0.24, h: 0.26 },
      { cx: 0.56, cy: 0.34, w: 0.24, h: 0.28 },
      { cx: 0.48, cy: 0.68, w: 0.44, h: 0.22 },
    ];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const b = blocks[i % blocks.length];
      const slot = Math.floor(i / blocks.length);
      const perim = slot / 28;
      let tx = b.cx;
      let ty = b.cy;
      if (perim < 0.25) {
        tx = b.cx - b.w * 0.5 + (perim / 0.25) * b.w;
        ty = b.cy - b.h * 0.5;
      } else if (perim < 0.5) {
        tx = b.cx + b.w * 0.5;
        ty = b.cy - b.h * 0.5 + ((perim - 0.25) / 0.25) * b.h;
      } else if (perim < 0.75) {
        tx = b.cx + b.w * 0.5 - ((perim - 0.5) / 0.25) * b.w;
        ty = b.cy + b.h * 0.5;
      } else {
        tx = b.cx - b.w * 0.5;
        ty = b.cy + b.h * 0.5 - ((perim - 0.75) / 0.25) * b.h;
      }
      targets.push({
        tx,
        ty,
        glyph: slot % 3 === 0 ? "#" : "=",
        accent: slot % 7 === 0,
      });
    }
  } else {
    // 04 Verification: Octagonal shield perimeter + inner checkmark
    const shieldCount = 60;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (i < shieldCount) {
        const p = i / shieldCount;
        let tx = 0.5;
        let ty = 0.5;
        if (p < 0.25) {
          const u = p / 0.25;
          tx = 0.24 + u * 0.52;
          ty = 0.16;
        } else if (p < 0.5) {
          const u = (p - 0.25) / 0.25;
          tx = 0.76 - u * 0.04;
          ty = 0.16 + u * 0.42;
        } else if (p < 0.75) {
          const u = (p - 0.5) / 0.25;
          tx = 0.72 - u * 0.22;
          ty = 0.58 + u * 0.28;
        } else {
          const u = (p - 0.75) / 0.25;
          tx = 0.5 - u * 0.26;
          ty = 0.86 - u * 0.7;
        }
        targets.push({
          tx,
          ty,
          glyph: i % 2 === 0 ? "/" : "+",
          accent: i % 5 === 0,
        });
      } else {
        // Checkmark path inside shield
        const u = (i - shieldCount) / (PARTICLE_COUNT - shieldCount - 1);
        let tx = 0.36;
        let ty = 0.5;
        if (u < 0.38) {
          const k = u / 0.38;
          tx = 0.35 + k * 0.11;
          ty = 0.5 + k * 0.12;
        } else {
          const k = (u - 0.38) / 0.62;
          tx = 0.46 + k * 0.2;
          ty = 0.62 - k * 0.25;
        }
        targets.push({
          tx,
          ty,
          glyph: "V",
          accent: true,
        });
      }
    }
  }

  return targets;
}

const STEP_CACHE = [0, 1, 2, 3].map(computeStepTargets);

/**
 * Generative ASCII / particle canvas morphing smoothly between architectural grid,
 * node dependency graph, wireframe prototyping blocks, and verification shield matrix.
 */
export default function WorkflowCanvas({ activeStep }: WorkflowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stepRef = useRef(activeStep);
  const reduce = useReducedMotionPreference();

  stepRef.current = activeStep;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const initial = STEP_CACHE[Math.max(0, Math.min(3, stepRef.current))];
    const particles = initial.map((t) => ({
      x: t.tx,
      y: t.ty,
      glyph: t.glyph,
      accent: t.accent,
    }));

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 420;
      height = canvas.clientHeight || 260;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      if (width <= 0 || height <= 0) return;
      const step = Math.max(0, Math.min(3, stepRef.current));
      const targets = STEP_CACHE[step];
      const t = reduce ? 0 : now * 0.0014;

      ctx.fillStyle = "#161813";
      ctx.fillRect(0, 0, width, height);

      // Subtle dark dot lattice
      ctx.fillStyle = "rgba(244, 244, 240, 0.08)";
      for (let gx = 20; gx < width; gx += 26) {
        for (let gy = 20; gy < height; gy += 26) {
          ctx.fillRect(gx, gy, 1.2, 1.2);
        }
      }

      // Lerp particles toward target formation
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];
        const target = targets[i];
        if (reduce) {
          p.x = target.tx;
          p.y = target.ty;
        } else {
          p.x += (target.tx - p.x) * 0.11;
          p.y += (target.ty - p.y) * 0.11;
        }
        p.glyph = target.glyph;
        p.accent = target.accent;
      }

      // Connecting structural vectors between nearby nodes
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = "rgba(178, 199, 58, 0.22)";
      ctx.beginPath();
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const a = particles[i];
        const b = particles[(i + 1) % PARTICLE_COUNT];
        const dx = (a.x - b.x) * width;
        const dy = (a.y - b.y) * height;
        if (dx * dx + dy * dy < 6400) {
          ctx.moveTo(a.x * width, a.y * height);
          ctx.lineTo(b.x * width, b.y * height);
        }
      }
      ctx.stroke();

      // Render glyphs
      ctx.font = '600 12px "JetBrains Mono", "Geist Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];
        const jitterX = reduce ? 0 : Math.sin(t + i * 0.4) * 1.6;
        const jitterY = reduce ? 0 : Math.cos(t * 1.1 + i * 0.3) * 1.6;
        const px = p.x * width + jitterX;
        const py = p.y * height + jitterY;

        if (p.accent) {
          ctx.fillStyle = "#D2FF00";
        } else {
          ctx.fillStyle = "rgba(244, 244, 240, 0.78)";
        }
        ctx.fillText(p.glyph, px, py);
      }
    };

    const loop = (now: number) => {
      if (isVisible) {
        draw(now);
        if (!reduce) {
          rafId = requestAnimationFrame(loop);
        } else {
          rafId = 0;
        }
      } else {
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
        if (isVisible && !rafId) {
          rafId = requestAnimationFrame(loop);
        } else if (!isVisible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(canvas);

    resize();
    rafId = requestAnimationFrame(loop);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
    };
  }, [reduce]);

  const safeStep = Math.max(0, Math.min(3, activeStep));

  return (
    <div className="workflow-canvas-shell">
      <div className="workflow-canvas-bar micro">
        <span>{STEP_LABELS[safeStep]}</span>
        <span className="workflow-canvas-status">ACTIVE</span>
      </div>
      <canvas ref={canvasRef} className="workflow-canvas" aria-hidden="true" />
    </div>
  );
}
