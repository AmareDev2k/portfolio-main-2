"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import useReducedMotionPreference from "./useReducedMotionPreference";

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  { id: "home", num: "01", axis: "↓", label: "Hero" },
  { id: "portfolio", num: "02", axis: "→", label: "Work" },
  { id: "more-projects", num: "03", axis: "↓", label: "Archive" },
  { id: "about", num: "04", axis: "↓", label: "About" },
  { id: "workflow", num: "05", axis: "↓", label: "Process" },
  { id: "services", num: "06", axis: "↓", label: "Stack" },
  { id: "education", num: "07", axis: "↓", label: "Education" },
  { id: "contact", num: "08", axis: "↓", label: "Contact" },
] as const;

/**
 * Minimal, non-intrusive vertical chapter HUD along the right edge on desktop (>= 1024px)
 * displaying the active chapter index (01-08) and directional flow cue (↓ vertical / → horizontal).
 */
export default function ChapterHud() {
  const [activeIndex, setActiveIndex] = useState(0);
  const barRef = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    if (reduce) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const updateHud = () => {
        const focalY = window.innerHeight * 0.45;
        let resolvedIdx = 0;

        for (let i = 0; i < CHAPTERS.length; i++) {
          const el = document.getElementById(CHAPTERS[i].id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= focalY) {
            resolvedIdx = i;
          }
          if (rect.top <= focalY && rect.bottom >= focalY) {
            resolvedIdx = i;
            break;
          }
        }

        setActiveIndex((prev) => (prev === resolvedIdx ? prev : resolvedIdx));
      };

      const progressSt = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          if (barRef.current) {
            barRef.current.style.transform = `scaleY(${self.progress.toFixed(4)})`;
          }
          updateHud();
        },
        onRefresh: updateHud,
      });

      updateHud();

      return () => {
        progressSt.kill();
      };
    });

    return () => mm.revert();
  }, [reduce]);

  if (reduce) return null;

  const current = CHAPTERS[activeIndex] ?? CHAPTERS[0];

  return (
    <aside className="chapter-hud" aria-hidden="true">
      <span className="chapter-hud-num micro">{current.num}</span>
      <div className="chapter-hud-track">
        <div ref={barRef} className="chapter-hud-fill" />
      </div>
      <span className="chapter-hud-axis micro">{current.axis}</span>
      <span className="chapter-hud-total micro">08</span>
    </aside>
  );
}
