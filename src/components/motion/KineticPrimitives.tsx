"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useInView } from "framer-motion";
import useReducedMotionPreference from "@/components/motion/useReducedMotionPreference";

gsap.registerPlugin(ScrollTrigger);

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

interface TraceLineProps {
  className?: string;
}

/**
 * Draws the wavy section divider smoothly from 0% to 100% on scroll,
 * including elements near the bottom of the document (such as Footer).
 */
export function TraceLine({ className = "" }: TraceLineProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const activePathRef = useRef<SVGPathElement>(null);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const wrap = wrapRef.current;
    const path = activePathRef.current;
    if (!wrap || !path) return;

    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;

    if (reduce) {
      path.style.strokeDashoffset = "0";
      return;
    }

    path.style.strokeDashoffset = `${length}`;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        path,
        { strokeDashoffset: length },
        {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top 95%",
            end: () => {
              const docH = document.documentElement.scrollHeight;
              const winH = window.innerHeight;
              const absTop = wrap.getBoundingClientRect().top + window.scrollY;
              const naturalEnd = absTop - winH * 0.56;
              const maxScroll = Math.max(1, docH - winH);
              const targetScroll = Math.min(maxScroll - 12, naturalEnd);
              const startScroll = absTop - winH * 0.95;
              const dist = Math.max(90, targetScroll - startScroll);
              return `+=${Math.round(dist)}`;
            },
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        }
      );
    }, wrap);

    return () => ctx.revert();
  }, [reduce]);

  return (
    <div ref={wrapRef} className={`pointer-events-none ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1200 40" className="h-6 w-full" fill="none">
        <path
          d="M0 20 H1200"
          stroke="currentColor"
          opacity=".25"
          strokeWidth="1"
        />
        <path
          ref={activePathRef}
          d="M0 20 C 260 6, 420 34, 640 20 C 860 6, 1020 32, 1200 20"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
