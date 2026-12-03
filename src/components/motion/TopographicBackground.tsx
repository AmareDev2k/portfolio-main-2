"use client";

import { useEffect, useRef } from "react";

interface TopographicBackgroundProps {
  /** Hex color of the contour lines */
  lineColor?: string;
  /** Line opacity from 0 to 1 */
  opacity?: number;
  /** Animation speed (higher = faster morphing) */
  speed?: number;
  /** Zoom level of the terrain (lower = larger, smoother loops) */
  scale?: number;
  /** Number of contour elevation rings */
  lines?: number;
  /** Line thickness in pixels */
  lineWidth?: number;
  /** Positioning mode: fixed full-viewport or absolute within a section */
  position?: "fixed" | "absolute";
  /** Enable subtle cursor-reactive ripple field */
  interactive?: boolean;
  /** Additional Tailwind / CSS classes */
  className?: string;
}

const GLOBAL_TIME_ORIGIN =
  typeof performance !== "undefined" ? performance.now() : 0;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  #extension GL_OES_standard_derivatives : enable
  precision highp float;

  uniform vec2 u_canvasOffset;
  uniform float u_viewportHeight;
  uniform float u_time;
  uniform float u_scroll;
  uniform float u_scale;
  uniform float u_lines;
  uniform float u_lineWidth;
  uniform float u_opacity;
  uniform vec3 u_lineColor;
  uniform vec2 u_mouseUv;
  uniform float u_mouseStrength;

  // 3D Simplex Noise
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod289(i);
    vec4 p = permute(permute(permute(
               i.z + vec4(0.0, i1.z, i2.z, 1.0))
             + i.y + vec4(0.0, i1.y, i2.y, 1.0))
             + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  void main() {
    vec2 screenFrag = gl_FragCoord.xy + u_canvasOffset;
    vec2 uv = screenFrag / max(u_viewportHeight, 1.0);
    uv.y -= u_scroll * 0.00035;

    float rippleLift = 0.0;
    if (u_mouseStrength > 0.001) {
      vec2 mouseTarget = u_mouseUv;
      mouseTarget.y -= u_scroll * 0.00035;
      vec2 delta = uv - mouseTarget;
      float d = length(delta);
      float influence = exp(-d * 5.2) * u_mouseStrength;
      uv += normalize(delta + vec2(0.0001)) * influence * 0.032;
      rippleLift = sin(d * 24.0 - u_time * 18.0) * influence * 0.14;
    }

    // Two-octave noise for smooth organic contour shapes
    float n = snoise(vec3(uv * u_scale, u_time));
    n += 0.22 * snoise(vec3(uv * u_scale * 2.0 + 3.7, u_time * 0.7));
    n += rippleLift;

    // Convert noise elevation into crisp 1px contour rings
    float v = n * u_lines;
    float dist = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 0.0001);
    float alpha = (1.0 - smoothstep(0.0, u_lineWidth, dist)) * u_opacity;

    gl_FragColor = vec4(u_lineColor * alpha, alpha);
  }
`;

export default function TopographicBackground({
  lineColor = "#69734c",
  opacity = 0.28,
  speed = 0.027,
  scale = 1.15,
  lines = 7.5,
  lineWidth = 1.2,
  position = "fixed",
  interactive = false,
  className = "",
}: TopographicBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return;

    if (!gl.getExtension("OES_standard_derivatives")) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);
    canvas.dataset.ready = "true";

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uCanvasOffset = gl.getUniformLocation(program, "u_canvasOffset");
    const uViewportHeight = gl.getUniformLocation(program, "u_viewportHeight");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uScroll = gl.getUniformLocation(program, "u_scroll");
    const uScale = gl.getUniformLocation(program, "u_scale");
    const uLines = gl.getUniformLocation(program, "u_lines");
    const uLineWidth = gl.getUniformLocation(program, "u_lineWidth");
    const uOpacity = gl.getUniformLocation(program, "u_opacity");
    const uLineColor = gl.getUniformLocation(program, "u_lineColor");
    const uMouseUv = gl.getUniformLocation(program, "u_mouseUv");
    const uMouseStrength = gl.getUniformLocation(program, "u_mouseStrength");

    const [r, g, b] = hexToRgb(lineColor);
    gl.uniform1f(uScale, scale);
    gl.uniform1f(uLines, lines);
    gl.uniform1f(uLineWidth, lineWidth);
    gl.uniform1f(uOpacity, opacity);
    gl.uniform3f(uLineColor, r, g, b);
    gl.uniform2f(uMouseUv, 0.5, 0.5);
    gl.uniform1f(uMouseStrength, 0);

    let dpr = 1;
    let targetMouseX = window.innerWidth * 0.5;
    let targetMouseY = window.innerHeight * 0.5;
    let curMouseX = targetMouseX;
    let curMouseY = targetMouseY;
    let targetStrength = 0;
    let curStrength = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const targetWidth =
        position === "absolute"
          ? canvas.clientWidth || window.innerWidth
          : window.innerWidth;
      const targetHeight =
        position === "absolute"
          ? canvas.clientHeight || window.innerHeight
          : window.innerHeight;
      canvas.width = Math.max(1, Math.floor(targetWidth * dpr));
      canvas.height = Math.max(1, Math.floor(targetHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uViewportHeight, window.innerHeight * dpr);
      startLoop();
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined" && position === "absolute"
        ? new ResizeObserver(resize)
        : null;
    if (resizeObserver) {
      resizeObserver.observe(canvas);
    }
    window.addEventListener("resize", resize);

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = mediaQuery.matches;

    let rafId = 0;
    let isVisible = true;

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || prefersReducedMotion || e.pointerType !== "mouse") return;
      targetMouseX = e.clientX;
      targetMouseY = e.clientY;
      targetStrength = 1;
    };

    const onPointerLeave = () => {
      targetStrength = 0;
    };

    if (interactive) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("mouseleave", onPointerLeave);
    }

    const drawFrame = (now: number) => {
      const elapsed = prefersReducedMotion
        ? 0
        : ((now - GLOBAL_TIME_ORIGIN) / 1000) * speed;

      if (interactive && !prefersReducedMotion) {
        curMouseX += (targetMouseX - curMouseX) * 0.12;
        curMouseY += (targetMouseY - curMouseY) * 0.12;
        curStrength += (targetStrength - curStrength) * 0.08;
        targetStrength *= 0.96;

        const vhPx = Math.max(window.innerHeight * dpr, 1);
        gl.uniform2f(
          uMouseUv,
          (curMouseX * dpr) / vhPx,
          ((window.innerHeight - curMouseY) * dpr) / vhPx
        );
        gl.uniform1f(uMouseStrength, curStrength);
      } else {
        gl.uniform1f(uMouseStrength, 0);
      }

      if (position === "absolute" && !prefersReducedMotion) {
        const rect = canvas.getBoundingClientRect();
        gl.uniform2f(
          uCanvasOffset,
          rect.left * dpr,
          (window.innerHeight - rect.bottom) * dpr
        );
      } else {
        gl.uniform2f(uCanvasOffset, 0, 0);
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uScroll, prefersReducedMotion ? 0 : window.scrollY);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    let lastDraw = -Infinity;
    const render = (now: number) => {
      if (prefersReducedMotion || now - lastDraw >= 32) {
        drawFrame(now);
        lastDraw = now;
      }
      if (!prefersReducedMotion && isVisible) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId && isVisible) {
        rafId = requestAnimationFrame(render);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 }
    );
    observer.observe(canvas);

    const onMotionChange = () => {
      prefersReducedMotion = mediaQuery.matches;
      if (prefersReducedMotion && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        drawFrame(performance.now());
      } else if (!prefersReducedMotion) {
        startLoop();
      }
    };
    mediaQuery.addEventListener("change", onMotionChange);

    resize();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver?.disconnect();
      mediaQuery.removeEventListener("change", onMotionChange);
      window.removeEventListener("resize", resize);
      if (interactive) {
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("mouseleave", onPointerLeave);
      }
      delete canvas.dataset.ready;
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [lineColor, opacity, speed, scale, lines, lineWidth, position, interactive]);

  const positionClass =
    position === "absolute" ? "absolute inset-0 z-0" : "fixed inset-0 -z-10";

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ color: lineColor, "--contour-opacity": opacity } as import("react").CSSProperties}
      className={`pointer-events-none ${positionClass} h-full w-full ${className}`}
    />
  );
}
