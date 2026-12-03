"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { education } from "../mock";
import useReducedMotionPreference from "./motion/useReducedMotionPreference";

gsap.registerPlugin(ScrollTrigger);

/**
 * Vertical education timeline with a GSAP ScrollTrigger neon-lime progress
 * spine that draws downward, lighting up each institution milestone node.
 */
export default function EducationTimeline() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressLineRef = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const section = sectionRef.current;
    const line = progressLineRef.current;
    if (!section || !line) return;

    const nodes = Array.from(section.querySelectorAll<HTMLElement>(".edu-node"));
    const cards = Array.from(section.querySelectorAll<HTMLElement>(".edu-card"));

    if (reduce) {
      line.style.transform = "scaleY(1)";
      nodes.forEach((n) => n.classList.add("is-lit"));
      cards.forEach((c) => {
        c.style.opacity = "1";
        c.style.transform = "none";
      });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".edu-timeline",
            start: "top 72%",
            end: "bottom 68%",
            scrub: 0.4,
          },
        }
      );

      cards.forEach((card, idx) => {
        const node = nodes[idx];
        gsap.fromTo(
          card,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            delay: idx * 0.06,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 78%",
              onEnter: () => node?.classList.add("is-lit"),
              onLeaveBack: () => node?.classList.remove("is-lit"),
            },
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, [reduce]);

  return (
    <section id="education" ref={sectionRef} className="education-section section-space">
      <div className="shell split-section">
        <div className="split-heading">
          <h2>
            My <em>education.</em>
          </h2>
          <p>Formal computer engineering foundations, systems fundamentals and technical communication.</p>
        </div>

        <div className="edu-timeline">
          <div className="edu-spine-track" aria-hidden="true">
            <div ref={progressLineRef} className="edu-spine-fill" />
          </div>

          <ol className="edu-list">
            {education.map((edu, index) => (
              <li key={edu.id} className="edu-item">
                <span className="edu-node" aria-hidden="true">
                  <span className="edu-node-core" />
                </span>
                <article className="edu-card education-row">
                  <div className="edu-card-top">
                    <span className="micro">{edu.period}</span>
                    <span className="edu-step micro">0{index + 1}</span>
                  </div>
                  <h3>{edu.degree}</h3>
                  <strong>{edu.institution}</strong>
                  <p>{edu.description}</p>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
