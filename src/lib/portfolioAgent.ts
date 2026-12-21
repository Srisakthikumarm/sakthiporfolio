import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  HERO_IMPACT_METRICS,
  PROCESS_STEPS,
  PROFILE,
  PROJECTS,
  ProjectCaseStudy,
  SKILL_GROUPS,
} from "@/data/portfolio";

export type AgentAction =
  | { type: "open_project"; project: ProjectCaseStudy; label: string }
  | { type: "navigate"; href: string; label: string }
  | { type: "open_resume"; label: string }
  | { type: "book_schedule"; label: string; prefill?: string };

export interface AgentReply {
  text: string;
  actions: AgentAction[];
  autoAction?: AgentAction;
}

const PROJECT_ALIASES: { projectId: string; terms: string[] }[] = [
  { projectId: "namma-vazhi", terms: ["namma", "vazhi", "bus", "transit", "tamil nadu", "45403", "15524"] },
  { projectId: "flow-b2b-logistics", terms: ["flow logistics", "flow b2b", "flow llp", "logistics", "saas", "booking error", "asp.net", "75%"] },
  { projectId: "client-flow", terms: ["clientflow", "client flow", "agency", "onboarding", "portal", "5+"] },
  { projectId: "attendance-central", terms: ["attendance", "central", "hr attendance", "employee"] },
  { projectId: "acadintern", terms: ["acadintern", "internship", "academy", "student"] },
  { projectId: "sks-vet-care", terms: ["vet", "veterinary", "sks", "pet", "clinic"] },
  { projectId: "video-editor-portfolio", terms: ["video editor", "framer portfolio", "6x", "editor portfolio"] },
  { projectId: "indeed-ux-teardown", terms: ["indeed", "job search", "teardown", "application"] },
  { projectId: "interplan", terms: ["interplan", "finance", "expense", "savings", "budget"] },
  { projectId: "edash", terms: ["edash", "e-dash", "ecommerce", "e-commerce", "merchant"] },
  { projectId: "trekzy", terms: ["trekzy", "tour", "itinerary", "travel"] },
  { projectId: "monster-404", terms: ["monster", "404", "confusing", "animation"] },
  { projectId: "sakthi-framer-portfolio-main", terms: ["main framer", "srisakthikumar.framer", "main portfolio"] },
  { projectId: "sakthi-framer-portfolio-2", terms: ["second framer", "portfolio v2", "srisakthikumarm"] },
  { projectId: "interplan-ui", terms: ["interplan ui", "fintech ui", "ui kit"] },
  { projectId: "skill-marketing", terms: ["skill marketing", "marketing agency"] },
  { projectId: "freelance-poster", terms: ["poster", "coder's space", "bootcamp", "coders space"] },
  { projectId: "icecube-branding", terms: ["icecube", "restaurant", "branding"] },
  { projectId: "skilldragon-community", terms: ["skilldragon", "skill dragon", "community"] },
  { projectId: "organic-tea", terms: ["organic tea", "tea leaf"] },
  { projectId: "supako-music", terms: ["supako", "music streaming"] },
  { projectId: "sakthi-framer-portfolio", terms: ["first framer", "portfolio v1", "sakthisportfolio"] },
];

function summarizeProjectsByCategory(): string {
  const counts = new Map<string, number>();
  for (const p of PROJECTS) {
    counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([cat, n]) => `${n} ${cat}`)
    .join(" · ");
}

export function runPortfolioAgent(rawInput: string): AgentReply {
  const query = rawInput.trim();
  const q = query.toLowerCase();

  if (!q) {
    return {
      text: `Hi! Ask me anything about ${PROFILE.name} — his projects (${PROJECTS.length} case studies), 10 LinkedIn certifications, SaaS experience, Figma & frontend skills, hobbies, or say "open Namma Vazhi" to launch a case study.`,
      actions: [],
    };
  }

  const wantsOpen =
    /\b(open|show|view|launch|go to|take me to|navigate|visit|explore|see)\b/.test(q);
  const wantsBook =
    /\b(schedule|book|interview|meeting|call|slot)\b/.test(q);

  // 1) Natural Greetings / Gratitude / Casual Conversation
  if (/^(hi+|hello+|hey+|good\s*(morning|afternoon|evening)|yo|hii+)\b[!.?\s]*$/.test(q)) {
    return {
      text: `Hey there! I'm the portfolio AI for ${PROFILE.name} (${PROFILE.title}, ${PROFILE.location}). What would you like to know — his ${PROJECTS.length} projects, SaaS experience, 10 certifications, or skills?`,
      actions: [
        { type: "navigate", href: "/work", label: `View All ${PROJECTS.length} Projects` },
        { type: "open_resume", label: "Open Resume PDF" },
      ],
    };
  }

  if (/^(thanks|thank you|thx|ok+|okay|nice|cool|great|awesome|got it)[!.?\s]*$/.test(q)) {
    return {
      text: `Glad to help! Ask anything else about ${PROFILE.name}'s work, certifications, skills, or say a project name to inspect it.`,
      actions: [
        { type: "navigate", href: "/work", label: `Browse All ${PROJECTS.length} Projects` },
        { type: "book_schedule", label: "Book Interview" },
      ],
    };
  }

  // 2) Full Name / Identity / Who questions (handles "full name", "what is your name", "who is he", "surname", etc.)
  if (
    /\b(full\s*name|your\s*name|his\s*name|name|initial|monogram|surname|called|who\s*(is|are)\s*(he|you|sakthi|sri))\b/.test(
      q
    )
  ) {
    return {
      text: `His full name is ${PROFILE.name} (Monogram: ${PROFILE.monogram} · Handle: @${PROFILE.handle}). He is a ${PROFILE.title} based in ${PROFILE.location} with 1.5+ years shipping B2B SaaS UX and responsive frontend code.`,
      actions: [
        { type: "navigate", href: "/about", label: "About Sakthi & Story" },
        { type: "open_resume", label: "Open Resume PDF" },
      ],
    };
  }

  // 3) Explicit Resume / CV Intent
  if (/\b(resume|cv|pdf)\b/.test(q)) {
    const act: AgentAction = { type: "open_resume", label: "Open Verified Resume PDF" };
    return {
      text: `Here is ${PROFILE.name}'s verified Resume PDF (${PROFILE.title}, ${PROFILE.location}). ${wantsOpen ? "Opening the Resume viewer for you now." : ""}`.trim(),
      actions: [act, { type: "book_schedule", label: "Book Interview" }],
      autoAction: wantsOpen ? act : undefined,
    };
  }

  // 4) Specific Project Match (only trigger on explicit project mentions, BEFORE generic project count!)
  let matchedProject: ProjectCaseStudy | undefined;
  for (const alias of PROJECT_ALIASES) {
    if (alias.terms.some((t) => q.includes(t))) {
      matchedProject = PROJECTS.find((p) => p.id === alias.projectId);
      if (matchedProject) break;
    }
  }
  if (!matchedProject) {
    matchedProject = PROJECTS.find((p) => {
      const shortName = p.title.split("—")[0].trim().toLowerCase();
      return q.includes(shortName) || q.includes(p.id);
    });
  }

  if (matchedProject) {
    const openProj: AgentAction = {
      type: "open_project",
      project: matchedProject,
      label: `Open ${matchedProject.title.split("—")[0].trim()} Case Study`,
    };
    const goWork: AgentAction = { type: "navigate", href: "/work", label: `View All ${PROJECTS.length} Projects` };
    const bookAct: AgentAction = {
      type: "book_schedule",
      label: "Discuss This Project",
      prefill: `Interested in discussing ${matchedProject.title}`,
    };

    const replyText = [
      `${matchedProject.title} (${matchedProject.year} · ${matchedProject.category}): ${matchedProject.summary}`,
      `Key proof: ${matchedProject.headlineMetric} (${matchedProject.secondaryMetric}). Role: ${matchedProject.role}.`,
      wantsOpen ? "Opening the interactive case study for you now." : "Tap below to open the full interactive case study.",
    ].join(" ");

    return {
      text: replyText,
      actions: [openProj, goWork, bookAct],
      autoAction: wantsOpen ? openProj : undefined,
    };
  }

  // 5) Project Count / "how many projects" / Featured Overview / Work List
  if (
    /\b(how many|total|count|number of|list|featured|top\s*3|best|highlight)\b.*\b(project|projects|work|case stud)\b|\b(project|projects|case stud|portfolio)\b/.test(
      q
    ) &&
    !wantsBook
  ) {
    const featuredTitles = PROJECTS.filter((p) => p.featured)
      .slice(0, 6)
      .map((p) => `${p.title.split("—")[0].trim()} (${p.headlineMetric})`)
      .join(", ");

    const navWork: AgentAction = { type: "navigate", href: "/work", label: `Open All ${PROJECTS.length} Projects` };
    return {
      text: `${PROFILE.name} has ${PROJECTS.length} documented projects across ${summarizeProjectsByCategory()}.\n\nTop featured work: ${featuredTitles}. Ask about any project by name (like Namma Vazhi, Flow Logistics, ClientFlow, or AcadIntern) and I'll walk through it or open it directly.`,
      actions: [
        navWork,
        { type: "open_project", project: PROJECTS[0], label: "Open Namma Vazhi" },
        { type: "open_project", project: PROJECTS[2], label: "Open Flow Logistics" },
      ],
      autoAction: wantsOpen ? navWork : undefined,
    };
  }

  // 6) Certifications / LinkedIn Certificates
  if (
    /\b(certif|certificate|certificates|certification|certifications|license|licenses|credential|credentials|grid\s*&?\s*goal|fortune|futurelearn|accenture|udemy|skill\s*dragon|careerflow|excelr)\b/.test(
      q
    )
  ) {
    const certList = CERTIFICATIONS.slice(0, 6)
      .map((c) => `• ${c.title} — ${c.provider} (${c.period})`)
      .join("\n");
    const navEdu: AgentAction = { type: "navigate", href: "/education", label: `Inspect All ${CERTIFICATIONS.length} Certs` };
    return {
      text: `${PROFILE.name} holds ${CERTIFICATIONS.length} verified certifications synced from LinkedIn (with interactive previews in the inclined half-circle vault on /education), including:\n${certList}\n…plus Canva Master, Photoshop CC, Figma UI/UX, and ExcelR.`,
      actions: [navEdu],
      autoAction: wantsOpen ? navEdu : undefined,
    };
  }

  // 7) Education / Degree / College / CGPA
  if (/\b(education|college|degree|bsc|b\.sc|computer science|cgpa|score|marks|study|gobi|erode)\b/.test(q)) {
    const ed = EDUCATION[0];
    const navEdu: AgentAction = { type: "navigate", href: "/education", label: "Open Education & Certs" };
    return {
      text: `${PROFILE.name} completed his ${ed.degree} at ${ed.institution} (${ed.location}, ${ed.period}) with a ${ed.score}. Core coursework covered Human-Computer Interaction, Web Technologies, DSA, and DBMS alongside ${CERTIFICATIONS.length} professional certifications.`,
      actions: [navEdu, { type: "open_resume", label: "Open Resume PDF" }],
      autoAction: wantsOpen ? navEdu : undefined,
    };
  }

  // 8) Work Experience / Current Job / Freelance History
  if (/\b(experience|company|employer|years|career|job|role|work history|freelance|current|working|doing now)\b/.test(q)) {
    const expList = EXPERIENCE.map(
      (e) => `• ${e.role} at ${e.company} (${e.period}, ${e.location}): ${e.highlights[0]}`
    ).join("\n");
    return {
      text: `${PROFILE.name} has 1.5+ years shipping B2B SaaS UX & production frontend code:\n${expList}`,
      actions: [
        { type: "open_project", project: PROJECTS[2], label: "Open Flow Logistics Case" },
        { type: "open_resume", label: "Open Resume PDF" },
      ],
    };
  }

  // 9) Skills / Tools / Code / Design Stack / Accessibility
  if (/\b(skill|skills|stack|figma|tool|tools|code|coding|html|css|javascript|react|next|wcag|accessibility|a11y|tailwind|framer|photoshop|handoff|can he code|developer)\b/.test(q)) {
    const groupsSummary = SKILL_GROUPS.map(
      (g) => `${g.title}: ${g.items.slice(0, 4).map((i) => i.name).join(", ")}`
    ).join("\n");
    return {
      text: `Yes — ${PROFILE.name} bridges Figma systems and production frontend code (HTML5, CSS3, JavaScript, ASP.NET Views, React/Next.js, Framer). Key impact: ${HERO_IMPACT_METRICS.map((m) => `${m.label}: ${m.value}`).join(" · ")}.\n${groupsSummary}`,
      actions: [
        { type: "navigate", href: "/services", label: "Test WCAG Token Lab" },
        { type: "navigate", href: "/education", label: "Explore Full Skill Matrix" },
      ],
    };
  }

  // 10) Design Process / Workflow
  if (/\b(process|workflow|how does he work|how do you design|research method|sprint)\b/.test(q)) {
    const steps = PROCESS_STEPS.map((s) => `${s.step} ${s.title}`).join(" → ");
    return {
      text: `Sakthi uses a 4-stage product loop: ${steps}. Projects begin with real user interviews (18–22 studies) and whiteboard flows before tokenized Figma design systems and production frontend shipping.`,
      actions: [
        { type: "navigate", href: "/services", label: "Open Services & Sprint Lab" },
      ],
    };
  }

  // 11) About / Hobbies / Personal / Playground / Dance
  if (/\b(about|hobby|hobbies|interest|interests|free time|photography|blender|3d|personal|story|playground|dance|music)\b/.test(q)) {
    const targetHref = /\b(playground|dance|music)\b/.test(q) ? "/playground" : "/about";
    const navAct: AgentAction = {
      type: "navigate",
      href: targetHref,
      label: targetHref === "/playground" ? "Open Dance Playground" : "Open About & Workspace",
    };
    return {
      text: "Outside product sprints, Sakthi enjoys 35mm street photography, Blender 3D & Three.js motion experiments, dot-grid sketching, lo-fi stereo audio synthesis, and commuter field research around Bengaluru & Tamil Nadu.",
      actions: [navAct],
      autoAction: wantsOpen ? navAct : undefined,
    };
  }

  // 12) Services Page
  if (/\b(service|services|deliverable|what can he do|hire him for|help with)\b/.test(q)) {
    const navSvc: AgentAction = { type: "navigate", href: "/services", label: "Open Services & Token Lab" };
    return {
      text: "He delivers B2B SaaS UX Audits, Tokenized Figma Design Systems (25+ components), WCAG 2.1 AA Accessibility Fixes (Lighthouse 79 → 97), Framer/Webflow sites, and HTML/React/Next.js frontend builds.",
      actions: [navSvc, { type: "book_schedule", label: "Book Discovery Call" }],
      autoAction: wantsOpen ? navSvc : undefined,
    };
  }

  // 13) Contact / Links / Socials / Location / Availability
  if (/\b(email|mail|phone|call|number|where|location|live|from|city|bengaluru|bangalore|tamil|available|availability|notice|linkedin|behance|medium|dribbble|link|social|profile|contact)\b/.test(q) && !wantsBook) {
    return {
      text: `${PROFILE.name} is based in ${PROFILE.location} (${PROFILE.gmtLabel}) and is ${PROFILE.availability} (${PROFILE.noticeWindow}).\n• Email: ${PROFILE.email}\n• Phone: ${PROFILE.phone}\n• LinkedIn: /in/${PROFILE.handle} · Medium: @srisakthikumar03 · Behance & Dribbble linked on the site.`,
      actions: [
        { type: "navigate", href: "/contact", label: "Open Contact Page" },
        { type: "book_schedule", label: "Send Message / Schedule" },
      ],
    };
  }

  // 14) Explicit Interview / Schedule Booking Intent
  if (wantsBook) {
    const bookAct: AgentAction = {
      type: "book_schedule",
      label: "Open Schedule Form",
      prefill: query,
    };
    return {
      text: `Sure! You can book a call or send a message directly to ${PROFILE.name} (${PROFILE.location}, ${PROFILE.noticeWindow}).`,
      actions: [bookAct, { type: "navigate", href: "/contact", label: "Open Contact Page" }],
      autoAction: bookAct,
    };
  }

  // 15) Strict Grounding Boundary (only answers about Sakthi's verified portfolio data)
  return {
    text: `I'm ${PROFILE.name}'s portfolio assistant — I only answer questions grounded in his documented profile, ${PROJECTS.length} projects, ${CERTIFICATIONS.length} certifications, experience, and skills. Try asking "What is his full name?", "How many projects has he done?", "What are his skills?", or name any project like Namma Vazhi or Flow Logistics!`,
    actions: [
      { type: "navigate", href: "/work", label: `Explore All ${PROJECTS.length} Projects` },
      { type: "navigate", href: "/education", label: `View ${CERTIFICATIONS.length} Certifications` },
      { type: "open_resume", label: "Open Resume PDF" },
    ],
  };
}
