"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus } from "@phosphor-icons/react";
import WorkflowCanvas from "./WorkflowCanvas";
import WorkflowDiagram from "./WorkflowDiagram";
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
 * Sticky split-screen engineering workflow:
 * - Left column stays pinned with live step indicator (`01`..`04`)
 * - Right column pairs the generative morphing canvas with interactive numbered rows
 */
export default function PracticeSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduce) return;

    const rows = Array.from(section.querySelectorAll<HTMLElement>(".process-row"));
    if (!rows.length) return;

    const triggers = rows.map((row, idx) =>
      ScrollTrigger.create({
        trigger: row,
        start: "top 58%",
        end: "bottom 42%",
        onEnter: () => setActiveStep(idx),
        onEnterBack: () => setActiveStep(idx),
      })
    );

    return () => {
      triggers.forEach((st) => st.kill());
    };
  }, [reduce]);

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
            <span className="workflow-indicator-num">
              {String(activeStep + 1).padStart(2, "0")}
            </span>
            <div className="workflow-indicator-meta">
              <span className="micro">ACTIVE STAGE // 04</span>
              <strong>{activeTitle}</strong>
            </div>
          </div>
        </div>

        <div className="practice-right-col">
          <WorkflowCanvas activeStep={activeStep} />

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
    </section>
  );
}
