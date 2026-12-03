import { useEffect, useRef, useState } from 'react';
import logoSprite from '../../../assets/technology-logos.svg';
import { useSmoothScrollMetrics } from '../motion/SmoothScrollProvider';
import useReducedMotionPreference from '../motion/useReducedMotionPreference';

/**
 * Velocity-reactive infinite horizontal marquee:
 * - Accelerates smoothly with scroll velocity
 * - Decelerates to pause on hover or focus
 * - Highlights focused/hovered icon in electric lime with a monospace tooltip
 */
export default function LogoMarquee({ logos }) {
  const trackRef = useRef(null);
  const pausedRef = useRef(false);
  const [hoveredTech, setHoveredTech] = useState(null);
  const metrics = useSmoothScrollMetrics();
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduce) return;

    let offset = 0;
    let lastTime = performance.now();
    let smoothVelocity = 0;
    let speedMultiplier = 1;
    let rafId = 0;
    let lastScrollY = window.scrollY;

    const basePxPerSec = 52;

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      // Read Lenis velocity or native scroll delta
      const lenisVel = metrics?.velocityRef.current ?? 0;
      const nativeDelta = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      const rawVelocity = Math.abs(lenisVel) > 0.01 ? lenisVel : nativeDelta * 0.4;

      // Smoothly decay velocity spike & pause easing
      smoothVelocity += (Math.min(18, Math.abs(rawVelocity) * 0.35) - smoothVelocity) * 0.12;
      const targetMult = pausedRef.current ? 0 : 1;
      speedMultiplier += (targetMult - speedMultiplier) * 0.1;

      const halfWidth = track.scrollWidth * 0.5;
      if (halfWidth > 0) {
        const travel = (basePxPerSec + smoothVelocity * 28) * speedMultiplier * dt;
        offset -= travel;
        if (offset <= -halfWidth) {
          offset += halfWidth;
        }
        track.style.transform = `translate3d(${offset}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (track) track.style.transform = '';
    };
  }, [metrics, reduce]);

  return (
    <div
      id="tech-logos"
      className="tool-ticker"
      role="region"
      aria-label="Technology stack"
      tabIndex={0}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
        setHoveredTech(null);
      }}
      onFocus={() => {
        pausedRef.current = true;
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          pausedRef.current = false;
          setHoveredTech(null);
        }
      }}
    >
      <div ref={trackRef} className="logo-track">
        {[false, true].map((duplicate) => (
          <ul key={String(duplicate)} className="logo-set" aria-hidden={duplicate || undefined}>
            {logos.map((name) => {
              const keyId = `${duplicate ? 'dup' : 'main'}-${name}`;
              const isActive = hoveredTech === keyId;
              return (
                <li
                  key={keyId}
                  className={`tech-logo${isActive ? ' is-active' : ''}`}
                  onMouseEnter={() => setHoveredTech(keyId)}
                  onMouseLeave={() => setHoveredTech(null)}
                  onFocus={() => setHoveredTech(keyId)}
                  data-cursor="interactive"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <use href={logoSprite + '#' + name.toLowerCase().replaceAll(' ', '')} />
                  </svg>
                  <span className="tech-tooltip micro" role="tooltip" aria-hidden={!isActive}>
                    {name}
                  </span>
                  <span className="sr-only">{name}</span>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}
