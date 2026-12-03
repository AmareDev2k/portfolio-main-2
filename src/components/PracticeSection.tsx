"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus } from "@phosphor-icons/react";
import WorkflowCanvas from "./WorkflowCanvas";
import WorkflowDiagram from "./WorkflowDiagram";
import GitHubActivity from "./GitHubActivity";
import useReducedMotionPreference from "./motion/useReducedMotionPreference";

gsap.registerPlugin(ScrollTrigger);

const workflow = [
  [
    "System design",
    "Claude Opus",
    "I map latency, scaling constraints and failure modes before committing to an architecture. The decisions go into an architecture decision record.",
  ],
  [
    "Repository mapping",
    "Gemini 3 Pro",
    "I trace dependencies across services and check the impact of a change before starting a refactor.",
  ],
  [
    "Prototyping",
    "GitHub Copilot",
    "I scaffold API contracts, schemas and repetitive boilerplate so I can test a working system early.",
  ],
  [
    "Verification",
    "Manual review + Claude",
    "I check authorization boundaries, inspect queries and review cost and performance before merging.",
  ],
];

/**
 * Chapter 05 — How I Work:
 * - Sticky left rail with slot-machine vertical flip on ACTIVE STAGE transitions
 * - Right column generative canvas header sweep + horizontal stage slide-ins (x: 56px -> 0)
 */
export default function PracticeSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const slotNumRef = useRef<HTMLSpanElement | null>(null);
  const slotTitleRef = useRef<HTMLSpanElement | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [sweepKey, setSweepKey] = useState(0);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const rows = Array.from(section.querySelectorAll<HTMLElement>(".process-row"));
    if (!rows.length) return;

    if (reduce) {
      rows.forEach((row) => {
        row.style.opacity = "1";
        row.style.transform = "none";
      });
      return;
    }

    const ctx = gsap.context(() => {
      rows.forEach((row, idx) => {
        // Horizontal stage glide into alignment on scroll focus
        gsap.fromTo(
          row,
          { x: 56, opacity: 0.35 },
          {
            x: 0,
            opacity: 1,
            duration: 0.68,
            ease: "power3.out",
            scrollTrigger: {
              trigger: row,
              start: "top 80%",
              once: true,
            },
          }
        );

        ScrollTrigger.create({
          trigger: row,
          start: "top 58%",
          end: "bottom 42%",
          onEnter: () => setActiveStep(idx),
          onEnterBack: () => setActiveStep(idx),
        });
      });
    }, section);

    return () => ctx.revert();
  }, [reduce]);

  // Slot-machine vertical text flip + canvas header highlight sweep on stage change
  useEffect(() => {
    setSweepKey((k) => k + 1);
    if (reduce) return;

    const targets = [slotNumRef.current, slotTitleRef.current].filter(Boolean);
    if (targets.length) {
      gsap.fromTo(
        targets,
        { yPercent: 105, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.32, stagger: 0.04, ease: "power3.out" }
      );
    }
  }, [activeStep, reduce]);

  const activeTitle = workflow[activeStep]?.[0] ?? workflow[0][0];

  return (
    <section id="workflow" ref={sectionRef} className="practice-section section-space">
      <div className="shell split-section">
        <div className="split-heading">
          <h2>
            How I <em>work.</em>
          </h2>
          <p>From the first architecture sketch to the final code review.</p>

          <div className="workflow-active-indicator" aria-live="polite">
            <span className="workflow-slot-clip">
              <span ref={slotNumRef} className="workflow-indicator-num">
                {String(activeStep + 1).padStart(2, "0")}
              </span>
            </span>
            <div className="workflow-indicator-meta">
              <span className="micro">ACTIVE STAGE // 04</span>
              <span className="workflow-slot-clip">
                <strong ref={slotTitleRef} className="workflow-slot-title">
                  {activeTitle}
                </strong>
              </span>
            </div>
          </div>
        </div>

        <div className="practice-right-col">
          <div className="workflow-canvas-sweep-wrap">
            <WorkflowCanvas activeStep={activeStep} />
            <div key={sweepKey} className="workflow-header-sweep" aria-hidden="true" />
          </div>

          <div className="process-list">
            {workflow.map(([title, model, description], index) => {
              const isActive = index === activeStep;
              return (
                <article
                  key={title}
                  className={`process-row${isActive ? " is-active" : ""}`}
                  onMouseEnter={() => setActiveStep(index)}
                  onFocus={() => setActiveStep(index)}
                  onClick={() => setActiveStep(index)}
                  data-cursor="interactive"
                >
                  <span className="process-number-badge" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <span className="micro">{model}</span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </article>
              );
            })}
            <details className="workflow-detail">
              <summary data-cursor="interactive">
                View engineering workflow <Plus aria-hidden="true" />
              </summary>
              <WorkflowDiagram />
            </details>
          </div>
        </div>
      </div>
      <GitHubActivity />
    </section>
  );
}
