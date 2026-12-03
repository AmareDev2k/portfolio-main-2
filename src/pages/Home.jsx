import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowDownRight, ArrowUpRight } from '@phosphor-icons/react';
import { Link, useLocation } from 'react-router-dom';
import { featuredProjects, personalInfo, projects } from '../mock';
import PortfolioHeader from '../components/PortfolioHeader';
import ProjectCard from '../components/ProjectCard';
import FeaturedProject from '../components/FeaturedProject';
import PracticeSection from '../components/PracticeSection';
import InteractiveIdeStack from '../components/InteractiveIdeStack';
import EducationTimeline from '../components/EducationTimeline';
import FooterSection from '../components/FooterSection';
import Preloader from '../components/motion/Preloader';
import CustomCursor from '../components/motion/CustomCursor';
import ChapterHud from '../components/motion/ChapterHud';
import AsciiWaveDivider from '../components/motion/AsciiWaveDivider';
import MagneticButton from '../components/motion/MagneticButton';
import ScannerPortrait from '../components/motion/ScannerPortrait';
import TopographicBackground from '../components/motion/TopographicBackground';
import WireframeServerBackdrop from '../components/work/WireframeServerBackdrop';
import useReducedMotionPreference from '../components/motion/useReducedMotionPreference';
import LogoMarquee from '../components/ui/logo-marquee';
import '../portfolio.css';

gsap.registerPlugin(ScrollTrigger);

const tools = [
  'Java',
  'Spring Boot',
  'React',
  'Python',
  'Django',
  'PostgreSQL',
  'GitHub',
  'Vercel',
  'Supabase',
  'OpenAI',
  'Clerk',
  'Turso',
  'Claude',
  'NVIDIA',
];

const FIRST_NAME_CHARS = 'Aravinda'.split('');
const LAST_NAME_CHARS = 'Amarasingha.'.split('');

/**
 * Chapter 01 — Hero Section (Split Horizontal Entrance + Shutter Curtain Scroll Exit)
 */
function HeroChapter({ ready }) {
  const chapterRef = useRef(null);
  const topoWrapRef = useRef(null);
  const metaRef = useRef(null);
  const metaInnerRef = useRef(null);
  const leftNameRef = useRef(null);
  const leftNameInnerRef = useRef(null);
  const rightNameRef = useRef(null);
  const rightNameInnerRef = useRef(null);
  const introRef = useRef(null);
  const introInnerRef = useRef(null);
  const actionsRef = useRef(null);
  const actionsInnerRef = useRef(null);
  const ticketRef = useRef(null);
  const shutterRef = useRef(null);
  const portraitExitRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const portraitTiltRef = useRef(null);
  const signaturePathRef = useRef(null);
  const signatureEchoRef = useRef(null);
  const charRefs = useRef([]);
  const reduce = useReducedMotionPreference();

  // 1. Initial Entrance once Preloader hits 100% (operates strictly on inner nodes)
  useEffect(() => {
    const chapter = chapterRef.current;
    if (!chapter) return;

    const leftInner = [metaInnerRef.current, leftNameInnerRef.current, introInnerRef.current].filter(Boolean);
    const rightInner = [rightNameInnerRef.current, actionsInnerRef.current].filter(Boolean);
    const chars = charRefs.current.filter(Boolean);

    if (reduce) {
      [...leftInner, ...rightInner, ticketRef.current, portraitWrapRef.current, topoWrapRef.current]
        .filter(Boolean)
        .forEach((el) => {
          el.style.opacity = '1';
          el.style.transform = 'none';
          el.style.clipPath = 'none';
        });
      chars.forEach((c) => {
        c.style.opacity = '1';
        c.style.transform = 'none';
      });
      return;
    }

    const ctx = gsap.context(() => {
      if (!ready) {
        gsap.set([...leftInner, ...rightInner, ticketRef.current, portraitWrapRef.current, topoWrapRef.current].filter(Boolean), {
          opacity: 0,
        });
        return;
      }

      const entranceTl = gsap.timeline();

      if (topoWrapRef.current) {
        entranceTl.fromTo(
          topoWrapRef.current,
          { scale: 1.04, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out', clearProps: 'transform' },
          0
        );
      }

      if (portraitWrapRef.current) {
        entranceTl.fromTo(
          portraitWrapRef.current,
          { y: 40, scale: 1.05, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.85, ease: 'power4.out', clearProps: 'transform' },
          0.04
        );
      }

      if (leftInner.length) {
        entranceTl.fromTo(
          leftInner,
          { x: -60, clipPath: 'inset(0 100% 0 0)', opacity: 0 },
          {
            x: 0,
            clipPath: 'inset(0 0% 0 0)',
            opacity: 1,
            duration: 0.82,
            stagger: 0.05,
            ease: 'power4.out',
            clearProps: 'clipPath,transform',
          },
          0.08
        );
      }

      if (rightInner.length) {
        entranceTl.fromTo(
          rightInner,
          { x: 60, clipPath: 'inset(0 0 0 100%)', opacity: 0 },
          {
            x: 0,
            clipPath: 'inset(0 0 0 0%)',
            opacity: 1,
            duration: 0.82,
            stagger: 0.06,
            ease: 'power4.out',
            clearProps: 'clipPath,transform',
          },
          0.08
        );
      }

      if (ticketRef.current) {
        entranceTl.fromTo(
          ticketRef.current,
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform' },
          0.3
        );
      }
    }, chapter);

    return () => ctx.revert();
  }, [ready, reduce]);

  // 2. Scroll-Driven Hero Exit + Signature Draw + Shutter Curtain (outer containers)
  useEffect(() => {
    const chapter = chapterRef.current;
    if (!chapter) return;

    const exitLeftTargets = [metaRef.current, leftNameRef.current, introRef.current].filter(Boolean);
    const exitRightTargets = [rightNameRef.current, actionsRef.current].filter(Boolean);
    const sigPath = signaturePathRef.current;
    const sigEcho = signatureEchoRef.current;

    if (reduce) {
      if (sigPath) sigPath.style.strokeDashoffset = '0';
      if (sigEcho) sigEcho.style.strokeDashoffset = '0';
      return;
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      [sigPath, sigEcho].forEach((path) => {
        if (!path) return;
        const length = path.getTotalLength();
        path.style.strokeDasharray = `${length}`;
        path.style.strokeDashoffset = `${length}`;
        path.style.opacity = '0';
        gsap.to(path, {
          strokeDashoffset: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: chapter,
            start: 'top+=8 top',
            end: 'bottom 35%',
            scrub: 0.5,
            onUpdate: (self) => {
              path.style.opacity = self.progress > 0.01 ? '1' : '0';
            },
          },
        });
      });

      mm.add('(min-width: 1024px)', () => {
        const exitTl = gsap.timeline({
          scrollTrigger: {
            trigger: chapter,
            start: 'top top',
            end: '+=65%',
            pin: true,
            scrub: 0.85,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        if (exitLeftTargets.length) {
          exitTl.fromTo(exitLeftTargets, { x: 0, opacity: 1 }, { x: '-16vw', opacity: 0.15, ease: 'none' }, 0);
        }
        if (exitRightTargets.length) {
          exitTl.fromTo(exitRightTargets, { x: 0, opacity: 1 }, { x: '16vw', opacity: 0.15, ease: 'none' }, 0);
        }
        if (portraitExitRef.current) {
          exitTl.fromTo(
            portraitExitRef.current,
            { scale: 1, y: 0 },
            { scale: 0.92, y: '-4vh', ease: 'none' },
            0
          );
        }
        if (shutterRef.current) {
          exitTl.fromTo(
            shutterRef.current,
            { yPercent: 100 },
            { yPercent: 0, ease: 'none' },
            0
          );
        }
      });
    }, chapter);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [reduce]);

  const handlePointerMove = (event) => {
    if (reduce || event.pointerType !== 'mouse' || !chapterRef.current) return;
    const bounds = chapterRef.current.getBoundingClientRect();
    const rx = (event.clientX - bounds.left) / bounds.width;
    const ry = (event.clientY - bounds.top) / bounds.height;

    if (portraitTiltRef.current) {
      const tiltY = (rx - 0.5) * 7;
      const tiltX = (ry - 0.5) * -4;
      portraitTiltRef.current.style.transform = `rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg)`;
    }

    if (portraitWrapRef.current) {
      const pBounds = portraitWrapRef.current.getBoundingClientRect();
      const px = ((event.clientX - pBounds.left) / Math.max(pBounds.width, 1)) * 100;
      const py = ((event.clientY - pBounds.top) / Math.max(pBounds.height, 1)) * 100;
      portraitWrapRef.current.style.setProperty('--spot-x', `${px.toFixed(1)}%`);
      portraitWrapRef.current.style.setProperty('--spot-y', `${py.toFixed(1)}%`);
      portraitWrapRef.current.dataset.hovered = 'true';
    }
  };

  const handlePointerLeave = () => {
    if (portraitTiltRef.current) {
      portraitTiltRef.current.style.transform = 'rotateY(0deg) rotateX(0deg)';
    }
    if (portraitWrapRef.current) {
      delete portraitWrapRef.current.dataset.hovered;
    }
  };

  const triggerCharWave = (activeIdx) => {
    if (reduce) return;
    charRefs.current.forEach((el, idx) => {
      if (!el) return;
      const dist = Math.abs(idx - activeIdx);
      el.classList.toggle('is-led-peak', dist === 0);
      el.classList.toggle('is-led-near', dist === 1);
    });
  };

  const clearCharWave = () => {
    charRefs.current.forEach((el) => {
      el?.classList.remove('is-led-peak', 'is-led-near');
    });
  };

  let charCursor = 0;

  return (
    <section
      id="home"
      className="hero"
      ref={chapterRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="hero-surface">
        <div ref={topoWrapRef} className="hero-topo-wrap" aria-hidden="true">
          <TopographicBackground
            interactive
            position="absolute"
            scale={1.04}
            lines={9}
            opacity={0.22}
            lineWidth={1.1}
          />
        </div>

        <svg
          className="hero-signature-svg"
          viewBox="0 0 1200 320"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            ref={signatureEchoRef}
            d="M 40 245 C 210 110, 320 295, 515 160 C 660 60, 745 265, 920 135 C 1020 62, 1105 148, 1170 92"
            stroke="#485136"
            strokeOpacity="0.35"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            ref={signaturePathRef}
            d="M 40 245 C 210 110, 320 295, 515 160 C 660 60, 745 265, 920 135 C 1020 62, 1105 148, 1170 92"
            stroke="#D2FF00"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>

        <div className="hero-stage shell">
          <div ref={metaRef} className="hero-meta">
            <span ref={metaInnerRef} className="eyebrow">
              <span className="status-dot" /> Full-stack developer
            </span>
          </div>

          <div className="hero-name-plane">
            <h1 className="hero-title" onMouseLeave={clearCharWave}>
              <span ref={leftNameRef} aria-label="Aravinda">
                <span ref={leftNameInnerRef} className="hero-word-enter">
                  {FIRST_NAME_CHARS.map((ch) => {
                    const idx = charCursor++;
                    return (
                      <span
                        key={`f-${idx}`}
                        ref={(el) => {
                          charRefs.current[idx] = el;
                        }}
                        className="hero-char"
                        data-char={ch}
                        onMouseEnter={() => triggerCharWave(idx)}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </span>
              </span>{' '}
              <em ref={rightNameRef} aria-label="Amarasingha.">
                <span ref={rightNameInnerRef} className="hero-word-enter">
                  {LAST_NAME_CHARS.map((ch) => {
                    const idx = charCursor++;
                    return (
                      <span
                        key={`l-${idx}`}
                        ref={(el) => {
                          charRefs.current[idx] = el;
                        }}
                        className="hero-char hero-char-italic"
                        data-char={ch}
                        onMouseEnter={() => triggerCharWave(idx)}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </span>
              </em>
            </h1>
          </div>

          <figure className="hero-portrait">
            <div ref={portraitExitRef} className="portrait-exit-plane">
              <div ref={portraitTiltRef} className="portrait-tilt">
                <div ref={portraitWrapRef} className="portrait-window">
                  <img
                    src={personalInfo.portrait}
                    alt="Portrait of Aravinda Amarasingha"
                    width={1254}
                    height={1254}
                    fetchPriority="high"
                  />
                  <div className="portrait-spotlight" aria-hidden="true" />
                  <div className="portrait-reticle" aria-hidden="true">
                    <span className="reticle-corner reticle-tl" />
                    <span className="reticle-corner reticle-tr" />
                    <span className="reticle-corner reticle-bl" />
                    <span className="reticle-corner reticle-br" />
                  </div>
                </div>
              </div>
            </div>
          </figure>

          <p ref={introRef} className="hero-intro">
            <span ref={introInnerRef} className="hero-enter-block">
              I build Java backends, web applications and the interfaces that bring them together.
            </span>
          </p>
          <div ref={actionsRef} className="hero-actions">
            <div ref={actionsInnerRef} className="hero-actions-inner">
              <MagneticButton as="a" className="signal-btn" href="#portfolio" strength={0.3}>
                Explore projects <ArrowDownRight weight="bold" aria-hidden="true" />
              </MagneticButton>
              <a className="line-link" href="#about" data-cursor="interactive">
                About me <ArrowDown size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="hero-foot shell">
          <div ref={ticketRef}>
            <Link
              to="/summit-block/doc"
              className="featured-ticket"
              data-cursor="badge"
              data-cursor-label="READ"
              data-cursor-tone="lime"
            >
              <img src="/assets/summit-block/icon-128.png" alt="" width="38" height="38" />
              <span>
                <small className="micro">Featured build</small>
                <strong>Summit Block</strong>
              </span>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Pixelated dark border + Tech Marquee shutter curtain */}
      <div ref={shutterRef} className="hero-shutter-curtain">
        <AsciiWaveDivider topColor="transparent" bottomColor="#11130F" seed={1.3} />
        <LogoMarquee logos={tools} />
      </div>
    </section>
  );
}

/**
 * Chapter 02 (Pinned Horizontal Scroll Showcase) + Chapter 03 (Cross-Axis Converging Grid)
 */
function Work() {
  const showcaseRef = useRef(null);
  const trackRef = useRef(null);
  const workHeadingRef = useRef(null);
  const workCountRef = useRef(null);
  const slideProgressRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const archiveRef = useRef(null);
  const archiveHeadingRef = useRef(null);
  const reduce = useReducedMotionPreference();

  // Chapter 02: Pinned Horizontal Track (>= 1024px) & Clean Vertical Stack (< 1024px)
  useEffect(() => {
    const showcase = showcaseRef.current;
    const track = trackRef.current;
    if (!showcase || !track) return;

    if (reduce) {
      if (workHeadingRef.current) {
        workHeadingRef.current.style.clipPath = 'inset(0% 0 0 0)';
        workHeadingRef.current.style.opacity = '1';
      }
      if (workCountRef.current) {
        workCountRef.current.style.opacity = '1';
        workCountRef.current.style.transform = 'none';
      }
      return;
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const ctx = gsap.context(() => {
        if (workHeadingRef.current) {
          gsap.fromTo(
            workHeadingRef.current,
            { clipPath: 'inset(100% 0 0 0)', y: 24 },
            {
              clipPath: 'inset(0% 0 0 0)',
              y: 0,
              duration: 0.78,
              ease: 'power4.out',
              scrollTrigger: {
                trigger: showcase,
                start: 'top 82%',
                once: true,
              },
            }
          );
        }

        if (workCountRef.current) {
          gsap.fromTo(
            workCountRef.current,
            { x: 36, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.72,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: showcase,
                start: 'top 82%',
                once: true,
              },
            }
          );
        }

        const totalPanels = featuredProjects.length;
        const shiftPct = -((totalPanels - 1) / totalPanels) * 100;

        const horzTween = gsap.to(track, {
          xPercent: shiftPct,
          ease: 'none',
          scrollTrigger: {
            trigger: showcase,
            start: 'top top',
            end: () => `+=${window.innerWidth * (totalPanels - 1)}`,
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (slideProgressRef.current) {
                slideProgressRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
              }
              const idx = Math.min(totalPanels - 1, Math.round(self.progress * (totalPanels - 1)));
              setActiveSlide((prev) => (prev === idx ? prev : idx));
            },
          },
        });

        // Layered internal panel parallax via containerAnimation
        const panels = Array.from(track.querySelectorAll('.work-slide-panel'));

        // Panel 0: EduPulse dual previews layered X parallax
        const eduPreviews = panels[0]?.querySelectorAll('.work-preview-depth') ?? [];
        if (eduPreviews[0]) {
          gsap.fromTo(
            eduPreviews[0],
            { x: 32 },
            {
              x: -26,
              ease: 'none',
              scrollTrigger: {
                trigger: panels[0],
                containerAnimation: horzTween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        }
        if (eduPreviews[1]) {
          gsap.fromTo(
            eduPreviews[1],
            { x: 76 },
            {
              x: -14,
              ease: 'none',
              scrollTrigger: {
                trigger: panels[0],
                containerAnimation: horzTween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        }

        // Panel 1: Ndura large preview parallax depth behind text
        const nduraPreview = panels[1]?.querySelector('.work-preview-depth');
        if (nduraPreview) {
          gsap.fromTo(
            nduraPreview,
            { x: 84 },
            {
              x: -24,
              ease: 'none',
              scrollTrigger: {
                trigger: panels[1],
                containerAnimation: horzTween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        }

        // Panel 2: Vandor UI 3-card diagonal staggered arrival
        const vandorCards = panels[2]?.querySelectorAll('.work-preview-depth') ?? [];
        if (vandorCards.length) {
          gsap.fromTo(
            vandorCards,
            { x: 48, y: 36, opacity: 0.4 },
            {
              x: 0,
              y: 0,
              opacity: 1,
              stagger: 0.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: panels[2],
                containerAnimation: horzTween,
                start: 'left 82%',
                end: 'left 25%',
                scrub: 0.65,
              },
            }
          );
        }
      }, showcase);

      return () => ctx.revert();
    });

    // Mobile & Tablet (< 1024px): touch-friendly vertical/lateral slide reveals
    mm.add('(max-width: 1023px)', () => {
      const ctx = gsap.context(() => {
        const panels = Array.from(track.querySelectorAll('.work-slide-panel'));
        panels.forEach((panel) => {
          gsap.fromTo(
            panel,
            { y: 32, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: panel,
                start: 'top 84%',
                once: true,
              },
            }
          );
        });
      }, showcase);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [reduce]);

  // Chapter 03: More Projects Cross-Axis Horizontal Converging Grid
  useEffect(() => {
    const archive = archiveRef.current;
    if (!archive || reduce) return;

    const ctx = gsap.context(() => {
      if (archiveHeadingRef.current) {
        gsap.fromTo(
          archiveHeadingRef.current,
          { yPercent: 100, clipPath: 'inset(0 0 100% 0)', opacity: 0 },
          {
            yPercent: 0,
            clipPath: 'inset(0 0 0% 0)',
            opacity: 1,
            duration: 0.78,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: archiveHeadingRef.current,
              start: 'top 85%',
              once: true,
            },
          }
        );
      }

      const cards = Array.from(archive.querySelectorAll('.kinetic-project-card'));
      // Group cards row-by-row (2 columns on desktop)
      for (let i = 0; i < cards.length; i += 2) {
        const leftCard = cards[i];
        const rightCard = cards[i + 1];
        const rowTrigger = leftCard;

        const rowTl = gsap.timeline({
          scrollTrigger: {
            trigger: rowTrigger,
            start: 'top 82%',
            once: true,
          },
        });

        if (leftCard) {
          rowTl.fromTo(
            leftCard,
            { x: -70, opacity: 0, clipPath: 'inset(0 18% 0 0)' },
            {
              x: 0,
              opacity: 1,
              clipPath: 'inset(0 0% 0 0)',
              duration: 0.72,
              ease: 'power3.out',
              clearProps: 'clipPath,transform',
            },
            0
          );
          const leftFollow = leftCard.querySelectorAll('.kinetic-card-follow');
          if (leftFollow.length) {
            rowTl.fromTo(
              leftFollow,
              { y: 12, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.45, stagger: 0.08, ease: 'power3.out' },
              0.12
            );
          }
        }

        if (rightCard) {
          rowTl.fromTo(
            rightCard,
            { x: 70, opacity: 0, clipPath: 'inset(0 0 0 18%)' },
            {
              x: 0,
              opacity: 1,
              clipPath: 'inset(0 0 0 0%)',
              duration: 0.72,
              ease: 'power3.out',
              clearProps: 'clipPath,transform',
            },
            0.06
          );
          const rightFollow = rightCard.querySelectorAll('.kinetic-card-follow');
          if (rightFollow.length) {
            rowTl.fromTo(
              rightFollow,
              { y: 12, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.45, stagger: 0.08, ease: 'power3.out' },
              0.18
            );
          }
        }
      }
    }, archive);

    return () => ctx.revert();
  }, [reduce]);

  return (
    <section id="portfolio" className="work-section">
      {/* Chapter 02: Pinned Horizontal Showcase */}
      <div ref={showcaseRef} className="work-showcase-stage">
        <WireframeServerBackdrop triggerRef={showcaseRef} />

        <div className="shell work-showcase-header">
          <div className="section-heading">
            <h2 ref={workHeadingRef}>
              Selected <em>work.</em>
            </h2>
            <span ref={workCountRef} className="micro section-note">
              {String(featuredProjects.length + projects.length).padStart(2, '0')} projects
            </span>
          </div>
        </div>

        <div className="work-track-viewport">
          <div ref={trackRef} className="work-horizontal-track">
            {featuredProjects.map((project, slideIdx) => (
              <div key={project.id} className="work-slide-panel">
                <div className="shell">
                  <FeaturedProject project={project} />
                </div>
                <span className="sr-only">
                  Showcase slide {slideIdx + 1} of {featuredProjects.length}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pinned Bottom Horizontal Track Progress & Slide Counter */}
        <div className="shell work-slide-footer" aria-hidden="true">
          <div className="work-slide-counter micro">
            <strong>{String(activeSlide + 1).padStart(2, '0')}</strong>
            <span>/</span>
            <span>{String(featuredProjects.length).padStart(2, '0')}</span>
          </div>
          <div className="work-slide-bar-track">
            <div ref={slideProgressRef} className="work-slide-bar-fill" />
          </div>
          <span className="work-slide-cue micro">SCROLL →</span>
        </div>
      </div>

      {/* Chapter 03: Unpinned More Projects Converging Grid */}
      <div id="more-projects" ref={archiveRef} className="archive-chapter section-space">
        <div className="shell work-content-layer">
          <div className="earlier-work-header">
            <h2 ref={archiveHeadingRef} className="earlier-work-heading">
              More <em>projects.</em>
            </h2>
          </div>

          <div className="archive-grid">
            {projects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { hash } = useLocation();
  const [preloaderDone, setPreloaderDone] = useState(false);
  const polarityDividerRef = useRef(null);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    document.title = 'Aravinda Amarasingha | Full-stack Developer';
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
  }, [hash]);

  useEffect(() => {
    if (preloaderDone) {
      ScrollTrigger.refresh();
    }
  }, [preloaderDone]);

  // Scrubbed pixel polarity flip on the dark-to-light transition into How I Work
  useEffect(() => {
    const el = polarityDividerRef.current;
    if (!el || reduce) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 24 },
        {
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'top 35%',
            scrub: 0.75,
          },
        }
      );
    }, el);
    return () => ctx.revert();
  }, [reduce]);

  return (
    <div className="portfolio">
      <Preloader onComplete={() => setPreloaderDone(true)} />
      <CustomCursor />
      <ChapterHud />
      <PortfolioHeader />
      <main id="main-content">
        <HeroChapter ready={preloaderDone} />
        <Work />
        <ScannerPortrait />
        <div className="polarity-divider-wrap">
          <div ref={polarityDividerRef} className="polarity-wave-scrub">
            <AsciiWaveDivider topColor="#161813" bottomColor="#F4F4F0" seed={2.8} />
          </div>
        </div>
        <PracticeSection />
        <AsciiWaveDivider topColor="#F4F4F0" bottomColor="#161813" seed={4.4} />
        <InteractiveIdeStack />
        <AsciiWaveDivider topColor="#161813" bottomColor="#F4F4F0" seed={6.1} />
        <EducationTimeline />
        <AsciiWaveDivider topColor="#F4F4F0" bottomColor="#11130F" seed={7.9} />
      </main>
      <FooterSection />
    </div>
  );
}
