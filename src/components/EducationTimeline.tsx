"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { education } from "../mock";
import useReducedMotionPreference from "./motion/useReducedMotionPreference";

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 07 — My Education (Horizontal Editorial Sweep):
 * - Heading wipes in horizontally left-to-right
 * - Connecting timeline spine draws cleanly via scaleY scrubbed to scroll
 * - Each entry alternates/sequences horizontally (left title/institution vs right details/dates)
 */
export default function EducationTimeline() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const progressLineRef = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const section = sectionRef.current;
    const line = progressLineRef.current;
    const heading = headingRef.current;
    if (!section || !line) return;

    const nodes = Array.from(section.querySelectorAll<HTMLElement>(".edu-node"));
    const items = Array.from(section.querySelectorAll<HTMLElement>(".edu-item"));

    if (reduce) {
      if (heading) {
        heading.style.clipPath = "inset(0 0% 0 0)";
        heading.style.opacity = "1";
        heading.style.transform = "none";
      }
      line.style.transform = "scaleY(1)";
      nodes.forEach((n) => n.classList.add("is-lit"));
      items.forEach((el) => {
        el.querySelectorAll<HTMLElement>(".edu-left-col, .edu-right-col").forEach((col) => {
          col.style.opacity = "1";
          col.style.transform = "none";
        });
      });
      return;
    }

    const ctx = gsap.context(() => {
      if (heading) {
        gsap.fromTo(
          heading,
          { clipPath: "inset(0 100% 0 0)", x: -36, opacity: 0 },
          {
            clipPath: "inset(0 0% 0 0)",
            x: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power4.out",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              once: true,
            },
          }
        );
      }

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
            scrub: 0.5,
          },
        }
      );

      items.forEach((item, idx) => {
        const node = nodes[idx];
        const leftCol = item.querySelector<HTMLElement>(".edu-left-col");
        const rightCol = item.querySelector<HTMLElement>(".edu-right-col");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: item,
            start: "top 80%",
            onEnter: () => node?.classList.add("is-lit"),
            onLeaveBack: () => node?.classList.remove("is-lit"),
          },
        });

        if (leftCol) {
          tl.fromTo(
            leftCol,
            { x: -45, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.65, ease: "power3.out" },
            0
          );
        }
        if (rightCol) {
          tl.fromTo(
            rightCol,
            { x: 45, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.65, ease: "power3.out" },
            0.08
          );
        }
      });
    }, section);

    return () => ctx.revert();
  }, [reduce]);

  return (
    <section id="education" ref={sectionRef} className="education-section section-space">
      <div className="shell split-section">
        <div ref={headingRef} className="split-heading">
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
                  <div className="edu-split-row">
                    <div className="edu-left-col">
                      <h3>{edu.degree}</h3>
                      <strong>{edu.institution}</strong>
                    </div>
                    <div className="edu-right-col">
                      <div className="edu-card-top">
                        <span className="micro">{edu.period}</span>
                        <span className="edu-step micro">0{index + 1}</span>
                      </div>
                      <p>{edu.description}</p>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
