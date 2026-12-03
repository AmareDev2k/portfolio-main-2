import { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowDown, ArrowDownRight, ArrowUp, ArrowUpRight, MapPin, Plus } from '@phosphor-icons/react';
import { Link, useLocation } from 'react-router-dom';
import { education, featuredProjects, personalInfo, projects, skills } from '../mock';
import PortfolioHeader from '../components/PortfolioHeader';
import ProjectCard from '../components/ProjectCard';
import FeaturedProject from '../components/FeaturedProject';
import WorkflowDiagram from '../components/WorkflowDiagram';
import TopographicBackground from '../components/motion/TopographicBackground';
import ParallaxLayer from '../components/motion/ParallaxLayer';
import ScrollZoomFrame from '../components/motion/ScrollZoomFrame';
import useReducedMotionPreference from '../components/motion/useReducedMotionPreference';
import { RevealMask, TraceLine, VelocityTicker } from '../components/motion/KineticPrimitives';
import heroPortrait from '../../assets/my.png';
import '../portfolio.css';

const tools = ['Java', 'Spring Boot', 'React', 'Python', 'Django', 'PostgreSQL', 'GitHub', 'Vercel', 'Supabase', 'OpenAI', 'Clerk', 'Turso', 'Claude', 'Nvidia'];
const workflow = [
  ['System design', 'Claude Opus', 'I map latency, scaling constraints and failure modes before committing to an architecture. The decisions go into an architecture decision record.'],
  ['Repository mapping', 'Gemini 3 Pro', 'I trace dependencies across services and check the impact of a change before starting a refactor.'],
  ['Prototyping', 'GitHub Copilot', 'I scaffold API contracts, schemas and repetitive boilerplate so I can test a working system early.'],
  ['Verification', 'Manual review + Claude', 'I check authorization boundaries, inspect queries and review cost and performance before merging.'],
];

function Hero() {
  const scene = useRef(null);
  const reduce = useReducedMotionPreference();
  const { scrollYProgress } = useScroll({ target: scene, offset: ['start 75px', 'end end'] });
  const tilt = useSpring(0, { stiffness: 100, damping: 22 });

  function followPointer(event) {
    if (reduce || event.pointerType !== 'mouse') return;
    const bounds = scene.current.getBoundingClientRect();
    tilt.set(((event.clientX - bounds.left) / bounds.width - .5) * 6);
  }

  return (
    <section id="home" className="hero" ref={scene} onPointerMove={followPointer} onPointerLeave={() => tilt.set(0)}>
      <div className="hero-surface">
        <TopographicBackground position="absolute" scale={1.04} lines={9} opacity={0.21} lineWidth={1.1} />
        <div className="hero-stage shell">
          <div className="hero-meta intro-rise">
            <span className="eyebrow"><span className="status-dot" /> Full-stack developer</span>
            <span className="eyebrow hero-location"><MapPin weight="fill" /> Sri Lanka</span>
          </div>
          <ParallaxLayer className="hero-name-plane" distance={12}>
            <h1 className="hero-title"><span>Aravinda</span>{' '}<em>Amarasingha.</em></h1>
          </ParallaxLayer>
          <figure className="hero-portrait">
            <motion.div className="portrait-tilt" style={{ rotateY: reduce ? 0 : tilt }}>
              <ScrollZoomFrame className="portrait-window" progress={scrollYProgress} src={heroPortrait} alt="Portrait of Aravinda Amarasingha" />
            </motion.div>
          </figure>
          <p className="hero-intro intro-rise">I build Java backends, web applications and the interfaces that bring them together.</p>
          <div className="hero-actions intro-rise">
            <a className="signal-btn" href="#portfolio">Explore projects <ArrowDownRight weight="bold" /></a>
            <a className="line-link" href="#about">About me <ArrowDown size={15} /></a>
          </div>
        </div>
        <div className="hero-foot shell">
          <Link to="/summit-block/doc" className="featured-ticket">
            <img src="/assets/summit-block/icon-128.png" alt="" width="38" height="38" />
            <span><small className="micro">Featured build</small><strong>Summit Block</strong></span><ArrowUpRight />
          </Link>
          <a className="scroll-cue micro" href="#portfolio"><span className="scroll-line" aria-hidden="true" /> Scroll to explore <ArrowDown /></a>
        </div>
      </div>
    </section>
  );
}

function Work() {
  return <section id="portfolio" className="work-section section-space">
    <div className="shell">
      <div className="section-heading"><RevealMask><h2>Selected <em>work.</em></h2></RevealMask>
        <span className="micro section-note">{String(featuredProjects.length + projects.length).padStart(2, '0')} projects</span></div>
      {featuredProjects.map(project => <FeaturedProject key={project.id} project={project} />)}
      <h2 className="earlier-work-heading">More <em>projects.</em></h2>
      <div className="featured-grid">{projects.filter(p => p.image).map(p => <ProjectCard key={p.id} project={p} />)}</div>
      <div className="archive-list">{projects.filter(p => !p.image).map(p => <ProjectCard key={p.id} project={p} />)}</div>
    </div>
  </section>;
}

function About() {
  return <section id="about" className="about-section section-space">
    <TopographicBackground position="absolute" lineColor="#b4b8a5" opacity={0.19} lines={8} />
    <div className="shell about-inner"><span className="eyebrow"><span className="short-rule" /> About me</span>
      <RevealMask><h2>Strong systems.<br />Thoughtful <em>interfaces.</em></h2></RevealMask>
      <div className="about-bottom">
        <span className="about-signature" aria-hidden="true">Aravinda A.</span>
        <div><p>I’m a software engineer working with Java, relational databases and React. I care about the response time of an API as much as the feedback someone gets when they press a button.</p>
          <div className="about-links"><a className="line-link" href={personalInfo.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight /></a>
            <a className="line-link" href={personalInfo.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight /></a></div></div>
      </div>
    </div>
  </section>;
}

function Practice() {
  return <section id="workflow" className="practice-section section-space">
    <div className="shell split-section">
      <div className="split-heading"><RevealMask><h2>How I <em>work.</em></h2></RevealMask>
        <p>From the first architecture sketch to the final code review.</p></div>
      <div className="process-list">{workflow.map(([title, model, description], index) =>
        <RevealMask key={title}><article className="process-row"><span className="process-number">{String(index + 1).padStart(2, '0')}</span>
          <div><span className="micro">{model}</span><h3>{title}</h3><p>{description}</p></div></article></RevealMask>)}
        <details className="workflow-detail"><summary>View engineering workflow <Plus /></summary><WorkflowDiagram /></details>
      </div>
    </div>
  </section>;
}

function Background() {
  return <>
    <section id="services" className="stack-section section-space"><div className="shell">
      <RevealMask><h2>Technical <em>stack.</em></h2></RevealMask>
      <div className="stack-grid">{skills.map(group => <div key={group.category}><h3 className="micro">{group.category}</h3>
        <p>{group.items.join(' / ')}</p></div>)}</div>
    </div></section>
    <section id="education" className="education-section section-space"><div className="shell split-section">
      <div className="split-heading"><RevealMask><h2>My <em>education.</em></h2></RevealMask></div>
      <div>{education.map(edu => <RevealMask key={edu.id}><article className="education-row">
        <span className="micro">{edu.period}</span><h3>{edu.degree}</h3><strong>{edu.institution}</strong><p>{edu.description}</p>
      </article></RevealMask>)}</div>
    </div></section>
  </>;
}

function Footer() {
  return <footer id="contact" className="contact-section">
    <div className="footer-panel"><div className="shell">
      <div className="eyebrow"><span className="status-dot" /> Open to collaborations</div>
      <RevealMask><h2>Get in <em>touch.</em></h2></RevealMask>
      <p>For software engineering roles, backend projects and technical discussions.</p>
      <a className="footer-email" href={'mailto:' + personalInfo.email}>{personalInfo.email}<ArrowUpRight /></a>
      <TraceLine className="footer-trace" />
      <div className="footer-links">
        {[['GitHub', personalInfo.github], ['LinkedIn', personalInfo.linkedin], ['Buy Me a Coffee', personalInfo.buyMeACoffee], ['Patreon', personalInfo.patreon]].map(([label, href]) =>
          <a key={label} className="line-link" href={href} target="_blank" rel="noreferrer">{label} <ArrowUpRight /></a>)}
      </div>
      <div className="footer-base"><span>© {new Date().getFullYear()} {personalInfo.name}</span><a href="#home">Back to top <ArrowUp /></a></div>
    </div></div>
  </footer>;
}

export default function Home() {
  const { hash } = useLocation();
  useEffect(() => {
    document.title = 'Aravinda Amarasingha | Full-stack Developer';
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
  }, [hash]);
  return <div className="portfolio"><PortfolioHeader /><main id="main-content">
    <Hero /><VelocityTicker className="tool-ticker" items={tools} itemClassName="ticker-item" baseSpeed={1.1} />
    <Work /><About /><Practice /><Background />
  </main><Footer /></div>;
}
