"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import useReducedMotionPreference from "@/components/motion/useReducedMotionPreference";

export const EDITORIAL_EASE: [number, number, number, number] = [0.65, 0.05, 0, 1];

interface RevealMaskProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Masked clip-path reveal tuned to a sharp 0.75s cubic-bezier(0.65, 0.05, 0, 1) curve.
 */
export function RevealMask({
  children,
  delay = 0,
  className = "",
}: RevealMaskProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionPreference();
  const inView = useInView(ref, { once: true, amount: "some" });

  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 26, clipPath: "inset(0 0 100% 0)" }}
        animate={
          inView || reduce
            ? { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }
            : { opacity: 0, y: 26, clipPath: "inset(0 0 100% 0)" }
        }
        transition={{ duration: reduce ? 0 : 0.75, delay: reduce ? 0 : delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface VelocityTickerProps {
  items: string[];
  baseSpeed?: number;
  className?: string;
  itemClassName?: string;
}

/**
 * Infinite horizontal marquee whose pace & direction react smoothly to scroll velocity.
 */
export function VelocityTicker({
  items,
  baseSpeed = 3.5,
  className = "",
  itemClassName = "",
}: VelocityTickerProps) {
  const reduce = useReducedMotionPreference();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 45,
    stiffness: 320,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 1.4], {
    clamp: false,
  });
  const direction = useRef(1);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);

  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return;
    const v = velocityFactor.get();
    if (v < -0.1) direction.current = -1;
    else if (v > 0.1) direction.current = 1;

    let moveBy = direction.current * baseSpeed * (delta / 1000);
    moveBy += direction.current * Math.abs(v) * baseSpeed * (delta / 1000);

    let next = baseX.get() - moveBy;
    if (next <= -50) next += 50;
    if (next > 0) next -= 50;
    baseX.set(next);
  });

  const x = useTransform(baseX, (val) => `${val}%`);
  const doubled = [...items, ...items];

  return (
    <div ref={ref} className={`overflow-hidden select-none ${className}`} aria-hidden="true">
      <motion.div
        className="flex w-max items-center whitespace-nowrap will-change-transform"
        style={{ x: reduce ? "0%" : x }}
      >
        {doubled.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className={`inline-flex items-center ${itemClassName}`}
          >
            <span>{item}</span>
            <span className="ticker-mark">✳</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

interface TraceLineProps {
  className?: string;
}

/**
 * Draws the section divider as it enters the viewport.
 */
export function TraceLine({ className = "" }: TraceLineProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionPreference();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 95%", "end 45%"],
  });
  const pathLength = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });

  return (
    <div ref={ref} className={`pointer-events-none ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1200 40" className="h-6 w-full" fill="none">
        <path
          d="M0 20 H1200"
          stroke="currentColor" opacity=".25"
          strokeWidth="1"
        />
        <motion.path
          d="M0 20 C 260 6, 420 34, 640 20 C 860 6, 1020 32, 1200 20"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          style={reduce ? undefined : { pathLength }}
        />
      </svg>
    </div>
  );
}
