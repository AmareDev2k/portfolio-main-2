"use client";

import { useEffect, useRef } from "react";
import useReducedMotionPreference from "./useReducedMotionPreference";

/**
 * Desktop-only contextual cursor with lagging outer ring, magnetic link snap feel,
 * and 72px circular contextual badge (`VIEW`, `EXPLORE`, `READ`, `DRAG`).
 * Zero React state updates on pointer moves for 60fps performance.
 */
export default function CustomCursor() {
  const reduce = useReducedMotionPreference();
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const isDesktop = () =>
      window.innerWidth >= 768 && window.matchMedia("(pointer: fine)").matches;

    if (reduce || !isDesktop()) {
      document.documentElement.classList.remove("has-custom-cursor");
      return;
    }

    const dot = dotRef.current;
    const ring = ringRef.current;
    const labelEl = labelRef.current;
    if (!dot || !ring || !labelEl) return;

    document.documentElement.classList.add("has-custom-cursor");

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let rafId = 0;

    const updateMode = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;
      const badgeTarget = target.closest<HTMLElement>("[data-cursor='badge']");
      if (badgeTarget) {
        const text = badgeTarget.dataset.cursorLabel || "VIEW";
        const tone = badgeTarget.dataset.cursorTone || "lime";
        if (labelEl.textContent !== text) labelEl.textContent = text;
        ring.dataset.mode = "badge";
        ring.dataset.tone = tone;
        dot.dataset.mode = "badge";
        return;
      }

      const interactiveTarget = target.closest<HTMLElement>(
        "a, button, summary, input, textarea, [role='button'], [data-cursor='interactive']"
      );
      if (interactiveTarget) {
        ring.dataset.mode = "interactive";
        ring.dataset.tone = "lime";
        dot.dataset.mode = "interactive";
        if (labelEl.textContent !== "") labelEl.textContent = "";
        return;
      }

      ring.dataset.mode = "default";
      ring.dataset.tone = "lime";
      dot.dataset.mode = "default";
      if (labelEl.textContent !== "") labelEl.textContent = "";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        ringX = targetX;
        ringY = targetY;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      updateMode(e.target);
    };

    const onPointerLeave = () => {
      visible = false;
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };

    let frameCount = 0;
    const tick = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

      // Refresh hover target periodically when page scrolls underneath a stationary cursor
      if (visible && ++frameCount % 6 === 0) {
        updateMode(document.elementFromPoint(targetX, targetY));
      }

      rafId = requestAnimationFrame(tick);
    };

    const onResize = () => {
      if (!isDesktop()) {
        document.documentElement.classList.remove("has-custom-cursor");
        onPointerLeave();
      } else {
        document.documentElement.classList.add("has-custom-cursor");
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("resize", onResize);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
    };
  }, [reduce]);

  if (reduce) return null;

  return (
    <div className="custom-cursor-layer" aria-hidden="true">
      <div ref={ringRef} className="cursor-ring" data-mode="default" data-tone="lime">
        <span ref={labelRef} className="cursor-badge-label" />
      </div>
      <div ref={dotRef} className="cursor-dot" data-mode="default" />
    </div>
  );
}
