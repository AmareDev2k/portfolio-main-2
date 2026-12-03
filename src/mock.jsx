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
    category: "Other Skills",
    items: ["Problem Solving", "Team Collaboration", "Technical Writing", "Agile"]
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
