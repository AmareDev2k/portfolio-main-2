import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, X } from '@phosphor-icons/react';
import { motion, useScroll, useTransform } from 'framer-motion';
import MagneticButton from './motion/MagneticButton';
import { useSmoothScrollMetrics } from './motion/SmoothScrollProvider';

const destinations = [
  ['home', 'Home'],
  ['portfolio', 'Selected work'],
  ['about', 'About'],
  ['workflow', 'How I work'],
  ['services', 'Technical stack'],
  ['education', 'Education'],
  ['contact', 'Contact'],
];

export default function PortfolioHeader() {
  const menu = useRef(null);
  const toggle = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  const { scrollY, scrollYProgress } = useScroll();
  const backdropOpacity = useTransform(scrollY, [0, 100], [0, 1]);
  const smoothScroll = useSmoothScrollMetrics();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: '-12% 0px -65% 0px' }
    );
    for (const [id] of destinations) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  function closeMenu() {
    menu.current?.close();
  }

  function handleAnchorClick(e, id) {
    e.preventDefault();
    closeMenu();
    if (smoothScroll?.scrollTo) {
      smoothScroll.scrollTo(id === 'home' ? 0 : `#${id}`);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function sectionLink(id, label) {
    return (
      <a
        key={id}
        href={'#' + id}
        aria-current={active === id ? 'location' : undefined}
        onClick={(e) => handleAnchorClick(e, id)}
        data-cursor="interactive"
      >
        {label}
        <ArrowDownRight aria-hidden="true" />
      </a>
    );
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="portfolio-header">
        <motion.div aria-hidden="true" className="header-backdrop" style={{ opacity: backdropOpacity }} />
        <div className="header-inner">
          <a
            className="wordmark"
            href="#home"
            aria-label="Aravinda Amarasingha, home"
            onClick={(e) => handleAnchorClick(e, 'home')}
            data-cursor="interactive"
          >
            <span className="brand-symbol" aria-hidden="true" />
            <span>
              Aravinda<span className="brand-last">Amarasingha</span>
            </span>
          </a>

          <nav className="quick-nav" aria-label="Main navigation">
            {sectionLink('portfolio', 'Work')}
            {sectionLink('about', 'About')}
          </nav>

          <div className="header-actions">
            <MagneticButton
              as="a"
              className="signal-btn"
              href="#contact"
              strength={0.28}
              onClick={(e) => handleAnchorClick(e, 'contact')}
            >
              Get in touch <ArrowUpRight weight="bold" aria-hidden="true" />
            </MagneticButton>
            <button
              className="menu-button"
              ref={toggle}
              aria-label="Open navigation"
              aria-haspopup="dialog"
              aria-controls="portfolio-menu"
              aria-expanded={open}
              data-cursor="interactive"
              onClick={() => {
                menu.current.showModal();
                setOpen(true);
              }}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        <motion.div aria-hidden="true" className="reading-progress" style={{ scaleX: scrollYProgress }} />
      </header>
      <dialog
        id="portfolio-menu"
        aria-labelledby="menu-heading"
        ref={menu}
        onClose={() => {
          setOpen(false);
          toggle.current?.focus({ preventScroll: true });
        }}
      >
        <div className="menu-panel" data-lenis-prevent="">
          <div className="menu-top">
            <h2 className="micro" id="menu-heading">
              Navigation
            </h2>
            <button className="menu-close" aria-label="Close navigation" onClick={closeMenu} data-cursor="interactive">
              <X />
            </button>
          </div>
          <nav aria-label="All sections">{destinations.map(([id, label]) => sectionLink(id, label))}</nav>
        </div>
      </dialog>
    </>
  );
}
