"use client";

import { useEffect, useRef, type ReactNode, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from "react";
import gsap from "gsap";
import useReducedMotionPreference from "./useReducedMotionPreference";

interface MagneticBaseProps {
  children: ReactNode;
  strength?: number;
  className?: string;
  cursorLabel?: string;
}

type MagneticButtonProps = MagneticBaseProps &
  (
    | ({ as?: "button" } & ButtonHTMLAttributes<HTMLButtonElement>)
    | ({ as: "a" } & AnchorHTMLAttributes<HTMLAnchorElement>)
  );

/**
 * Physics-driven magnetic CTA wrapper using GSAP quickTo outside React state.
 * Falls back cleanly on touch devices and prefers-reduced-motion.
 */
export default function MagneticButton({
  as = "button",
  children,
  strength = 0.36,
  className = "",
  cursorLabel,
  ...rest
}: MagneticButtonProps) {
  const elRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const el = elRef.current;
    const inner = innerRef.current;
    if (!el || reduce) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
    const innerXTo = inner ? gsap.quickTo(inner, "x", { duration: 0.35, ease: "power3.out" }) : null;
    const innerYTo = inner ? gsap.quickTo(inner, "y", { duration: 0.35, ease: "power3.out" }) : null;

    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width * 0.5);
      const dy = e.clientY - (rect.top + rect.height * 0.5);
      xTo(dx * strength);
      yTo(dy * strength);
      innerXTo?.(dx * strength * 0.45);
      innerYTo?.(dy * strength * 0.45);
    };

    const handleLeave = () => {
      xTo(0);
      yTo(0);
      innerXTo?.(0);
      innerYTo?.(0);
    };

    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", handleLeave);

    return () => {
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
    };
  }, [strength, reduce]);

  const dataAttrs = cursorLabel
    ? { "data-cursor": "badge", "data-cursor-label": cursorLabel }
    : { "data-cursor": "interactive" };

  if (as === "a") {
    const anchorProps = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        className={`magnetic-btn ${className}`}
        {...dataAttrs}
        {...anchorProps}
      >
        <span ref={innerRef} className="magnetic-btn-inner">
          {children}
        </span>
      </a>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      className={`magnetic-btn ${className}`}
      {...dataAttrs}
      {...buttonProps}
    >
      <span ref={innerRef} className="magnetic-btn-inner">
        {children}
      </span>
    </button>
  );
}
