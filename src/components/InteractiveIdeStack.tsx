"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CaretDown,
  CaretRight,
  ChatCircleText,
  Check,
  CornersIn,
  CornersOut,
  Copy,
  FileCode,
  Files,
  Flask,
  Folder,
  FolderOpen,
  Gear,
  GitBranch,
  MagnifyingGlass,
  Minus,
  Play,
  Plus,
  SidebarSimple,
  Sparkle,
  SquaresFour,
  TerminalWindow,
  Trash,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { ideFiles, personalInfo, skills } from "../mock";
import { useSmoothScrollMetrics } from "./motion/SmoothScrollProvider";
import useReducedMotionPreference from "./motion/useReducedMotionPreference";

gsap.registerPlugin(ScrollTrigger);

const PRESET_COMMANDS = ["whoami", "list --skills", "list --agents", "contact --email", "clear"] as const;
const PANEL_TABS = ["Problems", "Output", "Debug Console", "Terminal", "Ports"] as const;
const CHAT_SESSIONS = [
  {
    title: "Java & Spring Boot architecture",
    time: "Active",
    prompt: "How do you structure Spring Boot backends?",
    answer:
      "Layered Controller -> Service -> Repository/DAO boundaries, DTO request validation, indexed PostgreSQL/MySQL schemas, and OpenAPI/Swagger verification.",
  },
  {
    title: "React + GSAP motion craft",
    time: "Pinned",
    prompt: "How do you handle smooth scroll & GPU motion?",
    answer:
      "Lenis synced with GSAP ScrollTrigger inside isolated React refs, strict transform/opacity animations, and full reduced-motion + mobile fallbacks.",
  },
];

interface TerminalEntry {
  command: string;
  lines: string[];
}

function tokenizeLine(line: string) {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("//") || trimmed.startsWith("--") || trimmed.startsWith("#")) {
    return <span className="tok-comment">{line}</span>;
  }

  const tokens = line.split(
    /(https:\/\/[^\s"'`<>]+|"[^"]*"|'[^']*'|@[A-Za-z_]+|\b(?:package|import|public|class|private|final|return|def|from|if|interface|export|function|const|CREATE|TABLE|INDEX|NOT|NULL|PRIMARY|KEY|REFERENCES|ON|DELETE|CASCADE|DEFAULT|CHECK|IN|UNIQUE|BIGSERIAL|BIGINT|TIMESTAMPTZ|VARCHAR|services|build|ports|environment|depends_on|condition|image|healthcheck|test|interval|retries)\b)/g
  );

  return tokens.map((tok, i) => {
    if (!tok) return null;
    if (tok.startsWith("https://")) {
      return (
        <a
          key={i}
          href={tok}
          target="_blank"
          rel="noreferrer"
          className="tok-link"
          data-cursor="interactive"
        >
          {tok}
        </a>
      );
    }
    if ((tok.startsWith('"') && tok.endsWith('"')) || (tok.startsWith("'") && tok.endsWith("'"))) {
      return (
        <span key={i} className="tok-string">
          {tok}
        </span>
      );
    }
    if (tok.startsWith("@")) {
      return (
        <span key={i} className="tok-decorator">
          {tok}
        </span>
      );
    }
    if (
      /^(package|import|public|class|private|final|return|def|from|if|interface|export|function|const|CREATE|TABLE|INDEX|NOT|NULL|PRIMARY|KEY|REFERENCES|ON|DELETE|CASCADE|DEFAULT|CHECK|IN|UNIQUE|BIGSERIAL|BIGINT|TIMESTAMPTZ|VARCHAR|services|build|ports|environment|depends_on|condition|image|healthcheck|test|interval|retries)$/.test(
        tok
      )
    ) {
      return (
        <span key={i} className="tok-keyword">
          {tok}
        </span>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

function evaluateCommand(rawCmd: string): string[] {
  const clean = rawCmd.replace(/^>\s*/, "").trim().toLowerCase();

  if (clean === "whoami") {
    return [
      `${personalInfo.name} - ${personalInfo.title}`,
      `Base: Colombo, Sri Lanka (GMT+5:30)`,
      `Focus: Java 17, Spring Boot, Django REST, React, PostgreSQL`,
    ];
  }

  if (clean === "list --skills" || clean === "list" || clean === "ls") {
    return skills.map((group) => `[${group.category.toUpperCase()}] ${group.items.join(" / ")}`);
  }

  if (clean === "list --agents" || clean === "agents") {
    return [
      "[AGENT SKILL PACKS LOADED]",
      "• addyosmani/agent-skills -> https://github.com/addyosmani/agent-skills",
      "• mattpocock/skills       -> https://github.com/mattpocock/skills",
      "• Leonxlnx/taste-skill    -> https://github.com/Leonxlnx/taste-skill",
      "• obra/superpowers        -> https://github.com/obra/superpowers/tree/main/skills",
    ];
  }

  if (clean === "contact --email" || clean === "contact") {
    return [
      `EMAIL: ${personalInfo.email}`,
      `GITHUB: ${personalInfo.github}`,
      `LINKEDIN: ${personalInfo.linkedin}`,
    ];
  }

  if (clean === "help") {
    return ["Available commands: whoami | list --skills | list --agents | contact --email | clear"];
  }

  return [
    `Unknown command "${rawCmd.replace(/^>\s*/, "").trim()}". Try: whoami, list --skills, list --agents, contact --email, clear`,
  ];
}

/**
 * Chapter 06 — Technical Stack (VS Code Workbench):
 * - Heading reveals via vertical unmask
 * - Workbench enters with scrubbed 3D perspective boot-up (rotateX: 7deg -> 0deg, scale: 0.93 -> 1, y: 50 -> 0)
 * - At ~75% visibility, opposing panes lock in smoothly (left Explorer, center editor unmask, right Chat AI, bottom Terminal)
 * - Optional interactive Maximize/Restore button lets visitors inspect the VS Code workspace fullscreen on click
 */
export default function InteractiveIdeStack() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const zoomShellRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const sidebarPaneRef = useRef<HTMLElement | null>(null);
  const editorPaneRef = useRef<HTMLDivElement | null>(null);
  const chatPaneRef = useRef<HTMLElement | null>(null);
  const bottomPaneRef = useRef<HTMLDivElement | null>(null);

  const lenisRef = useSmoothScrollMetrics()?.lenisRef;
  const [isManualFullscreen, setIsManualFullscreen] = useState(false);
  const [activeActivity, setActiveActivity] = useState<"explorer" | "search" | "git" | "extensions">("explorer");
  const [showSidebar, setShowSidebar] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );
  const [showBottomPanel, setShowBottomPanel] = useState(true);
  const [showChatPanel, setShowChatPanel] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1120 : true
  );

  const [openTabs, setOpenTabs] = useState<string[]>([
    "backend/spring-boot.java",
    "frontend/react-ui.tsx",
    "database/postgresql.sql",
    "docs/architecture.md",
    "agent-skills/registry.md",
  ]);
  const [activePath, setActivePath] = useState(ideFiles[0].path);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    ".vscode": false,
    backend: true,
    frontend: true,
    database: true,
    devops: true,
    docs: true,
    "agent-skills": true,
  });
  const [showOutline, setShowOutline] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activePanelTab, setActivePanelTab] = useState<(typeof PANEL_TABS)[number]>("Terminal");
  const [copied, setCopied] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [history, setHistory] = useState<TerminalEntry[]>([
    {
      command: "whoami",
      lines: evaluateCommand("whoami"),
    },
  ]);
  const [activeChat, setActiveChat] = useState(CHAT_SESSIONS[0]);
  const [chatInput, setChatInput] = useState("");
  const [revealedLines, setRevealedLines] = useState(999);
  const timerRef = useRef<number | null>(null);
  const reduce = useReducedMotionPreference();

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const onMq = () => {
      if (mq.matches) {
        setShowSidebar(false);
        setShowChatPanel(false);
        setIsManualFullscreen(false);
      }
    };
    mq.addEventListener("change", onMq);
    return () => mq.removeEventListener("change", onMq);
  }, []);

  useEffect(() => {
    if (!isManualFullscreen) return;
    document.body.classList.add("ide-fullscreen-active");
    const lenis = lenisRef?.current;
    lenis?.stop();
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsManualFullscreen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("keydown", onEsc);
      document.body.classList.remove("ide-fullscreen-active");
      lenis?.start();
    };
  }, [isManualFullscreen, lenisRef]);

  const activeFile = useMemo(
    () => ideFiles.find((f) => f.path === activePath) ?? ideFiles[0],
    [activePath]
  );

  const codeLines = useMemo(() => activeFile.code.split("\n"), [activeFile.code]);

  const groupedFolders = useMemo(() => {
    const folders: Record<string, typeof ideFiles> = {};
    for (const file of ideFiles) {
      if (!folders[file.folder]) folders[file.folder] = [];
      folders[file.folder].push(file);
    }
    return Object.entries(folders);
  }, []);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ideFiles;
    return ideFiles.filter(
      (f) =>
        f.path.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q) ||
        f.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  // Chapter 06: 3D Perspective Boot-Up + Smooth Scroll Expand/Restore + Multi-Panel Lock-In
  useEffect(() => {
    const section = sectionRef.current;
    const zoomShell = zoomShellRef.current;
    const runway = runwayRef.current;
    const heading = headingRef.current;
    if (!section || !zoomShell || !runway || !heading) return;

    if (reduce) {
      heading.style.opacity = "1";
      heading.style.clipPath = "inset(0% 0 0 0)";
      zoomShell.style.opacity = "1";
      zoomShell.style.transform = "none";
      return;
    }

    // The runway stays in normal flow while its viewport sticks. Only the
    // editor's dimensions change, so the timeline never measures its own tween.
    const expand = gsap.timeline({
      scrollTrigger: {
        trigger: runway,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.45,
        invalidateOnRefresh: true,
        onToggle: ({ isActive }) => {
          document.body.classList.toggle("ide-scroll-active", isActive);
        },
      },
    });
    expand
      .fromTo(runway, { "--ide-open": 0 }, { "--ide-open": 1, duration: 0.38, ease: "sine.inOut" })
      .to(runway, { "--ide-open": 0, duration: 0.38, ease: "sine.inOut" }, 0.62);

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const ctx = gsap.context(() => {
        // 1. Sharp vertical heading unmask
        gsap.fromTo(
          heading,
          { y: 36, clipPath: "inset(100% 0 0 0)", opacity: 0 },
          {
            y: 0,
            clipPath: "inset(0% 0 0 0)",
            opacity: 1,
            duration: 0.75,
            ease: "power4.out",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              once: true,
            },
          }
        );

        // 2. Scrubbed 3D perspective boot-up before pin
        gsap.fromTo(
          zoomShell,
          {
            rotateX: 7,
            scale: 0.93,
            y: 46,
            opacity: 0.72,
            transformPerspective: 1200,
            transformOrigin: "center top",
          },
          {
            rotateX: 0,
            scale: 1,
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 92%",
              end: "top 16%",
              scrub: 0.85,
            },
          }
        );

        // 4. Multi-panel opposing lock-in once ~75% visible (fast, crisp 0.55s)
        const paneTl = gsap.timeline({
          scrollTrigger: {
            trigger: zoomShell,
            start: "top 68%",
            once: true,
          },
        });

        if (sidebarPaneRef.current) {
          paneTl.fromTo(
            sidebarPaneRef.current,
            { x: -24, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.52, ease: "power3.out", clearProps: "transform" },
            0
          );
        }
        if (editorPaneRef.current) {
          paneTl.fromTo(
            editorPaneRef.current,
            { clipPath: "inset(0 0 18% 0)", opacity: 0.65 },
            { clipPath: "inset(0 0 0% 0)", opacity: 1, duration: 0.55, ease: "power3.out", clearProps: "clipPath" },
            0.05
          );
        }
        if (chatPaneRef.current) {
          paneTl.fromTo(
            chatPaneRef.current,
            { x: 24, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.52, ease: "power3.out", clearProps: "transform" },
            0.08
          );
        }
        if (bottomPaneRef.current) {
          paneTl.fromTo(
            bottomPaneRef.current,
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", clearProps: "transform" },
            0.12
          );
        }
      }, section);

      return () => ctx.revert();
    });

    // Tablet / Mobile (< 1024px): clean lateral/vertical slide reveal
    mm.add("(max-width: 1023px)", () => {
      gsap.fromTo(
        zoomShell,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: zoomShell,
            start: "top 85%",
            once: true,
          },
        }
      );
    });

    return () => {
      mm.revert();
      expand.scrollTrigger?.kill();
      expand.revert();
      document.body.classList.remove("ide-scroll-active");
    };
  }, [reduce]);

  // Smooth code reveal when switching files
  useEffect(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (reduce) {
      setRevealedLines(codeLines.length);
      return;
    }

    setRevealedLines(2);
    let count = 2;
    timerRef.current = window.setInterval(() => {
      count += 3;
      setRevealedLines(count);
      if (count >= codeLines.length && timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }, 26);

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [activePath, codeLines.length, reduce]);

  const selectFile = (path: string) => {
    setActivePath(path);
    setOpenTabs((prev) => (prev.includes(path) ? prev : [...prev, path]));
  };

  const closeTab = (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    setOpenTabs((prev) => {
      const next = prev.filter((p) => p !== path);
      if (activePath === path && next.length > 0) {
        setActivePath(next[next.length - 1]);
      }
      return next.length > 0 ? next : [ideFiles[0].path];
    });
  };

  const toggleFolder = (folder: string) => {
    setExpandedFolders((prev) => ({ ...prev, [folder]: !prev[folder] }));
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const runCommand = (cmd: string) => {
    const clean = cmd.replace(/^>\s*/, "").trim().toLowerCase();
    if (!clean) return;
    if (clean === "clear") {
      setHistory([]);
      return;
    }
    const output = evaluateCommand(cmd);
    setHistory((prev) => [...prev.slice(-4), { command: clean, lines: output }]);
    setActivePanelTab("Terminal");
    setShowBottomPanel(true);
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    runCommand(inputValue);
    setInputValue("");
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    let answer = `Built with ${activeFile.tags.join(", ")}. Switch tabs in the Explorer or run "list --skills" in the Terminal below for the complete stack.`;
    if (lower.includes("java") || lower.includes("spring")) {
      answer =
        "Java 17 & Spring Boot form the core backend layer: clean MVC/DAO separation, DTO validation, PostgreSQL/MySQL persistence, and Swagger UI documentation.";
    } else if (lower.includes("sql") || lower.includes("db") || lower.includes("data")) {
      answer =
        "Relational modeling across PostgreSQL and MySQL (3NF schemas, foreign keys, composite indexes) alongside MongoDB document storage.";
    } else if (lower.includes("contact") || lower.includes("hire") || lower.includes("email")) {
      answer = `Reach Aravinda directly at ${personalInfo.email} or use "Open Mail" in the footer.`;
    }
    setActiveChat({ title: "Custom inquiry", time: "Just now", prompt: q, answer });
    setChatInput("");
  };

  const activeIndex = openTabs.indexOf(activePath);
  const navigateTab = (dir: -1 | 1) => {
    if (openTabs.length <= 1) return;
    const nextIdx = (activeIndex + dir + openTabs.length) % openTabs.length;
    setActivePath(openTabs[nextIdx]);
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      className={`stack-section section-space${isManualFullscreen ? " is-ide-fullscreen" : ""}`}
    >
      <div className="shell">
        <div ref={headingRef} className="ide-stage-heading">
          <div className="section-heading">
            <h2>
              Technical <em>stack.</em>
            </h2>
          </div>
        </div>

      </div>
      <div ref={runwayRef} className="vsc-scroll-runway">
        <div className={`vsc-perspective-stage${isManualFullscreen ? " is-fullscreen" : ""}`}>
          <div
            ref={zoomShellRef}
            className={`vsc-zoom-shell${isManualFullscreen ? " is-fullscreen" : ""}`}
          >
            <div
              className={`vscode-workbench${isManualFullscreen ? " is-manual-fullscreen" : ""}`}
              role="region"
              aria-label="VS Code Technical Stack Workbench"
            >
            {/* 1. VS Code Top Title & Command Bar */}
            <div className="vsc-titlebar">
              <div className="vsc-title-left">
                <span className="vsc-app-badge micro" aria-hidden="true">
                  AA
                </span>
                <nav className="vsc-menubar" aria-label="Editor menu">
                  {["File", "Edit", "Selection", "View", "Go", "Run"].map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="vsc-menu-item"
                      onClick={() => {
                        if (item === "View") setShowSidebar((s) => !s);
                        if (item === "Run") {
                          setShowBottomPanel(true);
                          runCommand("list --skills");
                        }
                        if (item === "Go") setActiveActivity("search");
                      }}
                      data-cursor="interactive"
                    >
                      {item}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="vsc-title-center">
                <button
                  type="button"
                  className="vsc-icon-btn"
                  aria-label="Previous file tab"
                  onClick={() => navigateTab(-1)}
                  data-cursor="interactive"
                >
                  <ArrowLeft size={13} />
                </button>
                <button
                  type="button"
                  className="vsc-icon-btn"
                  aria-label="Next file tab"
                  onClick={() => navigateTab(1)}
                  data-cursor="interactive"
                >
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  className="vsc-command-pill"
                  onClick={() => {
                    setShowSidebar(true);
                    setActiveActivity("search");
                  }}
                  data-cursor="interactive"
                >
                  <MagnifyingGlass size={12} aria-hidden="true" />
                  <span>Aravinda Amarasingha</span>
                </button>
              </div>

              <div className="vsc-title-right">
                <span className="vsc-update-pill micro">STACK v2026</span>
                <button
                  type="button"
                  className={`vsc-icon-btn${showSidebar ? " is-on" : ""}`}
                  aria-label="Toggle Explorer sidebar"
                  onClick={() => setShowSidebar((s) => !s)}
                  data-cursor="interactive"
                >
                  <SidebarSimple size={15} />
                </button>
                <button
                  type="button"
                  className={`vsc-icon-btn${showBottomPanel ? " is-on" : ""}`}
                  aria-label="Toggle Terminal panel"
                  onClick={() => setShowBottomPanel((s) => !s)}
                  data-cursor="interactive"
                >
                  <TerminalWindow size={15} />
                </button>
                <button
                  type="button"
                  className={`vsc-icon-btn${showChatPanel ? " is-on" : ""}`}
                  aria-label="Toggle Stack Assistant panel"
                  onClick={() => setShowChatPanel((s) => !s)}
                  data-cursor="interactive"
                >
                  <ChatCircleText size={15} />
                </button>
                <div className="vsc-win-controls">
                  <button
                    type="button"
                    className="vsc-icon-btn"
                    aria-label="Restore workbench window"
                    onClick={() => setIsManualFullscreen(false)}
                    data-cursor="interactive"
                  >
                    <Minus size={13} />
                  </button>
                  <button
                    type="button"
                    className="vsc-icon-btn"
                    aria-label={isManualFullscreen ? "Restore workbench size" : "Maximize workbench fullscreen"}
                    onClick={() => setIsManualFullscreen((f) => !f)}
                    data-cursor="interactive"
                  >
                    {isManualFullscreen ? <CornersIn size={13} /> : <CornersOut size={13} />}
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Main 4-Column VS Code Body */}
            <div className="vsc-main">
              {/* Activity Bar */}
              <aside className="vsc-activity-bar" aria-label="Workbench views">
                <div className="vsc-activity-top">
                  {[
                    { id: "explorer", label: "Explorer", icon: Files },
                    { id: "search", label: "Search stack", icon: MagnifyingGlass },
                    { id: "git", label: "Source modules", icon: GitBranch, badge: String(ideFiles.length) },
                    { id: "extensions", label: "Skills matrix", icon: SquaresFour },
                  ].map(({ id, label, icon: Icon, badge }) => {
                    const active = activeActivity === id && showSidebar;
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`vsc-act-btn${active ? " is-active" : ""}`}
                        aria-label={label}
                        aria-pressed={active}
                        onClick={() => {
                          if (activeActivity === id && showSidebar) {
                            setShowSidebar(false);
                          } else {
                            setActiveActivity(id as typeof activeActivity);
                            setShowSidebar(true);
                          }
                        }}
                        data-cursor="interactive"
                      >
                        <Icon size={20} weight={active ? "fill" : "regular"} aria-hidden="true" />
                        {badge && <span className="vsc-act-badge">{badge}</span>}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    className="vsc-act-btn"
                    aria-label="Run skills readout"
                    onClick={() => runCommand("list --skills")}
                    data-cursor="interactive"
                  >
                    <Play size={19} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="vsc-act-btn"
                    aria-label="Verify architecture"
                    onClick={() => setActivePanelTab("Problems")}
                    data-cursor="interactive"
                  >
                    <Flask size={19} aria-hidden="true" />
                  </button>
                </div>

                <div className="vsc-activity-bottom">
                  <img
                    src={personalInfo.portrait}
                    alt=""
                    className="vsc-user-avatar"
                    width={26}
                    height={26}
                  />
                  <button
                    type="button"
                    className="vsc-act-btn"
                    aria-label="Open theme settings"
                    onClick={() => selectFile(".vscode/settings.json")}
                    data-cursor="interactive"
                  >
                    <Gear size={19} aria-hidden="true" />
                  </button>
                </div>
              </aside>

              {/* Primary Sidebar (Explorer / Search / Git / Skills) */}
              {showSidebar && (
                <aside ref={sidebarPaneRef} className="vsc-sidebar" aria-label="Workspace sidebar">
                  <div className="vsc-sidebar-header micro">
                    <span>
                      {activeActivity === "explorer"
                        ? "EXPLORER"
                        : activeActivity === "search"
                        ? "SEARCH"
                        : activeActivity === "git"
                        ? "SOURCE CONTROL"
                        : "EXTENSIONS / STACK"}
                    </span>
                    <span className="vsc-sidebar-dots">•••</span>
                  </div>

                  {activeActivity === "explorer" && (
                    <div className="vsc-explorer-body">
                      <div className="vsc-project-root micro">
                        <CaretDown size={12} weight="bold" aria-hidden="true" />
                        <span>ARAVINDA AMARASINGHA</span>
                      </div>

                      <div className="vsc-tree-scroll">
                        {groupedFolders.map(([folder, files]) => {
                          const isOpen = Boolean(expandedFolders[folder]);
                          return (
                            <div key={folder} className="vsc-folder-group">
                              <button
                                type="button"
                                className="vsc-folder-btn"
                                onClick={() => toggleFolder(folder)}
                                aria-expanded={isOpen}
                                data-cursor="interactive"
                              >
                                {isOpen ? (
                                  <CaretDown size={12} aria-hidden="true" />
                                ) : (
                                  <CaretRight size={12} aria-hidden="true" />
                                )}
                                {isOpen ? (
                                  <FolderOpen size={14} className="vsc-folder-ico" aria-hidden="true" />
                                ) : (
                                  <Folder size={14} className="vsc-folder-ico" aria-hidden="true" />
                                )}
                                <span>{folder}</span>
                              </button>

                              {isOpen && (
                                <ul className="vsc-file-list">
                                  {files.map((file) => {
                                    const selected = file.path === activeFile.path;
                                    return (
                                      <li key={file.path}>
                                        <button
                                          type="button"
                                          className={`vsc-file-item${selected ? " is-selected" : ""}`}
                                          onClick={() => selectFile(file.path)}
                                          data-cursor="interactive"
                                        >
                                          <FileCode size={14} aria-hidden="true" />
                                          <span className="vsc-file-name">{file.name}</span>
                                          {file.statusBadge && (
                                            <span className="vsc-git-flag">{file.statusBadge}</span>
                                          )}
                                        </button>
                                      </li>
                                    );
                                  })}
                                </ul>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div className="vsc-sidebar-drawers">
                        <button
                          type="button"
                          className="vsc-drawer-head micro"
                          onClick={() => setShowOutline((o) => !o)}
                          data-cursor="interactive"
                        >
                          {showOutline ? <CaretDown size={11} /> : <CaretRight size={11} />}
                          <span>Outline</span>
                        </button>
                        {showOutline && (
                          <ul className="vsc-outline-list">
                            {activeFile.symbols.map((sym) => (
                              <li key={sym} className="micro">
                                {sym}
                              </li>
                            ))}
                          </ul>
                        )}
                        <div className="vsc-drawer-head micro">
                          <CaretRight size={11} aria-hidden="true" />
                          <span>Timeline</span>
                        </div>
                        <div className="vsc-drawer-head micro">
                          <CaretRight size={11} aria-hidden="true" />
                          <span>Checkpoints</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeActivity === "search" && (
                    <div className="vsc-search-pane">
                      <label htmlFor="vsc-search-input" className="sr-only">
                        Search stack files and skills
                      </label>
                      <input
                        id="vsc-search-input"
                        type="text"
                        className="vsc-search-input"
                        placeholder="Filter files or skills..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      <ul className="vsc-file-list">
                        {filteredFiles.map((file) => (
                          <li key={file.path}>
                            <button
                              type="button"
                              className={`vsc-file-item${file.path === activeFile.path ? " is-selected" : ""}`}
                              onClick={() => selectFile(file.path)}
                              data-cursor="interactive"
                            >
                              <FileCode size={14} aria-hidden="true" />
                              <span className="vsc-file-name">{file.path}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {(activeActivity === "git" || activeActivity === "extensions") && (
                    <div className="vsc-skills-sidebar">
                      {skills.map((group) => (
                        <div key={group.category} className="vsc-skill-group">
                          <div className="vsc-skill-cat micro">{group.category}</div>
                          <div className="vsc-skill-chips">
                            {group.items.map((item) => (
                              <span key={item} className="vsc-skill-chip micro">
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </aside>
              )}

              {/* Center Column: Editor + Bottom Terminal */}
              <div className="vsc-center-column">
                <div ref={editorPaneRef} className="vsc-editor-group">
                  {/* Editor Tabs */}
                  <div className="vsc-tabs-bar" role="tablist" aria-label="Open files">
                    <div className="vsc-tabs-scroll">
                      {openTabs.map((tabPath) => {
                        const file = ideFiles.find((f) => f.path === tabPath);
                        if (!file) return null;
                        const isActive = file.path === activeFile.path;
                        return (
                          <div
                            key={file.path}
                            role="tab"
                            aria-selected={isActive}
                            tabIndex={0}
                            className={`vsc-tab${isActive ? " is-active" : ""}`}
                            onClick={() => setActivePath(file.path)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") setActivePath(file.path);
                            }}
                            data-cursor="interactive"
                          >
                            <FileCode size={13} aria-hidden="true" />
                            <span>{file.name}</span>
                            {file.statusBadge && (
                              <span className="vsc-tab-badge">{file.statusBadge}</span>
                            )}
                            <button
                              type="button"
                              className="vsc-tab-close"
                              aria-label={`Close ${file.name}`}
                              onClick={(e) => closeTab(e, file.path)}
                            >
                              <X size={11} />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      className="vsc-copy-chip micro"
                      onClick={handleCopyCode}
                      data-cursor="interactive"
                    >
                      {copied ? <Check size={12} weight="bold" /> : <Copy size={12} weight="bold" />}
                      <span>{copied ? "COPIED" : "COPY"}</span>
                    </button>
                  </div>

                  {/* Breadcrumb Strip */}
                  <div className="vsc-breadcrumb micro">
                    <span>{activeFile.folder}</span>
                    <CaretRight size={10} aria-hidden="true" />
                    <strong>{activeFile.name}</strong>
                    <span className="vsc-breadcrumb-sep" aria-hidden="true">
                      //
                    </span>
                    <span className="vsc-breadcrumb-summary">{activeFile.summary}</span>
                  </div>

                  {/* Code Canvas + Minimap */}
                  <div className="vsc-code-stage" role="tabpanel" aria-label={activeFile.path}>
                    <div className="vsc-code-scroll">
                      <pre className="ide-code-block">
                        <code>
                          {codeLines.map((line, idx) => (
                            <span
                              key={`${activeFile.path}-${idx}`}
                              className={`ide-code-line${idx < revealedLines ? " is-shown" : ""}${
                                idx === 0 ? " is-cursor-line" : ""
                              }`}
                            >
                              <span className="ide-line-no" aria-hidden="true">
                                {idx + 1}
                              </span>
                              <span className="ide-line-content">{tokenizeLine(line)}</span>
                            </span>
                          ))}
                        </code>
                      </pre>
                    </div>

                    {/* VS Code Right Minimap */}
                    <div className="vsc-minimap" aria-hidden="true">
                      <div className="vsc-minimap-viewport" />
                      {codeLines.map((line, idx) => {
                        const len = Math.min(100, Math.max(10, line.trim().length * 1.4));
                        const isAccent =
                          line.includes("@") || line.includes("CREATE") || line.includes("export");
                        return (
                          <span
                            key={idx}
                            className={`vsc-minimap-line${isAccent ? " is-accent" : ""}`}
                            style={{ width: `${len}%` }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Bottom VS Code Panel (Problems / Output / Debug Console / Terminal / Ports) */}
                {showBottomPanel && (
                  <div ref={bottomPaneRef} className="vsc-bottom-panel">
                    <div className="vsc-panel-header">
                      <div className="vsc-panel-tabs" role="tablist" aria-label="Bottom workbench panels">
                        {PANEL_TABS.map((tab) => (
                          <button
                            key={tab}
                            type="button"
                            role="tab"
                            aria-selected={activePanelTab === tab}
                            className={`vsc-panel-tab micro${activePanelTab === tab ? " is-active" : ""}`}
                            onClick={() => setActivePanelTab(tab)}
                            data-cursor="interactive"
                          >
                            <span>{tab}</span>
                            {tab === "Problems" && <span className="vsc-problems-count">0</span>}
                          </button>
                        ))}
                      </div>

                      <div className="vsc-panel-actions">
                        <span className="vsc-shell-label micro">powershell</span>
                        <div className="vsc-preset-row">
                          {PRESET_COMMANDS.map((cmd) => (
                            <button
                              key={cmd}
                              type="button"
                              className="vsc-preset-chip micro"
                              onClick={() => runCommand(cmd)}
                              data-cursor="interactive"
                            >
                              &gt; {cmd}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          className="vsc-icon-btn"
                          aria-label="Clear terminal"
                          onClick={() => setHistory([])}
                          data-cursor="interactive"
                        >
                          <Trash size={13} />
                        </button>
                        <button
                          type="button"
                          className="vsc-icon-btn"
                          aria-label="Close bottom panel"
                          onClick={() => setShowBottomPanel(false)}
                          data-cursor="interactive"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="vsc-panel-body">
                      {activePanelTab === "Terminal" && (
                        <>
                          <div className="vsc-terminal-log" aria-live="polite">
                            {history.length === 0 ? (
                              <div className="ide-terminal-empty micro">
                                PS F:\Aravinda Amarasingha&gt; Terminal cleared. Run whoami, list --skills, or contact --email.
                              </div>
                            ) : (
                              history.map((entry, idx) => (
                                <div key={`${entry.command}-${idx}`} className="ide-term-entry">
                                  <div className="ide-term-cmd">
                                    PS F:\Aravinda Amarasingha&gt; {entry.command}
                                  </div>
                                  {entry.lines.map((line, lIdx) => (
                                    <div key={lIdx} className="ide-term-line">
                                      {line}
                                    </div>
                                  ))}
                                </div>
                              ))
                            )}
                          </div>
                          <form className="vsc-terminal-input-row" onSubmit={handleTerminalSubmit}>
                            <label htmlFor="vsc-cmd-input" className="sr-only">
                              Run terminal command
                            </label>
                            <span className="vsc-ps-prefix">PS F:\Aravinda Amarasingha&gt;</span>
                            <input
                              id="vsc-cmd-input"
                              type="text"
                              value={inputValue}
                              onChange={(e) => setInputValue(e.target.value)}
                              placeholder="whoami | list --skills | contact --email | clear"
                              className="ide-terminal-input"
                              autoComplete="off"
                            />
                            <button type="submit" className="ide-run-btn micro" data-cursor="interactive">
                              RUN
                            </button>
                          </form>
                        </>
                      )}

                      {activePanelTab === "Problems" && (
                        <div className="vsc-panel-info micro">
                          <WarningCircle size={15} className="vsc-ok-icon" />
                          <span>0 Errors, 0 Warnings — Spring Boot, Django REST, PostgreSQL & React checks verified.</span>
                        </div>
                      )}

                      {activePanelTab === "Output" && (
                        <div className="vsc-panel-info micro">
                          <span>[vite] build verified | [spring-boot] OpenAPI spec active | [postgres] indexed queries ready.</span>
                        </div>
                      )}

                      {activePanelTab === "Debug Console" && (
                        <div className="vsc-panel-info micro">
                          <span>Lenis + GSAP ScrollTrigger active :: 60fps transform pipeline :: Colombo GMT+5:30</span>
                        </div>
                      )}

                      {activePanelTab === "Ports" && (
                        <div className="vsc-ports-grid micro">
                          <span>3000 → React + Vite UI</span>
                          <span>8080 → Spring Boot REST API</span>
                          <span>8000 → Django / DRF Server</span>
                          <span>5432 → PostgreSQL Database</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Secondary Sidebar (VS Code Chat / Stack Assistant) */}
              {showChatPanel && (
                <aside ref={chatPaneRef} className="vsc-chat-sidebar" aria-label="Stack Assistant">
                  <div className="vsc-chat-head micro">
                    <span>CHAT // STACK AI</span>
                    <div className="vsc-chat-tools">
                      <button
                        type="button"
                        className="vsc-icon-btn"
                        aria-label="Reset session"
                        onClick={() => setActiveChat(CHAT_SESSIONS[0])}
                      >
                        <Plus size={13} />
                      </button>
                      <button
                        type="button"
                        className="vsc-icon-btn"
                        aria-label="Hide assistant"
                        onClick={() => setShowChatPanel(false)}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="vsc-chat-sessions">
                    <div className="vsc-sessions-title micro">SESSIONS</div>
                    {CHAT_SESSIONS.map((s) => (
                      <button
                        key={s.title}
                        type="button"
                        className={`vsc-session-item${activeChat.title === s.title ? " is-active" : ""}`}
                        onClick={() => setActiveChat(s)}
                        data-cursor="interactive"
                      >
                        <strong>{s.title}</strong>
                        <span className="micro">{s.time}</span>
                      </button>
                    ))}
                  </div>

                  <div className="vsc-chat-thread">
                    <div className="vsc-chat-bubble-user">{activeChat.prompt}</div>
                    <div className="vsc-chat-bubble-ai">
                      <Sparkle size={13} weight="fill" className="vsc-ai-spark" aria-hidden="true" />
                      <p>{activeChat.answer}</p>
                    </div>
                  </div>

                  <form className="vsc-chat-composer" onSubmit={handleChatSubmit}>
                    <label htmlFor="vsc-chat-input" className="sr-only">
                      Ask about Aravinda&apos;s stack
                    </label>
                    <input
                      id="vsc-chat-input"
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ask about Java, SQL, or React..."
                      className="vsc-chat-input"
                    />
                    <div className="vsc-chat-foot micro">
                      <span>Agent: Aravinda-Spec</span>
                      <button type="submit" className="vsc-chat-send">
                        Ask
                      </button>
                    </div>
                  </form>
                </aside>
              )}
            </div>

            {/* 3. VS Code Bottom Status Bar */}
            <div className="vsc-statusbar micro">
              <div className="vsc-status-left">
                <span className="vsc-status-branch">
                  <GitBranch size={12} weight="bold" aria-hidden="true" /> main*
                </span>
                <span>0 Errors</span>
                <span>0 Warnings</span>
              </div>
              <div className="vsc-status-right">
                <span>Spaces: 2</span>
                <span>UTF-8</span>
                <span>LF</span>
                <span>{activeFile.language}</span>
                <span className="vsc-status-theme">Olive-Lime Theme</span>
                <Bell size={12} aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
