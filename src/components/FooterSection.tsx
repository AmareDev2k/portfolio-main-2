"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy } from "@phosphor-icons/react";
import { personalInfo } from "../mock";
import FooterBackdropCanvas from "./motion/FooterBackdropCanvas";
import MagneticButton from "./motion/MagneticButton";
import { TraceLine } from "./motion/KineticPrimitives";

/**
 * Closing CTA footer with a halftone canvas, copyable email, and magnetic CTA.
 */
export default function FooterSection() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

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

  return (
    <footer id="contact" className="contact-section">
      <div className="footer-panel">
        <FooterBackdropCanvas />

        <div className="shell footer-shell-content">
          <div className="footer-hero-row">
            <div className="footer-heading-col">
              <div className="eyebrow">
                Open to collaborations
              </div>
              <h2>
                Get in <em>touch.</em>
              </h2>
              <p>For software engineering roles, backend projects and technical discussions.</p>

              <div className="footer-email-row">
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

            <div className="footer-cta-col">
              <MagneticButton
                as="a"
                href={`mailto:${personalInfo.email}?subject=Start%20a%20Project`}
                className="magnetic-circle-cta"
                strength={0.42}
                cursorLabel="SEND"
              >
                <span className="circle-cta-label">Start a Project</span>
                <ArrowUpRight size={22} weight="bold" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>

          <TraceLine className="footer-trace" />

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
            <a href="#home" data-cursor="interactive">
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
