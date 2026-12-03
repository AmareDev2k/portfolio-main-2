"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "@phosphor-icons/react";
import { personalInfo } from "../../mock";
import TopographicBackground from "./TopographicBackground";
import useReducedMotionPreference from "./useReducedMotionPreference";

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 04 — About Me:
 * - Left monochrome portrait reveals via horizontal left-to-right shutter wipe + scale settle
 * - Right headline reveals line-by-line vertically inside masked wrappers
 * - Bio & links glide horizontally from the right
 * - Signature draws itself via live SVG stroke-dashoffset scrubbed to scroll
 * - Topographic contours drift horizontally across the section
 */
export default function ScannerPortrait() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const shutterRef = useRef<HTMLDivElement | null>(null);
  const portraitImgRef = useRef<HTMLImageElement | null>(null);
  const topoDriftRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const bioGroupRef = useRef<HTMLDivElement | null>(null);
  const sigPathRef = useRef<SVGPathElement | null>(null);
  const sigFlourishRef = useRef<SVGPathElement | null>(null);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const lines = lineRefs.current.filter(Boolean) as HTMLSpanElement[];
    const sigPaths = [sigPathRef.current, sigFlourishRef.current].filter(Boolean) as SVGPathElement[];

    if (reduce) {
      if (shutterRef.current) shutterRef.current.style.clipPath = "inset(0 0% 0 0)";
      if (portraitImgRef.current) portraitImgRef.current.style.transform = "scale(1)";
      lines.forEach((l) => {
        l.style.opacity = "1";
        l.style.transform = "none";
      });
      if (bioGroupRef.current) {
        bioGroupRef.current.style.opacity = "1";
        bioGroupRef.current.style.transform = "none";
      }
      sigPaths.forEach((p) => {
        p.style.strokeDashoffset = "0";
      });
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Horizontal split-shutter wipe + internal image zoom-settle
      if (shutterRef.current) {
        gsap.fromTo(
          shutterRef.current,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              end: "top 24%",
              scrub: 0.85,
            },
          }
        );
      }

      if (portraitImgRef.current) {
        gsap.fromTo(
          portraitImgRef.current,
          { scale: 1.14 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              end: "top 24%",
              scrub: 0.85,
            },
          }
        );
      }

      // 2. Masked vertical line-by-line headline reveal
      if (lines.length) {
        gsap.fromTo(
          lines,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.14,
            ease: "power4.out",
            scrollTrigger: {
              trigger: section,
              start: "top 68%",
              once: true,
            },
          }
        );
      }

      // 3. Bio copy & links glide horizontally from right
      if (bioGroupRef.current) {
        gsap.fromTo(
          bioGroupRef.current,
          { x: 35, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.78,
            ease: "power3.out",
            scrollTrigger: {
              trigger: bioGroupRef.current,
              start: "top 82%",
              once: true,
            },
          }
        );
      }

      // 4. Live SVG signature draw-on scrubbed to scroll
      sigPaths.forEach((path) => {
        const len = path.getTotalLength();
        path.style.strokeDasharray = `${len}`;
        path.style.strokeDashoffset = `${len}`;
        gsap.to(path, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 58%",
            end: "bottom 72%",
            scrub: 0.8,
          },
        });
      });

      // 5. Background topographic contour X-axis shift
      if (topoDriftRef.current) {
        gsap.fromTo(
          topoDriftRef.current,
          { x: -30 },
          {
            x: 30,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, [reduce]);

  return (
    <section id="about" ref={sectionRef} className="about-section section-space">
      <div ref={topoDriftRef} className="about-topo-drift" aria-hidden="true">
        <TopographicBackground position="absolute" lineColor="#b4b8a5" opacity={0.16} lines={8} />
      </div>

      <div className="shell about-stage">
        <div className="about-grid">
          <div className="scanner-column">
            <div ref={shutterRef} className="scanner-frame">
              <span className="hud-bracket hud-tl" aria-hidden="true" />
              <span className="hud-bracket hud-tr" aria-hidden="true" />
              <span className="hud-bracket hud-bl" aria-hidden="true" />
              <span className="hud-bracket hud-br" aria-hidden="true" />

              <img
                ref={portraitImgRef}
                src={personalInfo.portrait}
                alt="High-contrast monochrome portrait of Aravinda Amarasingha"
                className="scanner-portrait-base"
                width={1254}
                height={1254}
                loading="lazy"
              />
            </div>
          </div>

          <div className="about-copy-column">
            <span className="eyebrow">
              <span className="short-rule" /> About me
            </span>

            <h2 className="about-kinetic-statement">
              <span className="statement-line-mask">
                <span
                  ref={(el) => {
                    lineRefs.current[0] = el;
                  }}
                  className="statement-line-inner"
                >
                  Strong systems.
                </span>
              </span>
              <span className="statement-line-mask">
                <span
                  ref={(el) => {
                    lineRefs.current[1] = el;
                  }}
                  className="statement-line-inner"
                >
                  Thoughtful <em>interfaces.</em>
                </span>
              </span>
            </h2>

            <div ref={bioGroupRef} className="about-bottom-copy">
              <p>
                I’m a software engineer working with Java, relational databases and React. I care about the response
                time of an API as much as the feedback someone gets when they press a button.
              </p>

              <div className="about-signature-row">
                <div className="about-signature-svg-wrap" aria-label="Aravinda A.">
                  <svg
                    className="about-signature-svg"
                    viewBox="0 0 340 86"
                    fill="none"
                    aria-hidden="true"
                  >
                    {/* Calligraphic live-drawn signature path: "Aravinda A." */}
                    <path
                      ref={sigPathRef}
                      d="M14 66 C26 24, 40 12, 46 64 M20 48 C34 45, 48 42, 62 46 C54 58, 66 64, 76 48 C82 38, 86 60, 95 46 C100 38, 108 62, 118 44 C122 52, 128 60, 134 46 M142 36 L142 58 M152 46 C158 34, 168 40, 166 58 C172 42, 184 36, 194 46 C198 52, 206 58, 214 44 C224 28, 224 58, 212 60 C204 61, 204 42, 218 44 C232 46, 240 58, 248 44 C254 34, 262 56, 270 46 M282 64 C290 28, 300 14, 306 62 M286 48 L310 44"
                      stroke="#D2FF00"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      ref={sigFlourishRef}
                      d="M10 74 C96 64, 204 62, 326 68"
                      stroke="#B2C73A"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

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
