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

function Hero({ ready }) {
  const sceneRef = useRef(null);
  const namePlaneRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const portraitTiltRef = useRef(null);
  const signaturePathRef = useRef(null);
  const signatureEchoRef = useRef(null);
  const charRefs = useRef([]);
  const reduce = useReducedMotionPreference();

  // Staggered character reveal + GSAP ScrollTrigger parallax + SVG signature stroke draw
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const chars = charRefs.current.filter(Boolean);
    const sigPath = signaturePathRef.current;
    const sigEcho = signatureEchoRef.current;

    if (reduce) {
      chars.forEach((c) => {
        c.style.opacity = '1';
        c.style.transform = 'none';
      });
      if (sigPath) sigPath.style.strokeDashoffset = '0';
      if (sigEcho) sigEcho.style.strokeDashoffset = '0';
      return;
    }

    const ctx = gsap.context(() => {
      if (ready && chars.length) {
        gsap.fromTo(
          chars,
          { yPercent: 112, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.028,
            ease: 'power4.out',
            clearProps: 'transform',
          }
        );
      }

      if (namePlaneRef.current) {
        gsap.to(namePlaneRef.current, {
          yPercent: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: scene,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      if (portraitWrapRef.current) {
        gsap.to(portraitWrapRef.current, {
          yPercent: 14,
          scale: 1.03,
          ease: 'none',
          scrollTrigger: {
            trigger: scene,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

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
            trigger: scene,
            start: 'top+=8 top',
            end: 'bottom 35%',
            scrub: 0.5,
            onUpdate: (self) => {
              path.style.opacity = self.progress > 0.01 ? '1' : '0';
            },
          },
        });
      });
    }, scene);

    return () => ctx.revert();
  }, [ready, reduce]);

  const handlePointerMove = (event) => {
    if (reduce || event.pointerType !== 'mouse' || !sceneRef.current) return;
    const bounds = sceneRef.current.getBoundingClientRect();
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
      ref={sceneRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="hero-surface">
        <TopographicBackground
          interactive
          position="absolute"
          scale={1.04}
          lines={9}
          opacity={0.22}
          lineWidth={1.1}
        />

        {/* Scroll-drawn neon-lime accent SVG stroke */}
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
          <div className="hero-meta intro-rise">
            <span className="eyebrow">
              <span className="status-dot" /> Full-stack developer
            </span>
          </div>

          <div ref={namePlaneRef} className="hero-name-plane">
            <h1 className="hero-title" onMouseLeave={clearCharWave}>
              <span aria-label="Aravinda">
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
              </span>{' '}
              <em aria-label="Amarasingha.">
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
              </em>
            </h1>
          </div>

          <figure className="hero-portrait">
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
          </figure>

          <p className="hero-intro intro-rise">
            I build Java backends, web applications and the interfaces that bring them together.
          </p>
          <div className="hero-actions intro-rise">
            <MagneticButton as="a" className="signal-btn" href="#portfolio" strength={0.3}>
              Explore projects <ArrowDownRight weight="bold" aria-hidden="true" />
            </MagneticButton>
            <a className="line-link" href="#about" data-cursor="interactive">
              About me <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="hero-foot shell">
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
    </section>
  );
}

function Work() {
  const workRef = useRef(null);

  return (
    <section id="portfolio" ref={workRef} className="work-section section-space">
      <WireframeServerBackdrop triggerRef={workRef} />
      <div className="shell work-content-layer">
        <div className="section-heading">
          <h2>
            Selected <em>work.</em>
          </h2>
          <span className="micro section-note">
            {String(featuredProjects.length + projects.length).padStart(2, '0')} projects
          </span>
        </div>

        {featuredProjects.map((project) => (
          <FeaturedProject key={project.id} project={project} />
        ))}

        <div className="earlier-work-header">
          <h2 id="more-projects" className="earlier-work-heading">
            More <em>projects.</em>
          </h2>
        </div>

        <div className="archive-grid">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { hash } = useLocation();
  const [preloaderDone, setPreloaderDone] = useState(false);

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

  return (
    <div className="portfolio">
      <Preloader onComplete={() => setPreloaderDone(true)} />
      <CustomCursor />
      <PortfolioHeader />
      <main id="main-content">
        <Hero ready={preloaderDone} />
        <AsciiWaveDivider topColor="#F4F4F0" bottomColor="#11130F" seed={1.3} />
        <LogoMarquee logos={tools} />
        <Work />
        <ScannerPortrait />
        <AsciiWaveDivider topColor="#161813" bottomColor="#F4F4F0" seed={2.8} />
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
