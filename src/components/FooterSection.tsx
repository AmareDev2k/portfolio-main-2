"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp, ArrowUpRight, Check, Copy, DownloadSimple } from "@phosphor-icons/react";
import cvUrl from "../../assets/Aravinda_Amarasingha_CV.pdf?url";
import { personalInfo } from "../mock";
import FooterBackdropCanvas from "./motion/FooterBackdropCanvas";
import MagneticButton from "./motion/MagneticButton";
import { useSmoothScrollMetrics } from "./motion/SmoothScrollProvider";
import useReducedMotionPreference from "./motion/useReducedMotionPreference";

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 08 — Closing CTA Footer (Vertical Curtain Uncover + Magnetic Orbital Finale):
 * - Smooth vertical depth unveil into the dark footer panel
 * - Vertical unmask on eyebrow + GET IN touch.
 * - Left horizontal slide on email + OPEN MAIL pill
 * - Right kinetic roll-in on the CV download link
 * - Dotted radial ornament scrubbed 0deg -> 90deg across final 20% scroll
 */
export default function FooterSection() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const headingBlockRef = useRef<HTMLDivElement | null>(null);
  const emailRowRef = useRef<HTMLDivElement | null>(null);
  const ctaWrapRef = useRef<HTMLDivElement | null>(null);
  const ornamentRef = useRef<HTMLDivElement | null>(null);

  const smoothScroll = useSmoothScrollMetrics();
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer || reduce) return;

    const ctx = gsap.context(() => {
      // Smooth vertical depth curtain uncover without fixed-position bugs
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { yPercent: -14, opacity: 0.84 },
          {
            yPercent: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: footer,
              start: "top bottom",
              end: "top 30%",
              scrub: 0.85,
            },
          }
        );
      }

      if (headingBlockRef.current) {
        gsap.fromTo(
          headingBlockRef.current,
          { y: 36, clipPath: "inset(100% 0 0 0)", opacity: 0 },
          {
            y: 0,
            clipPath: "inset(0% 0 0 0)",
            opacity: 1,
            duration: 0.82,
            ease: "power4.out",
            scrollTrigger: {
              trigger: footer,
              start: "top 75%",
              once: true,
            },
          }
        );
      }

      if (emailRowRef.current) {
        gsap.fromTo(
          emailRowRef.current,
          { x: -40, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.72,
            delay: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: footer,
              start: "top 75%",
              once: true,
            },
          }
        );
      }

      if (ctaWrapRef.current) {
        gsap.fromTo(
          ctaWrapRef.current,
          { x: 80, rotate: 28, scale: 0.85, opacity: 0 },
          {
            x: 0,
            rotate: 0,
            scale: 1,
            opacity: 1,
            duration: 0.85,
            delay: 0.16,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: footer,
              start: "top 75%",
              once: true,
            },
          }
        );
      }

      // Subtle dotted radial ornament rotating 0deg -> 90deg across final 20% scroll
      if (ornamentRef.current) {
        gsap.fromTo(
          ornamentRef.current,
          { rotate: 0 },
          {
            rotate: 90,
            ease: "none",
            scrollTrigger: {
              trigger: footer,
              start: "top bottom",
              end: "bottom bottom",
              scrub: 0.8,
            },
          }
        );
      }
    }, footer);

    return () => ctx.revert();
  }, [reduce]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${personalInfo.email}`;
    }
  };

  const handleBackToTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (smoothScroll?.scrollTo) {
      smoothScroll.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer id="contact" ref={footerRef} className="contact-section">
      <div ref={panelRef} className="footer-panel">
        <FooterBackdropCanvas />

        <div className="shell footer-shell-content">
          <div className="footer-hero-row">
            <div className="footer-heading-col">
              <div ref={headingBlockRef}>
                <div className="eyebrow">Open to collaborations</div>
                <h2>
                  Get in <em>touch.</em>
                </h2>
                <p>For software engineering roles, backend projects and technical discussions.</p>
              </div>

              <div ref={emailRowRef} className="footer-email-row">
                <button
                  type="button"
                  className="footer-email-btn"
                  onClick={handleCopyEmail}
                  data-cursor="interactive"
                  aria-label={`Copy email address ${personalInfo.email}`}
                >
                  <span>{personalInfo.email}</span>
                  {copied ? (
                    <Check weight="bold" aria-hidden="true" />
                  ) : (
                    <Copy weight="bold" aria-hidden="true" />
                  )}
                </button>

                <a
                  className="footer-mailto-chip micro"
                  href={`mailto:${personalInfo.email}`}
                  data-cursor="interactive"
                >
                  OPEN MAIL <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div ref={ctaWrapRef} className="footer-cta-col">
              <MagneticButton
                as="a"
                href={cvUrl}
                download="Aravinda_Amarasingha_CV.pdf"
                className="magnetic-circle-cta"
                strength={0.42}
                cursorLabel="SAVE"
              >
                <span className="circle-cta-label">Download CV</span>
                <DownloadSimple size={22} weight="bold" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>

          <div className="footer-links">
            {[
              ["GitHub", personalInfo.github],
              ["LinkedIn", personalInfo.linkedin],
              ["Buy Me a Coffee", personalInfo.buyMeACoffee],
              ["Patreon", personalInfo.patreon],
            ].map(([label, href]) => (
              <a
                key={label}
                className="line-link"
                href={href}
                target="_blank"
                rel="noreferrer"
                data-cursor="interactive"
              >
                {label} <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </div>

          <div className="footer-base">
            <span>
              © {new Date().getFullYear()} {personalInfo.name}
            </span>

            {/* Dotted radial ornament rotating cleanly with final 20% scroll */}
            <div ref={ornamentRef} className="footer-radial-ornament" aria-hidden="true">
              <svg viewBox="0 0 84 84" className="footer-radial-svg">
                <circle
                  cx="42"
                  cy="42"
                  r="36"
                  fill="none"
                  stroke="#B2C73A"
                  strokeWidth="1.2"
                  strokeDasharray="2 7"
                />
                <circle
                  cx="42"
                  cy="42"
                  r="22"
                  fill="none"
                  stroke="#D2FF00"
                  strokeWidth="1.2"
                  strokeDasharray="1.5 6"
                />
                <circle cx="42" cy="42" r="3" fill="#D2FF00" />
              </svg>
            </div>

            <a href="#home" onClick={handleBackToTop} data-cursor="interactive">
              Back to top <ArrowUp aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Transient Copy Toast Notification */}
      <div
        className={`copy-toast micro${copied ? " is-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        <Check size={14} weight="bold" aria-hidden="true" />
        <span>Copied! {personalInfo.email}</span>
      </div>
    </footer>
  );
}
