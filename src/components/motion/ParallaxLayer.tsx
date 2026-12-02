"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import useReducedMotionPreference from "@/components/motion/useReducedMotionPreference";

interface ParallaxLayerProps {
  children?: ReactNode;
  /**
   * Vertical travel in px across the element's pass through the viewport.
   * Positive values drift down relative to scroll (feels farther away);
   * negative values drift up (feels closer).
   */
  distance?: number;
  className?: string;
}

/** Wrap content to give it a depth offset while it scrolls through the viewport. */
export default function ParallaxLayer({
  children,
  distance = 80,
  className = "",
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionPreference();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ y: reduce ? 0 : y }}
    >
      {children}
    </motion.div>
  );
}
