export type PrototypeMode = "atmospheric" | "cockpit" | "tactile" | "swiss";

export interface ModeMeta {
  id: PrototypeMode;
  code: string;
  label: string;
  shortLabel: string;
  inspiration: string;
  tagline: string;
}

export interface ProjectCaseStudy {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  year: string;
  category: "Enterprise & SaaS" | "Product & Mobile UX" | "Research & Teardown" | "Framer & Web" | "Branding & Visual";
  role: string;
  headlineMetric: string;
  secondaryMetric: string;
  summary: string;
  problem: string;
  research: string;
  solution: string;
  impact: string[];
  tags: string[];
  image: string;
  featured: boolean;
  inDevelopment?: boolean;
  liveUrl?: string;
  behanceUrl?: string;
  mediumUrl?: string;
  dribbbleUrl?: string;
  designTokens: {
    palette: { hex: string; name: string }[];
    typography: string;
    accessibility: string;
  };
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  team: string;
  location: string;
  period: string;
  highlights: string[];
  stack: string[];
}

export interface SkillGroup {
  id: string;
  title: string;
  subtitle: string;
  items: { name: string; level: string; proof: string }[];
}

export interface CertificationItem {
  code: string;
  provider: string;
  title: string;
  period: string;
  focus: string;
  image: string;
  takeaway: string;
  skills: string[];
  credentialId?: string;
  credentialUrl?: string;
}

export const PROTOTYPE_MODES: ModeMeta[] = [
  {
    id: "atmospheric",
    code: "01",
    label: "Atmospheric Sky",
    shortLabel: "Sky Studio",
    inspiration: "codeofsagar.in + Recruiter Fast-Track",
    tagline: "Live Day/Sunset/Night GLSL sky shader, 3D centerpiece, Swiss grid & recruiter bar",
  },
  {
    id: "cockpit",
    code: "02",
    label: "100vh HUD Cockpit",
    shortLabel: "HUD Cockpit",
    inspiration: "herasymenkox.com + carterogunsola.com",
    tagline: "Zero-scroll dark cockpit, acid-lime telemetry, SLIDER || LIST toggle & dual selector",
  },
  {
    id: "tactile",
    code: "03",
    label: "Tactile Design Desk",
    shortLabel: "Tactile Desk",
    inspiration: "arcmarumo.com + codeofsagar.in Craft",
    tagline: "Studio CRT frame, manila case-study folders, VHS deck & sketch-to-code notepad",
  },
  {
    id: "swiss",
    code: "04",
    label: "Swiss Editorial",
    shortLabel: "Swiss Minimal",
    inspiration: "Classic Product Designer Case-Study Grid",
    tagline: "Ultra-fast paper-white editorial clarity built for 30-second HR screening",
  },
];

export const PROFILE = {
  name: "Sri Sakthi Kumar M",
  monogram: "SK",
  handle: "srisakthikumar",
  title: "UI/UX Designer & UI Developer",
  tagline: "Interfaces That Earn Trust. Flows That Ship Clean.",
  recruiterPitch:
    "UI/UX Designer with 1.5+ years on a 59-module B2B logistics SaaS platform. I research with real users, craft WCAG AA Figma design systems, and ship responsive frontend code.",
  location: "Bengaluru, Karnataka, India",
  timezone: "Asia/Kolkata",
  gmtLabel: "GMT +5:30",
  availability: "Open to Full-Time UI/UX & Product Design Roles",
  noticeWindow: "Available Immediately / Fast Onboarding",
  email: "srisakthikumar03@gmail.com",
  phone: "+91 8438882252",
  resumePath: "/Sri_Sakthi_Kumar_Resume.pdf",
  resumeFileName: "Sri_Sakthi_Kumar_M_Resume.pdf",
  connections: [
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "/in/srisakthikumar",
      url: "https://www.linkedin.com/in/srisakthikumar",
      category: "Network",
      blurb: "Career timeline, experience proof & direct recruiter messaging",
    },
    {
      id: "behance",
      label: "Behance",
      handle: "Case Studies",
      url: "https://www.behance.net/gallery/259540265/Namma-Vazhi",
      category: "Design",
      blurb: "Full-length UX teardowns, UI kits & visual process boards",
    },
    {
      id: "medium",
      label: "Medium",
      handle: "@srisakthikumar03",
      url: "https://medium.com/@srisakthikumar03",
      category: "Writing",
      blurb: "Product thinking notes, UX research & accessibility essays",
    },
    {
      id: "dribbble",
      label: "Dribbble",
      handle: "/srisakthikumar",
      url: "https://dribbble.com/srisakthikumar",
      category: "Shots",
      blurb: "Interface explorations, micro-interactions & design tokens",
    },
    {
      id: "framer",
      label: "Framer Live",
      handle: "srisakthikumar.framer.website",
      url: "https://srisakthikumar.framer.website/",
      category: "Portfolio",
      blurb: "Interactive Framer production builds & live prototypes",
    },
    {
      id: "nammavazhi",
      label: "Namma Vazhi Live",
      handle: "namma-vazhi.vercel.app",
      url: "https://namma-vazhi.vercel.app/",
      category: "Shipped App",
      blurb: "45,403-stop Tamil Nadu bus transit web app live on Vercel",
    },
  ],
};

export const HERO_IMPACT_METRICS = [
  {
    value: "-75%",
    label: "Booking Errors",
    context: "4 in 10 → 1 in 10 at Flow Logistics",
  },
  {
    value: "-35%",
    label: "Task Time",
    context: "10m → 6.5m (+25% completion)",
  },
  {
    value: "79 → 97",
    label: "Lighthouse A11y",
    context: "WCAG AA across 59 SaaS modules",
  },
  {
    value: "6 / 10",
    label: "Interview Lift",
    context: "Freelance Framer client (up from 1/10)",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "flow-logistics",
    company: "Flow Logistics Solution LLP",
    role: "UI/UX Designer & UI Developer",
    team: "Product Team of 5",
    location: "Bengaluru, India",
    period: "Aug 2025 – Present",
    highlights: [
      "Reduced booking errors from 4 in 10 to 1 in 10 (75%) by redesigning 20+ booking and operational screens in Figma with mandatory-field hierarchy, validated with 15+ client-side users.",
      "Cut booking time by 35% (10 to 6.5 min via Google Analytics before/after) and raised task completion by 25% by rebuilding the flow in HTML5, CSS3, and JavaScript inside ASP.NET views.",
      "Lifted Lighthouse accessibility score from 79 to 97 by creating 25+ reusable Figma components and shipping WCAG AA contrast fixes and keyboard states across 59 modules.",
      "Led UX audits across 15+ releases, resolving 8 friction points and trimming client-feedback revisions and team rework by 20%.",
    ],
    stack: ["Figma", "Design Systems", "HTML5 / CSS3", "JavaScript", "ASP.NET Views", "WCAG 2.1 AA", "Google Analytics"],
  },
  {
    id: "freelance",
    company: "Freelance & Self-Initiated Product Work",
    role: "UI/UX Designer",
    team: "Solo / Direct Client",
    location: "Tirupur, India",
    period: "Nov 2024 – Jul 2025",
    highlights: [
      "Designed and published a conversion-focused video editor portfolio in Framer in 2 weeks; client reported interview calls rising from 1 to 6 per 10 applications.",
      "Prototyped 30+ mobile screens with user flows and journey maps for InterPlan, a personal finance app; peer review with 6+ reviewers surfaced and closed 3 usability issues.",
    ],
    stack: ["Figma", "Framer", "User Flows", "Journey Mapping", "Prototyping"],
  },
];

export const EDUCATION = [
  {
    institution: "Gobi Arts & Science College",
    degree: "Bachelor of Science in Computer Science",
    score: "CGPA: 7.35 / 10",
    period: "Jun 2021 – May 2024",
    location: "Erode, Tamil Nadu",
  },
];

// Full LinkedIn Licenses & Certifications list + verified certificate images
export const CERTIFICATIONS: CertificationItem[] = [
  {
    code: "01",
    provider: "Grid and Goal",
    title: "Advance Program in AI Powered UI/UX Design & Product Thinking",
    period: "Issued Dec 2026",
    focus: "AI UX Systems · Product Strategy · Research Synthesis",
    image: "/certs/grid-and-goal.jpg",
    takeaway:
      "Completed advanced program applying AI research synthesis, prompt-assisted WCAG accessibility QA, and product strategy to SaaS systems.",
    skills: ["AI UX Systems", "Product Strategy", "Research Synthesis"],
    credentialUrl: "https://www.linkedin.com/in/srisakthikumar/details/certifications/",
  },
  {
    code: "02",
    provider: "FutureLearn · Accenture",
    title: "Digital Skills: User Experience — Accenture",
    period: "Issued Nov 2026",
    focus: "UX Foundations · User Journeys · Testing Principles",
    image: "/certs/futurelearn-accenture.svg",
    takeaway:
      "Certified in end-to-end UX fundamentals, information architecture, wireframing, and structured usability evaluation.",
    skills: ["UX Foundations", "User Journeys", "Usability Testing"],
    credentialId: "h5xuglh",
    credentialUrl: "https://www.futurelearn.com/certificates/h5xuglh",
  },
  {
    code: "03",
    provider: "Fortune Innovatives",
    title: "UI & UX, Graphic Design",
    period: "Issued Jul 2025",
    focus: "Figma Prototyping · Adobe XD & Photoshop · Visual Systems",
    image: "/certs/fortune-innovatives.jpg",
    takeaway:
      "Comprehensive certification in visual hierarchy, responsive grids, design tokens, Adobe XD/Photoshop, and high-fidelity Figma prototyping.",
    skills: ["Adobe XD", "Adobe Photoshop", "Figma Prototyping", "Visual Systems"],
    credentialId: "FIC0473",
    credentialUrl: "https://drive.google.com/file/d/1GQnS8O0V8Ut6QYpH2pD2mk1pmQTAsKnA/view?usp=drivesdk",
  },
  {
    code: "04",
    provider: "Skill Dragon",
    title: "UI/UX Internship",
    period: "Issued Dec 2024",
    focus: "UI/UX Design · A/B Testing · Product Execution",
    image: "/certs/skill-dragon-internship.jpg",
    takeaway:
      "Completed hands-on UI/UX internship covering live product sprints, A/B usability validation, and multi-screen design delivery.",
    skills: ["UI/UX Design", "A/B Testing", "Design Sprints"],
    credentialUrl: "https://www.linkedin.com/in/srisakthikumar/details/certifications/",
  },
  {
    code: "05",
    provider: "Careerflow.ai",
    title: "Optimized LinkedIn Profile",
    period: "Issued Dec 2024",
    focus: "Personal Branding · Recruiter SEO · Portfolio Storytelling",
    image: "/certs/careerflow-linkedin.jpg",
    takeaway:
      "Verified optimization program structuring recruiter-ready case narrative and measurable UX impact metrics.",
    skills: ["Portfolio Strategy", "Recruiter Clarity", "Personal Brand"],
    credentialId: "899341945014",
    credentialUrl: "https://app.careerflow.ai/certificate/899341945014",
  },
  {
    code: "06",
    provider: "Skill Dragon",
    title: "UI/UX Masterclass",
    period: "Issued Nov 2024",
    focus: "Interaction Design · Prototyping · 14+ Core UX Skills",
    image: "/certs/skill-dragon-uiux-masterclass.jpg",
    takeaway:
      "Intensive UI/UX masterclass spanning interaction design, micro-flows, prototyping, and responsive component design.",
    skills: ["Interaction Design", "Prototyping", "Design Thinking"],
    credentialUrl: "https://www.linkedin.com/in/srisakthikumar/details/certifications/",
  },
  {
    code: "07",
    provider: "Skill Dragon",
    title: "Canva Graphics Design Master",
    period: "Issued Sep 2024",
    focus: "Poster Design · Brand Visuals · Social Storytelling",
    image: "/certs/skill-dragon-canva.jpg",
    takeaway:
      "Mastered rapid campaign visual production, typography pairing, poster layout systems, and brand collateral creation.",
    skills: ["Poster Design", "Canva", "Visual Hierarchy"],
    credentialId: "66d47cd1d3b0ef444add9173",
    credentialUrl: "https://www.linkedin.com/in/srisakthikumar/details/certifications/",
  },
  {
    code: "08",
    provider: "Udemy",
    title: "Adobe Photoshop CC — Essentials Training Course",
    period: "Issued Jul 2024",
    focus: "Adobe Photoshop · Compositing · Motion & Retouching",
    image: "/certs/udemy-photoshop.jpg",
    takeaway:
      "Completed practical Photoshop CC essentials covering masking, non-destructive retouching, UI assets, and motion graphics.",
    skills: ["Adobe Photoshop", "Animation", "Image Editing"],
    credentialId: "UC-2cd4b2be-e0ef-4211-8e88-860907dc0b22",
    credentialUrl: "https://ude.my/UC-2cd4b2be-e0ef-4211-8e88-860907dc0b22",
  },
  {
    code: "09",
    provider: "Udemy",
    title: "Figma UI UX Design",
    period: "Issued Jun 2024",
    focus: "User Interface Design · Wireframing · Auto Layout",
    image: "/certs/udemy-figma.jpg",
    takeaway:
      "Hands-on Figma mastery from low-fidelity wireframes to interactive clickable prototypes and scalable UI kits.",
    skills: ["User Interface Design", "Wireframing", "Figma Components"],
    credentialId: "UC-c82a3782-d3b2-4d7c-9dc2-b8a1b8bc1abf",
    credentialUrl: "https://ude.my/UC-c82a3782-d3b2-4d7c-9dc2-b8a1b8bc1abf",
  },
  {
    code: "10",
    provider: "ExcelR",
    title: "Application Based Program on Adv Excel, PowerPoint and Word",
    period: "Issued Nov 2022",
    focus: "Data Analysis · Executive Decks · Structured Reporting",
    image: "/certs/excelr-office.svg",
    takeaway:
      "Applied spreadsheet modeling, pivot analytics, and structured presentation reporting across real business datasets.",
    skills: ["Advanced Excel", "Data Reporting", "PowerPoint Decks"],
    credentialUrl: "https://www.linkedin.com/in/srisakthikumar/details/certifications/",
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "design-ux",
    title: "Design & UX Research",
    subtitle: "Discovery to WCAG-compliant systems",
    items: [
      { name: "Figma Auto Layout & Tokens", level: "Core", proof: "25+ reusable system components" },
      { name: "Design Systems", level: "Core", proof: "59-module enterprise SaaS library" },
      { name: "User Research & Interviews", level: "Core", proof: "18–22 user studies per project" },
      { name: "Usability Testing & Heuristic Audits", level: "Core", proof: "15+ release audits, 8 friction fixes" },
      { name: "Information Architecture & Flows", level: "Core", proof: "5+ steps → 3 streamlined approvals" },
      { name: "WCAG 2.1 AA Accessibility", level: "Core", proof: "Lighthouse A11y lifted 79 → 97" },
    ],
  },
  {
    id: "frontend-handoff",
    title: "Frontend & Design Engineering",
    subtitle: "Bridging Figma to production code",
    items: [
      { name: "HTML5 / CSS3 / Tailwind", level: "Production", proof: "Shipped booking & ops UI views" },
      { name: "JavaScript / React / Next.js", level: "Production", proof: "Built live transit & portfolio web apps" },
      { name: "ASP.NET Views Integration", level: "Production", proof: "Direct UI implementation with dev team" },
      { name: "Responsive & Mobile-First UI", level: "Production", proof: "38-district mobile transit platform" },
      { name: "Design QA & Dev Handoff", level: "Production", proof: "20% reduction in rework cycles" },
    ],
  },
  {
    id: "tools-ai",
    title: "Tools, Analytics & AI Workflows",
    subtitle: "Modern AI-augmented product speed",
    items: [
      { name: "Figma / Framer / Webflow", level: "Daily", proof: "2-week Framer launch → 6x calls" },
      { name: "Google Analytics", level: "Applied", proof: "Measured 35% booking time drop" },
      { name: "Claude / ChatGPT / Codex / Copilot", level: "Daily", proof: "AI-assisted WCAG & frontend delivery" },
      { name: "Git / GitHub & Agile Scrum", level: "Daily", proof: "Cross-functional 5-person squad" },
      { name: "Photoshop & Midjourney", level: "Applied", proof: "Visual storytelling & brand assets" },
    ],
  },
];

export const PROCESS_STEPS = [
  {
    id: "listen",
    step: "01",
    title: "Listen & Diagnose",
    duration: "Discovery",
    summary:
      "Start with real user interviews, support logs, and heuristic audits before opening Figma. In ClientFlow, interviewing 22 agency users revealed 14/22 lost leads inside WhatsApp—instantly defining our top 3 priorities.",
    deliverables: ["User Interviews", "Survey Synthesis", "Heuristic Audit", "Problem Framing"],
  },
  {
    id: "shape",
    step: "02",
    title: "Shape & Flow",
    duration: "Architecture",
    summary:
      "Map zero-dead-end user journeys, mandatory-field hierarchy, and clear edge-case states. Simplify 5+ fragmented steps into 3 role-based actions so users never guess what happens next.",
    deliverables: ["Information Architecture", "Task Flows", "Low-Fi Wireframes", "Edge-Case Mapping"],
  },
  {
    id: "build",
    step: "03",
    title: "Craft & Systemize",
    duration: "UI + Code",
    summary:
      "Design tokenized Figma Auto Layout systems with WCAG 2.1 AA contrast built in—then prototype, test with real participants, and ship directly in HTML5, CSS3, JS, or Framer.",
    deliverables: ["Design Tokens", "Figma Component Kit", "Usability Testing", "Frontend Handoff / Code"],
  },
  {
    id: "launch",
    step: "04",
    title: "Measure & Iterate",
    duration: "Impact",
    summary:
      "Validate post-launch with Google Analytics, task-completion benchmarks, and Lighthouse audits. At Flow Logistics, iteration cut booking errors by 75% and raised accessibility from 79 to 97.",
    deliverables: ["GA4 Funnel Tracking", "Accessibility QA", "Release Audits", "Continuous Polish"],
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: "namma-vazhi",
    code: "01",
    title: "Namma Vazhi — TN Bus Discovery",
    subtitle: "Mobile-first transit intelligence across 38 Tamil Nadu districts",
    year: "2026",
    category: "Product & Mobile UX",
    role: "UI/UX Designer & Solo Developer",
    headlineMetric: "45,403 Stops · 15,524 Routes",
    secondaryMetric: "15m → 2m Admin Route Updates",
    summary:
      "Built a mobile-first bus discovery platform for town and rural Tamil Nadu with 5 km nearby-stops search, 2-leg transfer routing, honest Estimated/Scheduled badges instead of fake GPS, and an audit-logged admin portal.",
    problem:
      "Town and rural commuters in Tamil Nadu had no trustworthy schedule visibility, while apps claiming fake live GPS eroded commuter trust when buses were unequipped.",
    research:
      "Conducted user interviews and surveys with daily town commuters to map departure anxiety, walking-to-stop thresholds (5 km radius), and multi-leg transfer pain points.",
    solution:
      "Designed a crisp mobile-first companion showing 'Leave in X min' urgency badges, honest 'Based on schedule / Estimated' transparency, 2-leg transfer routing, and an inline admin portal cutting route edits from 15 min to 2 min.",
    impact: [
      "Covers 45,403 stops, 15,524 routes, and all 38 districts of Tamil Nadu.",
      "Reduced admin route moderation from 15 min to 2 min via 1-click approval & inline editing.",
      "Launched live to 53 visitors and 124 page views within the first 4 days.",
    ],
    tags: ["UX Research", "Mobile-First UI", "Transit System", "Shipped Live"],
    image: "/projects/namma_vazhi.jpg",
    featured: true,
    liveUrl: "https://namma-vazhi.vercel.app/",
    behanceUrl: "https://www.behance.net/gallery/259540265/Namma-Vazhi",
    designTokens: {
      palette: [
        { hex: "#1D4ED8", name: "Transit Blue" },
        { hex: "#0F172A", name: "Commuter Ink" },
        { hex: "#10B981", name: "On-Time Mint" },
        { hex: "#F1F5F9", name: "Cloud Surface" },
      ],
      typography: "Plus Jakarta Sans + Tabular Numerals",
      accessibility: "High-contrast outdoor sunlight legibility (WCAG AA)",
    },
  },
  {
    id: "client-flow",
    code: "02",
    title: "ClientFlow — Client Acquisition Portal",
    subtitle: "Role-based agency enquiry inbox, proposal pipeline & client sign-off",
    year: "2026",
    category: "Enterprise & SaaS",
    role: "UI/UX Designer",
    headlineMetric: "5+ Steps → 3 Streamlined Steps",
    secondaryMetric: "22 Agency Interviews · 15+ Tested",
    summary:
      "A lightweight client acquisition portal designed so creative agencies never lose warm opportunities inside scattered WhatsApp chats, emails, and sticky notes.",
    problem:
      "Agencies and freelancers lose high-intent enquiries across disconnected chat threads and chase clients through slow multi-step proposal approvals.",
    research:
      "Surveyed and interviewed 22 agency users—discovering 14 of 22 actively lose client enquiries in WhatsApp or email—which directly shaped 3 core product priorities.",
    solution:
      "Created 2 focused role-based flows (an urgency-first Agency Enquiry Inbox + AI follow-up assistant, and a frictionless Client Sign-Off view), compressing approval from 5+ steps to 3.",
    impact: [
      "14 of 22 surveyed agencies validated the exact enquiry-loss problem.",
      "Compressed proposal approval from 5+ scattered steps into 3 unified actions.",
      "Prototype usability-tested with 15+ target users before handoff.",
    ],
    tags: ["B2B SaaS", "User Interviews", "Approval Flows", "Figma"],
    image: "/projects/client_flow.png",
    featured: true,
    behanceUrl: "https://www.behance.net/gallery/258610217/Client-Flow",
    designTokens: {
      palette: [
        { hex: "#072617", name: "Deep Pine" },
        { hex: "#A3E635", name: "Signal Lime" },
        { hex: "#F7FAF5", name: "Paper Mint" },
        { hex: "#111827", name: "Slate Ink" },
      ],
      typography: "Space Grotesk + Inter",
      accessibility: "Role-separated visual hierarchy & AA contrast cards",
    },
  },
  {
    id: "flow-b2b-logistics",
    code: "03",
    title: "Flow B2B Logistics SaaS Platform",
    subtitle: "Enterprise dispatch, booking hierarchy & WCAG AA system across 59 modules",
    year: "2025–2026",
    category: "Enterprise & SaaS",
    role: "UI/UX Designer & UI Developer (Team of 5)",
    headlineMetric: "75% Fewer Booking Errors",
    secondaryMetric: "Lighthouse A11y 79 → 97",
    summary:
      "Production redesign and frontend implementation of a 59-module enterprise logistics platform serving 8 B2B clients—unifying booking forms, validation, and design tokens.",
    problem:
      "Dispatchers suffered a 40% booking error rate (4 in 10 shipments needed correction) and slow 10-minute booking workflows due to unclear required fields and inconsistent legacy UI.",
    research:
      "Ran 15+ client-side user validation sessions and led heuristic UX audits across 15+ product releases alongside Google Analytics funnel tracking.",
    solution:
      "Built 25+ reusable Figma components, introduced mandatory-field visual hierarchy, and rebuilt critical views in HTML5, CSS3, and JavaScript inside ASP.NET views.",
    impact: [
      "Cut booking errors by 75% (from 4 in 10 down to 1 in 10).",
      "Reduced booking time by 35% (10 min → 6.5 min) and boosted completion +25%.",
      "Lifted Lighthouse Accessibility from 79 to 97 and cut revision rework by 20%.",
    ],
    tags: ["Enterprise SaaS", "Design System", "HTML5/CSS3/JS", "WCAG 2.1 AA"],
    image: "/projects/flow.png",
    featured: true,
    inDevelopment: true,
    designTokens: {
      palette: [
        { hex: "#0B1120", name: "Command Navy" },
        { hex: "#38BDF8", name: "Dispatch Cyan" },
        { hex: "#10B981", name: "Verified Green" },
        { hex: "#F8FAFC", name: "Clean Canvas" },
      ],
      typography: "Inter + Monospace Waybill IDs",
      accessibility: "97/100 Lighthouse Accessibility · Full Keyboard Nav",
    },
  },
  {
    id: "acadintern",
    code: "04",
    title: "AcadIntern — Internship Discovery",
    subtitle: "Trust-first student internship search, fake-listing flagging & application flow",
    year: "2026",
    category: "Product & Mobile UX",
    role: "UX Designer & Researcher",
    headlineMetric: "Time on Task 5m → 2m",
    secondaryMetric: "8/10 Find & Apply Success",
    summary:
      "Student-centered internship discovery experience featuring transparent trust signals, a report-fake-listing workflow, and distraction-free application steps.",
    problem:
      "Students wasted minutes decoding ambiguous or spam internship posts and abandoned applications mid-way due to information overload.",
    research:
      "Interviewed 18 students on how they evaluate listing legitimacy, then ran 3 iterative usability test sessions with 10 students.",
    solution:
      "Crafted 15+ screens including an inline Report Listing flow, surfaced verification signals up front, and fixed 3 usability blockers (task completion, error recovery, density).",
    impact: [
      "Time on task dropped 60% (from 5 min down to 2 min).",
      "8 of 10 test participants completed end-to-end 'find and apply' cleanly.",
      "Resolved 1 mentor-flagged blocking issue prior to production handoff.",
    ],
    tags: ["User Research", "Usability Testing", "EdTech UX", "Figma"],
    image: "/projects/acadintern.png",
    featured: true,
    liveUrl: "https://acadintern.mathi.live",
    behanceUrl: "https://www.behance.net/gallery/245848273/AcadIntern",
    designTokens: {
      palette: [
        { hex: "#0F172A", name: "Midnight Slate" },
        { hex: "#A78BFA", name: "Scholar Violet" },
        { hex: "#34D399", name: "Verified Emerald" },
        { hex: "#F8FAFC", name: "Paper White" },
      ],
      typography: "Plus Jakarta Sans",
      accessibility: "Clear error states & progressive disclosure",
    },
  },
  {
    id: "attendance-central",
    code: "05",
    title: "Employee Attendance Central",
    subtitle: "Exceptions-first enterprise HR attendance & GPS/terminal audit system",
    year: "2026",
    category: "Enterprise & SaaS",
    role: "Product & UX Designer (2-Day Design Sprint)",
    headlineMetric: "Designed in 48 Hours",
    secondaryMetric: "Behance + Medium Featured",
    summary:
      "Connected HR workforce attendance experience balancing a 'One Dominant Action' employee clock-in view with an 'Exceptions-First' manager approval queue.",
    problem:
      "Managers drowned in routine check-in noise while real edge cases—early arrivals, unscheduled punches, and multi-location compliance—went unnoticed.",
    research:
      "Audited multi-shift office, warehouse, and remote punch edge cases to separate routine confirmation from actionable exceptions.",
    solution:
      "Designed a crisp Obsidian/Mint status architecture with GPS/terminal audit trails and 1-click exception triage.",
    impact: [
      "Published full architecture breakdown on Medium & Behance.",
      "18.5:1 AAA contrast ratio on critical punch action states.",
    ],
    tags: ["Enterprise HR", "2-Day Sprint", "Medium Case Study", "Behance"],
    image: "/projects/attendance_central.jpg",
    featured: true,
    behanceUrl: "https://www.behance.net/gallery/255784261/EMPLOYEE-ATTENDANCE-CENTRAL",
    mediumUrl:
      "https://medium.com/@srisakthikumar03/designing-an-attendance-system-for-a-global-workforce-in-2-days-9546595f5088",
    designTokens: {
      palette: [
        { hex: "#0B0F19", name: "Obsidian Dark" },
        { hex: "#00F5A0", name: "Neon Mint" },
        { hex: "#6366F1", name: "Cyber Indigo" },
        { hex: "#F9FAFB", name: "Pure White" },
      ],
      typography: "Inter + JetBrains Mono",
      accessibility: "18.5:1 AAA Contrast Ratio",
    },
  },
  {
    id: "sks-vet-care",
    code: "06",
    title: "SKS Vet Care — Guided Booking Flow",
    subtitle: "Zero-dead-end triage & veterinary appointment booking in 6 steps",
    year: "2026",
    category: "Product & Mobile UX",
    role: "UI/UX & Product Designer",
    headlineMetric: "0 Dead Ends Flow",
    secondaryMetric: "6 Steps to Confirmed",
    summary:
      "Healthcare booking UX helping anxious pet parents choose the right veterinary visit through plain-language triage questions instead of medical jargon.",
    problem:
      "Pet owners didn't know which specialist or slot type to pick, leading to wrong bookings and abandoned appointment flows.",
    research:
      "Mapped first-time pet-parent mental models and common clinical triage categories.",
    solution:
      "Built a guided 6-step diagnostic selector with instant slot confidence and clear post-booking prep instructions.",
    impact: [
      "Eliminated dead-end states across emergency vs. routine visit paths.",
      "Documented as a detailed Medium & Behance UX case study.",
    ],
    tags: ["Healthcare UX", "Guided Triage", "Booking Flow", "Medium Study"],
    image: "/projects/sks_vet_care.png",
    featured: true,
    behanceUrl: "https://www.behance.net/gallery/255990729/SKS-Veterinary-Hospital-UIUX-Developer-Assessment",
    mediumUrl:
      "https://medium.com/@srisakthikumar03/designing-a-vet-booking-flow-for-pet-parents-who-dont-know-what-they-need-a58d135a81a3",
    designTokens: {
      palette: [
        { hex: "#042F2E", name: "Clinic Teal" },
        { hex: "#2DD4BF", name: "Calm Aqua" },
        { hex: "#FBBF24", name: "Triage Amber" },
        { hex: "#FFFFFF", name: "Clean White" },
      ],
      typography: "Plus Jakarta Sans",
      accessibility: "Plain-language labels & calm error recovery",
    },
  },
  {
    id: "indeed-ux-teardown",
    code: "07",
    title: "Indeed Notification UX Teardown",
    subtitle: "Diagnosing silent failure in job-seeker application status alerts",
    year: "2026",
    category: "Research & Teardown",
    role: "UX Researcher & Product Thinker",
    headlineMetric: "Deep UX Teardown",
    secondaryMetric: "Behance + Medium Published",
    summary:
      "Diagnostic UX teardown investigating how Indeed's 'My Jobs' notification hierarchy creates false hope and silent drop-offs for active job hunters.",
    problem:
      "Job seekers miss genuine interview replies buried under automated promotional pings and vague status labels.",
    research:
      "Evaluated notification taxonomy, urgency hierarchy, and real applicant mental models across desktop and mobile.",
    solution:
      "Proposed actionable status groupings separating employer replies from algorithmic nudges.",
    impact: ["Featured UX teardown across Medium and Behance."],
    tags: ["UX Audit", "Product Thinking", "Teardown", "Medium"],
    image: "/projects/indeed_cover.png",
    featured: false,
    behanceUrl:
      "https://www.behance.net/gallery/256076821/UX-Case-Study-on-Indeeds-Application-Notification-Flow",
    mediumUrl:
      "https://medium.com/@srisakthikumar03/lost-in-my-jobs-how-indeeds-notification-system-quietly-fails-the-people-job-hunting-the-e493e99208fc",
    designTokens: {
      palette: [
        { hex: "#090D16", name: "Night Ink" },
        { hex: "#60A5FA", name: "Alert Blue" },
        { hex: "#F472B6", name: "Signal Rose" },
        { hex: "#F8FAFC", name: "Neutral White" },
      ],
      typography: "Inter",
      accessibility: "Status clarity & semantic badge contrast",
    },
  },
  {
    id: "video-editor-portfolio",
    code: "08",
    title: "Video Editor Conversion Portfolio",
    subtitle: "Designed in Figma and shipped live in Framer in a 2-week sprint",
    year: "2025–2026",
    category: "Framer & Web",
    role: "Freelance UI/UX Designer & Framer Builder",
    headlineMetric: "Calls 1 → 6 per 10 Apps",
    secondaryMetric: "2-Week Figma → Framer Ship",
    summary:
      "Personal brand website engineered around showreel trust, fast client scanning, and direct inquiry conversion for a commercial video editor.",
    problem:
      "The client's previous link-tree style reel failed to communicate editing range or build hiring confidence.",
    research: "Analyzed creative director hiring heuristics (time-to-first-reel under 3 seconds).",
    solution:
      "Crafted a sleek Framer experience featuring immediate video-sample previews, concise about proof, and frictionless booking.",
    impact: [
      "Shipped end-to-end from Figma to live Framer in 2 weeks.",
      "Client tracked applications and reported interview callbacks rising from 1 to 6 per 10 applications.",
    ],
    tags: ["Framer", "Conversion Design", "Freelance", "Shipped Live"],
    image: "/projects/video_editor_portfolio.png",
    featured: false,
    liveUrl: "https://sakthivideoeditor.framer.website/",
    behanceUrl: "https://www.behance.net/gallery/254287793/Vedio-Editor-Porfolio",
    designTokens: {
      palette: [
        { hex: "#111827", name: "Cinema Dark" },
        { hex: "#F43F5E", name: "Rec Crimson" },
        { hex: "#A855F7", name: "Studio Violet" },
        { hex: "#F9FAFB", name: "Crisp White" },
      ],
      typography: "Space Grotesk + Inter",
      accessibility: "Responsive video aspect ratios & keyboard focus",
    },
  },
  {
    id: "interplan",
    code: "09",
    title: "InterPlan — Daily Money Management",
    subtitle: "30+ mobile fintech screens, journey maps & tokenized UI kit",
    year: "2025",
    category: "Product & Mobile UX",
    role: "UI/UX Designer (Self-Initiated)",
    headlineMetric: "30+ Mobile Screens",
    secondaryMetric: "6+ Peer Reviews · 3 Fixes",
    summary:
      "Personal finance companion designed to give young earners a calm daily starting point for cashflow, budgets, and savings goals.",
    problem:
      "Traditional finance apps overwhelm daily users with dense accounting tables instead of answering 'what can I safely spend today?'",
    research:
      "Mapped user flows and journey stages, then ran structured peer reviews with 6+ designers/users.",
    solution:
      "Created a full UI kit and 30+ mobile screens with visual spending clarity, resolving 3 usability issues surfaced during peer critique.",
    impact: [
      "30+ screens with dual UX & UI case studies published on Behance.",
      "6+ peer reviews surfaced and resolved 3 navigation & clarity issues.",
    ],
    tags: ["Fintech UX", "Mobile UI Kit", "User Flows", "Behance"],
    image: "/projects/interplan.png",
    featured: false,
    behanceUrl: "https://www.behance.net/gallery/231183969/InterPlan-UX-Case-Study",
    designTokens: {
      palette: [
        { hex: "#18181B", name: "Vault Charcoal" },
        { hex: "#F59E0B", name: "Gold Balance" },
        { hex: "#10B981", name: "Savings Mint" },
        { hex: "#FAFAFA", name: "Clean Sheet" },
      ],
      typography: "Plus Jakarta Sans",
      accessibility: "Tabular numerals & color-blind safe delta badges",
    },
  },
  {
    id: "edash",
    code: "10",
    title: "E-Dash — E-Commerce Analytics",
    subtitle: "Real-time merchant command dashboard for revenue, orders & retention",
    year: "2025",
    category: "Enterprise & SaaS",
    role: "UI/UX Designer",
    headlineMetric: "High-Density Data UI",
    secondaryMetric: "Behance Showcase",
    summary:
      "Clean executive analytics workspace unifying store revenue, conversion funnels, new vs. returning customers, and inventory alerts.",
    problem: "Store owners jumped across 4 separate tabs to spot drops in daily conversion.",
    research: "Prioritized KPI hierarchy for morning merchant check-ins.",
    solution: "Balanced dark/neutral modular cards with instant drill-down charts.",
    impact: ["Published full dashboard UI showcase on Behance."],
    tags: ["Dashboard UI", "Data Viz", "SaaS", "Figma"],
    image: "/projects/edash.png",
    featured: false,
    behanceUrl: "https://www.behance.net/gallery/231486333/E-Dash-Dashboard-Portfolio",
    designTokens: {
      palette: [
        { hex: "#0C0A09", name: "Obsidian" },
        { hex: "#FB7185", name: "Alert Coral" },
        { hex: "#38BDF8", name: "Revenue Sky" },
        { hex: "#F5F5F4", name: "Stone" },
      ],
      typography: "Inter",
      accessibility: "Patterned chart differentiation",
    },
  },
  {
    id: "trekzy",
    code: "11",
    title: "Trekzy — Tour & Itinerary SaaS",
    subtitle: "Trip planning matrix & destination discovery web application",
    year: "2025",
    category: "Framer & Web",
    role: "UI/UX Designer",
    headlineMetric: "+20% Usability Score",
    secondaryMetric: "Travel SaaS System",
    summary:
      "End-to-end itinerary planning web application combining flight comparisons, curated travel styles, and collaborative trip timelines.",
    problem: "Travelers struggled to compare multi-city routes and budgets in one workspace.",
    research: "Tested discovery filter layouts to reduce decision fatigue.",
    solution: "Built modular destination cards and a visual day-by-day itinerary builder.",
    impact: ["Achieved 20% usability improvement across test tasks."],
    tags: ["Travel SaaS", "Design System", "Web App UI", "Behance"],
    image: "/projects/trekzy.png",
    featured: false,
    behanceUrl: "https://www.behance.net/gallery/231489357/Trekzy-Tour-Organize-Web-Application",
    designTokens: {
      palette: [
        { hex: "#0F172A", name: "Compass Navy" },
        { hex: "#34D399", name: "Trail Green" },
        { hex: "#FACC15", name: "Sun Amber" },
        { hex: "#FFFFFF", name: "Map White" },
      ],
      typography: "Space Grotesk + Inter",
      accessibility: "Keyboard-friendly date & filter controls",
    },
  },
  {
    id: "monster-404",
    code: "12",
    title: "Confusing Monster — 404 Motion UI",
    subtitle: "Interactive Figma motion animation for playful 404 error recovery",
    year: "2026",
    category: "Product & Mobile UX",
    role: "UI Animator & Motion Designer",
    headlineMetric: "Figma Motion Experiment",
    secondaryMetric: "Dribbble Featured Shot",
    summary:
      "First Figma motion animation study featuring a confused fluffy blue mascot, sky backdrop transitions, and clear recovery actions back to familiar routes.",
    problem: "Dead-end 404 pages feel abrupt and push visitors to close the tab immediately.",
    research: "Tested micro-delight animation loops that soften error friction while pointing users back home.",
    solution:
      "Engineered custom mascot keyframes, sky gradients, and smooth hover transitions in Figma.",
    impact: ["Published interactive 404 shot on Dribbble."],
    tags: ["Figma Motion", "404 UI", "Micro-Interactions", "Dribbble"],
    image: "/projects/monster_404.png",
    featured: false,
    dribbbleUrl: "https://dribbble.com/shots/27613026-Confusing-Monster-Animation-404",
    designTokens: {
      palette: [
        { hex: "#38BDF8", name: "Monster Blue" },
        { hex: "#E0F2FE", name: "Cloud Sky" },
        { hex: "#1E293B", name: "Slate Ink" },
        { hex: "#FFFFFF", name: "Soft White" },
      ],
      typography: "Plus Jakarta Sans",
      accessibility: "High-contrast clear recovery CTA",
    },
  },
  {
    id: "sakthi-framer-portfolio-main",
    code: "13",
    title: "Sri Sakthikumar — Main Framer Site",
    subtitle: "Unlimited Design for Solid Startups — live production Framer portfolio",
    year: "2026",
    category: "Framer & Web",
    role: "UI/UX Designer & Framer Developer",
    headlineMetric: "Shipped Live on Framer",
    secondaryMetric: "srisakthikumar.framer.website",
    summary:
      "Personal UI/UX portfolio built in Framer highlighting startup product speed, structured case-study carousels, and lightweight editorial typography.",
    problem: "Founders and recruiters needed fast scannability across shipped work without heavy clutter.",
    research: "Structured hierarchy around problem, product visuals, and immediate booking links.",
    solution: "Built responsive light-grey typography sections and interactive showcase carousels in Framer.",
    impact: ["Published live as main external Framer portfolio."],
    tags: ["Framer", "Figma", "Web Portfolio", "Shipped Live"],
    image: "/projects/framer_portfolio_main.png",
    featured: false,
    liveUrl: "https://srisakthikumar.framer.website/",
    designTokens: {
      palette: [
        { hex: "#171717", name: "Studio Ink" },
        { hex: "#F4F4F5", name: "Canvas Light" },
        { hex: "#A3E635", name: "Framer Lime" },
        { hex: "#FFFFFF", name: "Paper White" },
      ],
      typography: "Inter + Space Grotesk",
      accessibility: "Responsive breakpoints across mobile & desktop",
    },
  },
  {
    id: "sakthi-framer-portfolio-2",
    code: "14",
    title: "Sakthi Portfolio v2 — Bento Framer",
    subtitle: "Interactive bento-grid case study portfolio built in Figma & Framer",
    year: "2026",
    category: "Framer & Web",
    role: "UI/UX Designer & Framer Builder",
    headlineMetric: "Bento Grid Architecture",
    secondaryMetric: "Behance + Framer Live",
    summary:
      "Second Framer portfolio iteration featuring an elevated bento-grid layout, custom hover states, and modular case study cards.",
    problem: "Wanted a modular grid layout to surface multiple tools, live shots, and case studies simultaneously.",
    research: "Balanced card density with generous spacing and crisp call-to-action affordances.",
    solution: "Shipped modular responsive bento grids and custom transitions live on Framer.",
    impact: ["Featured on Behance and live on srisakthikumarm.framer.website."],
    tags: ["Framer", "Bento Grid", "Design System", "Behance"],
    image: "/projects/framer_portfolio_2.png",
    featured: false,
    liveUrl: "https://srisakthikumarm.framer.website/",
    behanceUrl: "https://www.behance.net/gallery/231713531/My-Portfolio",
    designTokens: {
      palette: [
        { hex: "#0F172A", name: "Obsidian Card" },
        { hex: "#E2E8F0", name: "Grid Border" },
        { hex: "#22C55E", name: "Status Mint" },
        { hex: "#FFFFFF", name: "Clean Sheet" },
      ],
      typography: "Plus Jakarta Sans",
      accessibility: "Modular card contrast hierarchy",
    },
  },
  {
    id: "interplan-ui",
    code: "15",
    title: "InterPlan — Fintech UI System",
    subtitle: "Tokenized dark/light UI component kit for personal money management",
    year: "2025",
    category: "Product & Mobile UX",
    role: "UI Systems Designer",
    headlineMetric: "Tokenized Mobile UI Kit",
    secondaryMetric: "Dark & Light Variants",
    summary:
      "Visual system and component library pairing custom iconography, balance cards, and accessible typographic scales for the InterPlan mobile app.",
    problem: "Scaling 30+ fintech screens required consistent tokens, states, and reusable components.",
    research: "Audited mobile finance UI readability for numeric figures and transaction statuses.",
    solution: "Delivered full Figma component documentation, icons, and light/dark UI cards.",
    impact: ["Published companion UI Case Study on Behance."],
    tags: ["UI Design System", "Figma", "Fintech UI", "Behance"],
    image: "/projects/interplan_ui.png",
    featured: false,
    behanceUrl: "https://www.behance.net/gallery/231485143/InterPlan-UI-Case-Study",
    designTokens: {
      palette: [
        { hex: "#18181B", name: "Finance Charcoal" },
        { hex: "#10B981", name: "Growth Green" },
        { hex: "#F59E0B", name: "Budget Amber" },
        { hex: "#F4F4F5", name: "Surface Frost" },
      ],
      typography: "Plus Jakarta Sans",
      accessibility: "High-legibility financial card hierarchy",
    },
  },
  {
    id: "skill-marketing",
    code: "16",
    title: "Skill Marketing Agency Site",
    subtitle: "Data-driven performance agency landing page with campaign metrics UI",
    year: "2025",
    category: "Framer & Web",
    role: "UI/UX Designer",
    headlineMetric: "Conversion Landing UI",
    secondaryMetric: "Google & Meta Ad Showcase",
    summary:
      "Digital marketing agency landing page integrating Google and Meta ad campaign visuals, live ROI cards, service packages, and lead capture flows.",
    problem: "Marketing prospects struggled to judge agency ROI capability before booking a consultation.",
    research: "Highlighted transparent ad performance widgets above the fold to build trust quickly.",
    solution: "Designed structured campaign cards, crisp service comparisons, and lead capture forms in Figma.",
    impact: ["Published full marketing UI case study on Behance."],
    tags: ["Agency UI", "Landing Page", "Figma", "Behance"],
    image: "/projects/skill_marketing.png",
    featured: false,
    behanceUrl: "https://www.behance.net/gallery/227907857/Skill-Marketing-Agency",
    designTokens: {
      palette: [
        { hex: "#EC4899", name: "Grid Magenta" },
        { hex: "#111827", name: "Campaign Ink" },
        { hex: "#FDF2F8", name: "Tint Canvas" },
        { hex: "#FFFFFF", name: "Clean White" },
      ],
      typography: "Space Grotesk + Inter",
      accessibility: "Clear CTA visual prominence",
    },
  },
  {
    id: "freelance-poster",
    code: "17",
    title: "Coder's Space — Bootcamp Poster",
    subtitle: "Freelance print & digital promotional poster design for coding bootcamp",
    year: "2025",
    category: "Branding & Visual",
    role: "Freelance Graphic & Visual Designer",
    headlineMetric: "Freelance Visual Design",
    secondaryMetric: "Print & Social Ready",
    summary:
      "Promotional poster crafted for Coder's Space Summer Coding Bootcamp showcasing curriculum tracks, tool stack icons, and print-ready hierarchy.",
    problem: "Needed a vibrant, easy-to-scan layout for students and parents reviewing summer coding tracks.",
    research: "Organized syllabus topics visually by icons (Web Dev, Git, Scratch, AI Tools).",
    solution: "Designed balanced print-ready typography and icon modules in Figma and Canva.",
    impact: ["Delivered directly to client for summer batch outreach."],
    tags: ["Poster Design", "Branding", "Figma", "Canva"],
    image: "/projects/poster_design.png",
    featured: false,
    behanceUrl: "https://www.behance.net/gallery/231185647/Freelance-Poster-Design",
    designTokens: {
      palette: [
        { hex: "#1E1B4B", name: "Code Indigo" },
        { hex: "#FACC15", name: "Spark Yellow" },
        { hex: "#38BDF8", name: "Bootcamp Sky" },
        { hex: "#FFFFFF", name: "Poster White" },
      ],
      typography: "Space Grotesk Display",
      accessibility: "Print-scale typographic contrast",
    },
  },
  {
    id: "icecube-branding",
    code: "18",
    title: "Icecube Restaurant Branding",
    subtitle: "Complete brand identity, mascot logo, menu layout & social collateral",
    year: "2025",
    category: "Branding & Visual",
    role: "Brand & Graphic Designer",
    headlineMetric: "Full Brand Identity",
    secondaryMetric: "Logo, Mascot & Menus",
    summary:
      "End-to-end visual identity for Icecube Restaurant covering mascot illustration, brand logo, print menu cards, banners, and brand guidelines.",
    problem: "A new restaurant brand needed cohesive visual identity across physical menus and digital ads.",
    research: "Explored playful, memorable mascot cues paired with clean menu typography.",
    solution: "Delivered complete Illustrator/Photoshop logo system, menu collateral, and guidelines.",
    impact: ["Showcased complete branding deck on Behance."],
    tags: ["Brand Identity", "Logo Design", "Illustrator", "Behance"],
    image: "/projects/icecube.png",
    featured: false,
    behanceUrl: "https://www.behance.net/gallery/231498217/Icecube-Restaurant-Branding",
    designTokens: {
      palette: [
        { hex: "#0EA5E9", name: "Frost Blue" },
        { hex: "#0F172A", name: "Deep Slate" },
        { hex: "#BAE6FD", name: "Ice Tint" },
        { hex: "#FFFFFF", name: "Menu White" },
      ],
      typography: "Geometric Brand Sans",
      accessibility: "Clear menu price & item scanning",
    },
  },
  {
    id: "skilldragon-community",
    code: "19",
    title: "SkillDragon Community Platform",
    subtitle: "EdTech course catalog, career roadmaps & student community portal",
    year: "2024",
    category: "Product & Mobile UX",
    role: "UI/UX Designer",
    headlineMetric: "EdTech Portal UI",
    secondaryMetric: "Desktop & Mobile Flows",
    summary:
      "Student portal and course catalog experience for SkillDragon featuring filterable learning paths, career roadmaps, reviews, and clean signup flows.",
    problem: "Learners needed clearer navigation between beginner tracks and mentor-led cohorts.",
    research: "Structured course filters and verified student testimonials around learner goals.",
    solution: "Designed responsive web & mobile portal interfaces in Figma.",
    impact: ["Published EdTech community case presentation on Behance."],
    tags: ["EdTech UX", "Community UI", "Figma", "Behance"],
    image: "/projects/skilldragon.png",
    featured: false,
    behanceUrl: "https://www.behance.net/gallery/215573891/Skill-Dragon-Community-Website",
    designTokens: {
      palette: [
        { hex: "#F97316", name: "Dragon Orange" },
        { hex: "#111827", name: "Academy Ink" },
        { hex: "#FFF7ED", name: "Warm Cream" },
        { hex: "#FFFFFF", name: "Surface White" },
      ],
      typography: "Plus Jakarta Sans",
      accessibility: "Accessible card spacing & focus states",
    },
  },
  {
    id: "organic-tea",
    code: "20",
    title: "Organic Tea Leaf E-Commerce",
    subtitle: "Handpicked organic tea storefront, story sections & checkout UI",
    year: "2024",
    category: "Branding & Visual",
    role: "UI/UX & Brand Designer",
    headlineMetric: "E-Commerce Storefront",
    secondaryMetric: "Farm-to-Cup Story UI",
    summary:
      "Organic tea e-commerce experience combining tactile earth tones, farm-to-cup storytelling, floating header glassmorphism, and streamlined cart UX.",
    problem: "Boutique food storefronts often sacrifice product trust and clarity for heavy visuals.",
    research: "Balanced warm sensory photography with concise nutrition and brewing notes.",
    solution: "Crafted high-conversion product pages and clean shopping cart flows in Figma.",
    impact: ["Published e-commerce UI showcase on Behance."],
    tags: ["E-Commerce UI", "Branding", "Figma", "Behance"],
    image: "/projects/organic_tea.jpg",
    featured: false,
    behanceUrl: "https://www.behance.net/gallery/227907613/Organic-Tea",
    designTokens: {
      palette: [
        { hex: "#14532D", name: "Estate Green" },
        { hex: "#84CC16", name: "Fresh Leaf" },
        { hex: "#FEFCE8", name: "Tea Parchment" },
        { hex: "#1C1917", name: "Earth Ink" },
      ],
      typography: "Playfair + Inter",
      accessibility: "Clean contrast over botanical panels",
    },
  },
  {
    id: "supako-music",
    code: "21",
    title: "SUPAKO — Music Streaming UI",
    subtitle: "Dark-mode music discovery, artist hero stage & playback interface",
    year: "2024",
    category: "Product & Mobile UX",
    role: "UI/UX Designer",
    headlineMetric: "Dark Mode Streaming",
    secondaryMetric: "Playback & Discovery UI",
    summary:
      "Dark-mode streaming platform concept ('Music Without Limits') featuring artist showcase stages, intuitive playback bars, and playlist navigation.",
    problem: "Music discovery interfaces can feel cluttered when browsing tracks and live artist queues.",
    research: "Focused visual hierarchy around active album art and thumb-friendly playback controls.",
    solution: "Engineered a high-contrast dark theme web player and discovery layout in Figma.",
    impact: ["Featured on Behance design archive."],
    tags: ["Dark Mode UI", "Music Streaming", "Figma", "Behance"],
    image: "/projects/supako_music.png",
    featured: false,
    behanceUrl: "https://www.behance.net/gallery/202637277/music-web-design",
    designTokens: {
      palette: [
        { hex: "#09090B", name: "Stage Black" },
        { hex: "#A855F7", name: "Neon Pulse" },
        { hex: "#EC4899", name: "Beat Magenta" },
        { hex: "#F4F4F5", name: "Track White" },
      ],
      typography: "Space Grotesk",
      accessibility: "High-contrast playback state controls",
    },
  },
  {
    id: "sakthi-framer-portfolio",
    code: "22",
    title: "Sakthi Portfolio v1 — First Framer",
    subtitle: "Initial personal Framer & Figma portfolio with bento showcase",
    year: "2024",
    category: "Framer & Web",
    role: "UI/UX Designer & Framer Builder",
    headlineMetric: "First Live Portfolio",
    secondaryMetric: "sakthisportfolio.framer.website",
    summary:
      "First personal Framer portfolio website presenting early case studies, visual tools matrix, and interactive bento components.",
    problem: "Needed a live interactive web home for early design case studies instead of static PDFs.",
    research: "Iterated typography and card structure based on mentor and peer feedback.",
    solution: "Designed in Figma and shipped responsive component animations in Framer.",
    impact: ["Launched first live portfolio domain and Behance showcase."],
    tags: ["Framer", "Bento Grid", "Figma", "Behance"],
    image: "/projects/framer_portfolio.png",
    featured: false,
    liveUrl: "https://sakthisportfolio.framer.website",
    behanceUrl: "https://www.behance.net/gallery/209724449/My-website",
    designTokens: {
      palette: [
        { hex: "#18181B", name: "Dark Ink" },
        { hex: "#E4E4E7", name: "Soft Frame" },
        { hex: "#84CC16", name: "Lime Highlight" },
        { hex: "#FFFFFF", name: "Studio White" },
      ],
      typography: "Inter",
      accessibility: "Responsive single-column mobile collapse",
    },
  },
];

export const RECRUITER_FAQ_ANSWERS: { keywords: string[]; question: string; answer: string }[] = [
  {
    keywords: ["experience", "years", "flow", "logistics", "work", "current"],
    question: "Tell me about his enterprise SaaS experience",
    answer:
      "Sri Sakthi Kumar has 1.5+ years as a UI/UX Designer & UI Developer at Flow Logistics Solution LLP (Bengaluru, team of 5). Across 59 modules and 8 enterprise clients, he cut booking errors by 75% (4/10 → 1/10), reduced booking time by 35% (10m → 6.5m via Google Analytics), and lifted Lighthouse Accessibility from 79 to 97.",
  },
  {
    keywords: ["code", "frontend", "html", "css", "javascript", "react", "developer", "handoff"],
    question: "Can he also write frontend code / collaborate with devs?",
    answer:
      "Yes! He holds a B.Sc. in Computer Science (CGPA 7.35) and ships production HTML5, CSS3, JavaScript inside ASP.NET views, plus React/Next.js and Framer sites (like Namma Vazhi on Vercel and live Framer portfolios). That cuts design-to-dev revision rework by 20%.",
  },
  {
    keywords: ["case", "project", "best", "namma", "clientflow", "acadintern"],
    question: "Which case studies should an HR manager review first?",
    answer:
      "Start with: (1) Flow B2B Logistics (-75% errors, A11y 79→97), (2) Namma Vazhi (45,403 stops & 15,524 routes across 38 districts, live on Vercel), and (3) ClientFlow (22 agency interviews → compressed approval from 5+ to 3 steps). You can also read his Medium teardowns and Behance studies directly from every card.",
  },
  {
    keywords: ["hire", "location", "bengaluru", "contact", "email", "phone", "resume", "salary", "join"],
    question: "Where is he based & how fast can we reach him?",
    answer:
      "Based in Bengaluru, Karnataka (IST / GMT +5:30) and open to full-time UI/UX or Product Design roles. Reach him directly at srisakthikumar03@gmail.com or +91 8438882252, connect on LinkedIn (/in/srisakthikumar), or download his updated PDF resume anytime via the top bar or Cmd+K.",
  },
];
