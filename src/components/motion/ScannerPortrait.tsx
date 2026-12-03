"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "@phosphor-icons/react";
import { personalInfo } from "../../mock";
import TopographicBackground from "./TopographicBackground";
import useReducedMotionPreference from "./useReducedMotionPreference";

gsap.registerPlugin(ScrollTrigger);

const STATEMENT_LINE_1 = ["Strong", "systems."];
const STATEMENT_LINE_2 = ["Thoughtful", "interfaces."];

/**
 * Scroll-pinned About section (< 768px falls back to unpinned clean reveals)
 * with a monochrome portrait reveal and word-by-word statement.
 */
export default function ScannerPortrait() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const scanLineRef = useRef<HTMLDivElement | null>(null);
  const scanGlowRef = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const words = Array.from(section.querySelectorAll<HTMLElement>(".kinetic-word"));
    if (reduce) {
      words.forEach((w) => {
        w.style.opacity = "1";
      });
      return;
    }

    const mm = gsap.matchMedia();

    // Desktop (>= 768px): brief scroll-pinned narrative and kinetic word highlight
    mm.add("(min-width: 768px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=115%",
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
        },
      });

      if (scanLineRef.current) {
        tl.fromTo(
          scanLineRef.current,
          { yPercent: 0, opacity: 0.95 },
          { yPercent: 100, opacity: 1, ease: "none", duration: 1 },
          0
        );
      }
      if (scanGlowRef.current) {
        tl.fromTo(
          scanGlowRef.current,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", ease: "none", duration: 1 },
          0
        );
      }

      if (words.length > 0) {
        tl.fromTo(
          words,
          { opacity: 0.2 },
          {
            opacity: 1,
            stagger: 0.18,
            duration: 0.35,
            ease: "power1.out",
          },
          0.05
        );
      }

      return () => {
        tl.kill();
      };
    });

    // Mobile (< 768px): non-pinned scroll-triggered fade fallback
    mm.add("(max-width: 767px)", () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          words,
          { opacity: 0.25 },
          {
            opacity: 1,
            stagger: 0.1,
            duration: 0.55,
            ease: "power2.out",
            scrollTrigger: {
              trigger: section,
              start: "top 75%",
              once: true,
            },
          }
        );
      }, section);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [reduce]);

  return (
    <section id="about" ref={sectionRef} className="about-section section-space">
      <TopographicBackground position="absolute" lineColor="#b4b8a5" opacity={0.16} lines={8} />
      <div className="shell about-stage">
        <div className="about-grid">
          <div className="scanner-column">
            <div className="scanner-frame">
              <span className="hud-bracket hud-tl" aria-hidden="true" />
              <span className="hud-bracket hud-tr" aria-hidden="true" />
              <span className="hud-bracket hud-bl" aria-hidden="true" />
              <span className="hud-bracket hud-br" aria-hidden="true" />

              <img
                src={personalInfo.portrait}
                alt="High-contrast monochrome portrait of Aravinda Amarasingha"
                className="scanner-portrait-base"
                width={1254}
                height={1254}
                loading="lazy"
              />

              <div ref={scanGlowRef} className="scanner-revealed-layer" aria-hidden="true">
                <img
                  src={personalInfo.portrait}
                  alt=""
                  className="scanner-portrait-active"
                  width={1254}
                  height={1254}
                  loading="lazy"
                />
              </div>

              {!reduce && (
                <div className="scanner-beam-track" aria-hidden="true">
                  <div ref={scanLineRef} className="scanner-beam" />
                </div>
              )}
            </div>
          </div>

          <div className="about-copy-column">
            <span className="eyebrow">
              <span className="short-rule" /> About me
            </span>

            <h2 className="about-kinetic-statement">
              <span className="statement-line">
                {STATEMENT_LINE_1.map((word, idx) => (
                  <span key={word}>
                    <span className="kinetic-word">{word}</span>
                    {idx < STATEMENT_LINE_1.length - 1 ? " " : ""}
                  </span>
                ))}
              </span>
              <br />
              <span className="statement-line">
                {STATEMENT_LINE_2.map((word, idx) => (
                  <span key={word}>
                    <span className="kinetic-word">{idx === 1 ? <em>{word}</em> : word}</span>
                    {idx < STATEMENT_LINE_2.length - 1 ? " " : ""}
                  </span>
                ))}
              </span>
            </h2>

            <div className="about-bottom-copy">
              <p>
                I’m a software engineer working with Java, relational databases and React. I care about the response
                time of an API as much as the feedback someone gets when they press a button.
              </p>

              <div className="about-signature-row">
                <span className="about-signature" aria-hidden="true">
                  Aravinda A.
                </span>
                <div className="about-links">
                  <a
                    className="line-link"
                    href={personalInfo.github}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="interactive"
                  >
                    GitHub <ArrowUpRight aria-hidden="true" />
                  </a>
                  <a
                    className="line-link"
                    href={personalInfo.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="interactive"
                  >
                    LinkedIn <ArrowUpRight aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
