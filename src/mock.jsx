export const featuredProjects = [
  {
    id: 'edupulse',
    title: 'EduPulse',
    category: 'Institute management platform',
    description: 'One workspace for class schedules, student records, fee receipts and QR attendance across institute branches.',
    previews: [
      {
        label: 'Landing page', url: 'https://www.eduplus.live',
        image: 'https://res.cloudinary.com/kbvh7thv/image/upload/v1796293686/eduplus-landing.webp', width: 1440, height: 900,
        alt: 'EduPulse landing page with a classroom photograph beside its multi-branch platform introduction.',
      },
      {
        label: 'Web app', url: 'https://app.eduplus.live',
        image: 'https://res.cloudinary.com/kbvh7thv/image/upload/v1796293686/eduplus-app.webp', width: 1440, height: 900,
        alt: 'Public app entry page showing QR attendance, student profiles and class scheduling.',
      },
    ],
  },
  {
    id: 'ndura',
    title: 'Ndura',
    category: 'Travel & mobility',
    description: 'A Sri Lankan car hire website where travellers can explore vehicles, arrange a private driver and plan a trip.',
    previews: [
      {
        label: 'Visit Ndura', url: 'https://www.ndura.lk',
        image: 'https://res.cloudinary.com/kbvh7thv/image/upload/v1796293687/ndura.webp', width: 1440, height: 900,
        alt: 'Ndura homepage with its travel photography and car hire search.',
      },
    ],
  },
  {
    id: 'vandor',
    title: 'Vandor UI',
    category: 'Open-source contribution',
    description: 'I contributed three animated backgrounds to the component library. Explore the contour lines, flowing mesh and reactive dot grid in their live playgrounds.',
    repository: 'https://github.com/vandordev/ui',
    previews: [
      {
        label: 'SimplexTopo', url: 'https://vandor-ui.vercel.app/docs/backgrounds/simplex-topo',
        image: 'https://res.cloudinary.com/kbvh7thv/image/upload/v1796293686/simplex-topo.webp', width: 1340, height: 576,
        alt: 'Thin elevation contours sweeping across the SimplexTopo playground.',
      },
      {
        label: 'FluidMesh', url: 'https://vandor-ui.vercel.app/docs/backgrounds/fluid-mesh',
        image: 'https://res.cloudinary.com/kbvh7thv/image/upload/v1796293685/fluid-mesh.webp', width: 1340, height: 576,
        alt: 'Soft, folded gradients across the FluidMesh playground.',
      },
      {
        label: 'DotMatrix', url: 'https://vandor-ui.vercel.app/docs/backgrounds/dot-matrix',
        image: 'https://res.cloudinary.com/kbvh7thv/image/upload/v1796293685/dot-matrix.webp', width: 1340, height: 576,
        alt: 'A regular grid of dots expanding and fading across the DotMatrix playground.',
      },
    ],
  },
];

export const projects = [
  {
    id: 1,
    title: "Summit Block — Privacy Ad & Tracker Blocker",
    description: "A fast, private, open-source Chrome extension built on Manifest V3. Features native-speed network blocking via Chrome's declarativeNetRequest engine, cosmetic ad container removal, a click-to-hide element picker, zero telemetry, and granular per-site controls.",
    technologies: ["Manifest V3", "declarativeNetRequest", "Chrome API", "JavaScript", "CSS Injection", "Open Source"],
    category: "Browser Extension",
    badge: "NEW",
    link: "https://github.com/AmareDev2k/summit-block",
    docLink: "/summit-block/doc"
  },
  {
    id: 5,
    title: "TalentSync — Online Job Board & Recruitment Portal",
    description: "An end-to-end full-stack recruitment platform connecting job seekers with recruiting employers. Engineered with a secure Django REST Framework (DRF) backend, normalized PostgreSQL database, Simple JWT authentication, and a responsive React frontend. Features role-based access control (RBAC), employer applicant-tracking dashboards, multi-parameter job search with server-side pagination, and automated SMTP email notifications.",
    technologies: ["React", "Django", "Django REST Framework", "PostgreSQL", "Simple JWT", "RBAC", "SMTP Mail"],
    category: "Fullstack Application",
    link: "https://github.com/AmareDev2k/talentsync-fullstack"
  },
  {
    id: 6,
    title: "Amare EDU — Learning Management System",
    description: "A production-grade, feature-rich school and learning management platform built with Django. Engineered with multi-role access control (Superadmin, Lecturer, Student, Parent), academic course hierarchies, automated grade calculation with PDF transcript generation, an interactive timed quiz engine, Stripe & GoPay tuition payment processing, and full multi-language internationalization (i18n).",
    technologies: ["Django", "Python", "Bootstrap 5", "Chart.js", "PostgreSQL", "Stripe API", "ReportLab"],
    category: "Fullstack Platform",
    link: "https://github.com/AmareDev2k/Amare-edu-lms"
  },
  {
    id: 2,
    title: "Pharmaczy — Pharmacy Inventory Management",
    description: "A JavaFX desktop application for managing pharmacy operations including medicines, stock batches, suppliers, sales, and billing, built with Java 17, Maven, and MySQL using a clean MVC architecture.",
    technologies: ["Java 17", "JavaFX", "Maven", "MySQL", "MVC"],
    category: "Desktop Application",
    link: "https://github.com/aravinda-dev2004/Pharmaczy-JavaFx-CW"
  },
  {
    id: 3,
    title: "Thoga Kade — POS System",
    description: "A comprehensive point of sale application for grocery store management featuring customer management, item inventory, real-time order processing, and transaction history using Java and MySQL with layered architecture (DAO pattern).",
    technologies: ["Java", "MySQL", "Layered Architecture", "DAO Pattern", "POS"],
    category: "Desktop Application",
    link: "https://github.com/aravinda-dev2004/Thoga-Kade"
  },
  {
    id: 4,
    title: "Customer Service API",
    description: "A RESTful backend built with Spring Boot for managing customer data, featuring full CRUD operations, Swagger UI documentation, a Thymeleaf frontend, and a responsive Bootstrap 5 interface.",
    technologies: ["Spring Boot", "REST API", "Swagger UI", "Thymeleaf", "Bootstrap 5"],
    category: "Backend",
    link: "https://github.com/aravinda-dev2004/customer-sv"
  }
];

export const skills = [
  {
    category: "Languages",
    items: ["Java", "Python", "JavaScript", "SQL"]
  },
  {
    category: "Backend",
    items: ["Django / DRF", "Spring Boot", "REST APIs", "System Architecture", "OOP Design"]
  },
  {
    category: "Database",
    items: ["PostgreSQL", "MySQL", "Relational Databases", "Data Modeling", "MongoDB"]
  },
  {
    category: "Frontend",
    items: ["React", "JavaScript", "HTML5 & CSS3", "Tailwind CSS"]
  },
  {
    category: "Tools & Concepts",
    items: ["Git & GitHub", "Docker", "Simple JWT", "Data Structures", "Algorithms"]
  },
  {
    category: "Agent Skills",
    items: [
      "addyosmani/agent-skills",
      "mattpocock/skills",
      "Leonxlnx/taste-skill",
      "obra/superpowers"
    ]
  },
  {
    category: "Other Skills",
    items: ["Problem Solving", "Team Collaboration", "Technical Writing", "Agile"]
  }
];

export const ideFiles = [
  {
    path: "backend/spring-boot.java",
    folder: "backend",
    name: "spring-boot.java",
    language: "JAVA 17 // SPRING BOOT",
    statusBadge: "M",
    symbols: ["CustomerController", "findById()", "create()", "CustomerService"],
    summary: "Layered REST services, DTO validation, MVC/DAO separation, and OpenAPI Swagger documentation.",
    tags: ["Java 17", "Spring Boot", "REST APIs", "OOP Design", "Swagger UI"],
    code: `package lk.aravinda.portfolio.api;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @GetMapping("/{id}")
    public ResponseEntity<CustomerDto> findById(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getVerifiedCustomer(id));
    }

    @PostMapping
    public ResponseEntity<CustomerDto> create(@Valid @RequestBody CreateCustomerReq req) {
        CustomerDto saved = customerService.register(req);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }
}`
  },
  {
    path: "backend/django-api.py",
    folder: "backend",
    name: "django-api.py",
    language: "PYTHON // DJANGO REST",
    statusBadge: "U",
    symbols: ["ApplicationViewSet", "get_queryset()", "CursorPagePagination"],
    summary: "Role-based access control, Simple JWT authentication, server-side filtering, and SMTP pipelines.",
    tags: ["Python", "Django / DRF", "Simple JWT", "RBAC", "SMTP Mail"],
    code: `from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Application
from .permissions import IsEmployerOrApplicant
from .pagination import CursorPagePagination

class ApplicationViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsEmployerOrApplicant]
    pagination_class = CursorPagePagination

    def get_queryset(self):
        user = self.request.user
        base_qs = Application.objects.select_related("job", "candidate")

        if user.role == "EMPLOYER":
            return base_qs.filter(job__company_id=user.company_id)

        return base_qs.filter(candidate=user)`
  },
  {
    path: "frontend/react-ui.tsx",
    folder: "frontend",
    name: "react-ui.tsx",
    language: "TYPESCRIPT // REACT 18",
    statusBadge: "M",
    symbols: ["SystemStatusPill", "StatusProps", "useState"],
    summary: "Responsive React interfaces with Tailwind CSS, Framer Motion, GSAP ScrollTrigger, and WebGL/Canvas.",
    tags: ["React", "JavaScript", "Tailwind CSS", "HTML5 & CSS3", "Motion / GSAP"],
    code: `import { useState } from "react";

interface StatusProps {
  endpoint: string;
  latencyMs: number;
}

export function SystemStatusPill({ endpoint, latencyMs }: StatusProps) {
  const [state] = useState<"idle" | "online">("online");

  return (
    <div className="flex items-center gap-3 font-mono text-xs">
      <span
        className="h-2 w-2 rounded-full bg-[#D2FF00]"
        data-state={state}
        aria-hidden="true"
      />
      <span>{endpoint}</span>
      <span className="tabular-nums opacity-75">{latencyMs}ms</span>
    </div>
  );
}`
  },
  {
    path: "database/postgresql.sql",
    folder: "database",
    name: "postgresql.sql",
    language: "SQL // RELATIONAL SCHEMA",
    statusBadge: "",
    symbols: ["attendance_records", "idx_attendance_session"],
    summary: "Normalized relational data modeling across PostgreSQL and MySQL with indexed query paths and MongoDB fluency.",
    tags: ["PostgreSQL", "MySQL", "Relational Databases", "Data Modeling", "MongoDB"],
    code: `-- Normalized multi-branch attendance & fee ledger schema
CREATE TABLE attendance_records (
    id          BIGSERIAL PRIMARY KEY,
    student_id  BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    session_id  BIGINT NOT NULL REFERENCES class_sessions(id),
    marked_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    method      VARCHAR(16) NOT NULL CHECK (method IN ('QR_SCAN', 'MANUAL')),
    UNIQUE (student_id, session_id)
);

CREATE INDEX idx_attendance_session
    ON attendance_records (session_id, marked_at DESC);`
  },
  {
    path: "devops/docker.yml",
    folder: "devops",
    name: "docker.yml",
    language: "YAML // CONTAINERS & CI",
    statusBadge: "",
    symbols: ["services.api", "services.postgres"],
    summary: "Containerized local environments, reproducible Maven/Vite builds, Git workflows, and edge deployment.",
    tags: ["Docker", "Git & GitHub", "Vercel", "Maven", "Agile"],
    code: `services:
  api:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      SPRING_PROFILES_ACTIVE: prod
      DB_HOST: postgres
    depends_on:
      postgres:
        condition: service_healthy

  postgres:
    image: postgres:16-alpine
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      retries: 5`
  },
  {
    path: ".vscode/settings.json",
    folder: ".vscode",
    name: "settings.json",
    language: "JSON // WORKBENCH THEME",
    statusBadge: "",
    symbols: ["workbench.colorTheme", "editor.fontFamily"],
    summary: "Portfolio theme configuration pairing JetBrains Mono with Deep Charcoal (#11130F) and Electric Lime (#D2FF00).",
    tags: ["JetBrains Mono", "#11130F", "#D2FF00", "Editor Config"],
    code: `{
  "workbench.colorTheme": "Aravinda Olive-Lime Dark",
  "editor.fontFamily": "'JetBrains Mono', 'Geist Mono', monospace",
  "editor.fontLigatures": true,
  "editor.minimap.enabled": true,
  "workbench.colorCustomizations": {
    "editor.background": "#131510",
    "sideBar.background": "#161813",
    "activityBar.background": "#11130F",
    "tab.activeBorderTop": "#D2FF00"
  }
}`
  },
  {
    path: "docs/architecture.md",
    folder: "docs",
    name: "architecture.md",
    language: "MARKDOWN // ARCHITECTURE SPEC",
    statusBadge: "U",
    symbols: ["# Aravinda Amarasingha", "## Focus Areas", "## Operating Principle"],
    summary: "Full-stack engineering discipline: clean data structures, algorithms, documentation, and team delivery.",
    tags: ["Data Structures", "Algorithms", "Problem Solving", "Technical Writing", "Team Collaboration"],
    code: `# Aravinda Amarasingha — Engineering Stack

## Focus Areas
- Backend Systems: Java 17, Spring Boot, Django REST Framework
- Data Layer: PostgreSQL, MySQL, normalized schemas & indexing
- Frontend Craft: React, Tailwind CSS, GSAP, Lenis, Canvas 2D
- Fundamentals: OOP Design, Data Structures, Algorithms, Git

## Operating Principle
Measure query cost, latency targets, and authorization boundaries before UI polish.`
  },
  {
    path: "agent-skills/registry.md",
    folder: "agent-skills",
    name: "registry.md",
    language: "MARKDOWN // AGENT SKILLS",
    statusBadge: "M",
    symbols: ["# Curated Agent Skills", "## Workflow Packs", "## Design & Code Quality"],
    summary: "Curated AI engineering, TypeScript craftsmanship, UI taste, and multi-agent superpowers repositories.",
    tags: ["Agent Skills", "Addy Osmani", "Matt Pocock", "Taste Skill", "Superpowers"],
    code: `# Curated AI Coding Agent Skills Registry

## Engineering Workflow & Craft
- Addy Osmani Agent Skills: https://github.com/addyosmani/agent-skills
  -> Web performance audits, accessibility checks, and production code review disciplines.
- Matt Pocock Skills: https://github.com/mattpocock/skills
  -> Strict TypeScript architecture, type safety guardrails, and refactor precision.

## UI Taste & Anti-Slop Design
- Leonxlnx Taste Skill: https://github.com/Leonxlnx/taste-skill
  -> High-craft visual design systems, layout discipline, and anti-templated frontends.

## Multi-Agent Delivery & Verification
- Obra Superpowers: https://github.com/obra/superpowers/tree/main/skills
  -> Structured planning, subagent execution, TDD, systematic debugging, and proof-before-claims.`
  },
  {
    path: "agent-skills/superpowers.json",
    folder: "agent-skills",
    name: "superpowers.json",
    language: "JSON // OBRA SUPERPOWERS",
    statusBadge: "U",
    symbols: ["superpowers.source", "superpowers.skills"],
    summary: "Superpowers modular workflow skills including planning, debugging, TDD, and verification.",
    tags: ["Superpowers", "Agent Workflows", "Verification", "TDD"],
    code: `{
  "source": "https://github.com/obra/superpowers/tree/main/skills",
  "skills": [
    "diagnosing-superpowers",
    "dispatching-parallel-agents",
    "executing-plans",
    "finishing-a-development-branch",
    "receiving-code-review",
    "requesting-code-review",
    "subagent-driven-development",
    "systematic-debugging",
    "test-driven-development",
    "using-git-worktrees",
    "using-superpowers",
    "verification-before-completion",
    "writing-plans",
    "writing-skills"
  ]
}`
  },
  {
    path: "agent-skills/design-craft.md",
    folder: "agent-skills",
    name: "design-craft.md",
    language: "MARKDOWN // TASTE & TS SKILLS",
    statusBadge: "",
    symbols: ["## Installed Packs", "## Verification Loop"],
    summary: "Frontend taste rules, TypeScript cleanliness, and agent skill integration guidelines.",
    tags: ["Taste Skill", "Addy Osmani", "Matt Pocock", "Verification"],
    code: `# Frontend Taste & TypeScript Skill Configuration

## Installed Packs
1. Addy Osmani Agent Skills: https://github.com/addyosmani/agent-skills
2. Matt Pocock TypeScript Skills: https://github.com/mattpocock/skills
3. Leonxlnx Design Taste Skill: https://github.com/Leonxlnx/taste-skill
4. Obra Superpowers Skills: https://github.com/obra/superpowers/tree/main/skills

## Verification Loop
- Verify live DOM rendering, contrast, and clean builds before closing any task.`
  }
];

export const education = [
  {
    id: 1,
    degree: "Diploma in Software Engineering",
    institution: "Institute of Computer Engineering Technology (iCET)",
    period: "Jul 2025 – Jul 2026",
    description: "Comprehensive study of software engineering principles, modern frameworks, and full-stack development."
  },
  {
    id: 2,
    degree: "Advanced certificate in Information and communication technology",
    institution: "SIBA CAMPUS (Sri Lanka International Buddhist Academy)",
    period: "Nov 2024 – Jan 2025",
    description: "Foundational training in IT concepts, systems, and communication technology."
  },
  {
    id: 3,
    degree: "Course in English Language",
    institution: "University of Colombo",
    period: "Apr 2024 – Nov 2024",
    description: "Advanced proficiency in professional and technical English communication."
  }
];

export const personalInfo = {
  portrait: "https://res.cloudinary.com/kbvh7thv/image/upload/v1796293763/my.png",
  name: "Aravinda Amarasingha",
  title: "Full Stack Developer | Java Specialist",
  tagline: "Building Strong Fundamentals in Java, Databases & Backend Development",
  about: "I'm a dedicated software engineer with a strong foundation in Java, backend development, and system architecture. I focus on writing clean, efficient code and understanding how systems work at a deeper level. Currently expanding my skills in full-stack development with modern web technologies.",
  email: "supunaravinda2004@gmail.com",
  github: "https://github.com/AmareDev2k",
  linkedin: "https://linkedin.com/in/aravinda-amarasingha-271b8020b",
  buyMeACoffee: "https://buymeacoffee.com/supunaravid",
  patreon: "https://www.patreon.com/cw/aravinda_dev2004"
};
