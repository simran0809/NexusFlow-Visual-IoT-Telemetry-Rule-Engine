export type DomainId = 'ai-automation' | 'software-dev' | 'cloud-infra' | 'digital-marketing';
export type ScaleId = 'mvp' | 'growth' | 'enterprise';
export type Currency = 'INR' | 'USD';

export interface Capability {
  id: string;
  label: string;
  description: string;
  baseInr: number;
  weeks: number;
  hoursSavedPerWeek: number;
  stack: string[];
}

export interface ServiceDomain {
  id: DomainId;
  title: string;
  shortTitle: string;
  tagline: string;
  accent: string;
  accentSoft: string;
  capabilities: Capability[];
}

export interface ScaleTier {
  id: ScaleId;
  label: string;
  subtitle: string;
  multiplier: number;
  timelineFactor: number;
  teamSummary: string;
  deliverableNote: string;
}

export const SERVICE_DOMAINS: ServiceDomain[] = [
  {
    id: 'ai-automation',
    title: 'AI Automation Suite',
    shortTitle: 'AI Automation',
    tagline: 'Autonomous AI agents, LLM workflows, voice agents, and SaaS intelligence.',
    accent: '#006067',
    accentSoft: '#d0fbff',
    capabilities: [
      {
        id: 'autonomous-agents',
        label: 'Autonomous AI Agents',
        description: 'Lead qualification, ops coordination & multi-step task agents.',
        baseInr: 180000,
        weeks: 4,
        hoursSavedPerWeek: 18,
        stack: ['LangGraph', 'OpenAI / Gemini', 'FastAPI', 'PostgreSQL'],
      },
      {
        id: 'llm-automation',
        label: 'LLM Document & Data Pipelines',
        description: 'Automate manual data entry, extraction, and RAG knowledge bases.',
        baseInr: 140000,
        weeks: 3,
        hoursSavedPerWeek: 14,
        stack: ['Python', 'pgvector', 'FastAPI', 'Next.js'],
      },
      {
        id: 'voice-agents',
        label: 'AI Voice Agents',
        description: '24/7 inbound/outbound support & booking voice workflows.',
        baseInr: 210000,
        weeks: 4,
        hoursSavedPerWeek: 22,
        stack: ['LiveKit / Twilio', 'Whisper', 'WebSockets', 'Node.js'],
      },
      {
        id: 'stack-integration',
        label: 'AI Stack & CRM Integration',
        description: 'Embed intelligence directly into HubSpot, Slack, ERP & SaaS.',
        baseInr: 110000,
        weeks: 2,
        hoursSavedPerWeek: 10,
        stack: ['REST / Webhooks', 'n8n', 'TypeScript', 'Redis'],
      },
    ],
  },
  {
    id: 'software-dev',
    title: 'Custom Software & SaaS',
    shortTitle: 'Software Dev',
    tagline: 'Full-stack web/mobile platforms, dashboards, and legacy modernization.',
    accent: '#12629d',
    accentSoft: '#d0e4ff',
    capabilities: [
      {
        id: 'fullstack-platform',
        label: 'Full-Stack Web / SaaS Platform',
        description: 'Scalable Next.js + API architecture with auth, billing & analytics.',
        baseInr: 260000,
        weeks: 6,
        hoursSavedPerWeek: 12,
        stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
      },
      {
        id: 'custom-dashboard',
        label: 'Internal Admin & Analytics Dashboard',
        description: 'Real-time operational KPIs, RBAC permissions, and reporting.',
        baseInr: 150000,
        weeks: 3,
        hoursSavedPerWeek: 10,
        stack: ['React', 'Node.js', 'Prisma', 'Recharts'],
      },
      {
        id: 'legacy-migration',
        label: 'Legacy System Modernization',
        description: 'Refactor monoliths into modular, maintainable cloud services.',
        baseInr: 220000,
        weeks: 5,
        hoursSavedPerWeek: 9,
        stack: ['Docker', 'Node.js / Go', 'PostgreSQL', 'CI/CD'],
      },
      {
        id: 'mobile-app',
        label: 'Cross-Platform Mobile App',
        description: 'iOS & Android companion experience synced with your backend.',
        baseInr: 240000,
        weeks: 6,
        hoursSavedPerWeek: 8,
        stack: ['React Native', 'Expo', 'TypeScript', 'REST API'],
      },
    ],
  },
  {
    id: 'cloud-infra',
    title: 'Cloud Infrastructure',
    shortTitle: 'Cloud & DevOps',
    tagline: 'Zero-trust AWS/Azure deployments, CI/CD pipelines, and observability.',
    accent: '#007b83',
    accentSoft: '#ebeeee',
    capabilities: [
      {
        id: 'zero-trust-cloud',
        label: 'AWS / Azure Zero-Trust Setup',
        description: 'Hardened VPC, IAM least-privilege, WAF, TLS & security headers.',
        baseInr: 125000,
        weeks: 3,
        hoursSavedPerWeek: 6,
        stack: ['AWS / Azure', 'Terraform', 'Cloudflare', 'Nginx'],
      },
      {
        id: 'cicd-observability',
        label: 'CI/CD & Observability Suite',
        description: 'Automated testing, blue-green deploys, logs & uptime alerts.',
        baseInr: 95000,
        weeks: 2,
        hoursSavedPerWeek: 8,
        stack: ['GitHub Actions', 'Docker', 'Sentry', 'OpenTelemetry'],
      },
      {
        id: 'perf-hardening',
        label: 'Performance & Cost Optimization',
        description: 'Core Web Vitals tuning, caching layers & cloud bill reduction.',
        baseInr: 85000,
        weeks: 2,
        hoursSavedPerWeek: 5,
        stack: ['Redis', 'CDN Edge', 'Lighthouse', 'Next.js'],
      },
    ],
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing & Technical SEO',
    shortTitle: 'SEO & Growth',
    tagline: 'Technical SEO engineering, conversion funnels, and CRM automation.',
    accent: '#774e00',
    accentSoft: '#ffddb3',
    capabilities: [
      {
        id: 'technical-seo',
        label: 'Technical SEO & Core Web Vitals',
        description: 'Canonical URLs, structured JSON-LD, sitemap & crawl fixes.',
        baseInr: 65000,
        weeks: 2,
        hoursSavedPerWeek: 4,
        stack: ['JSON-LD', 'Search Console', 'Next.js SEO', 'Lighthouse'],
      },
      {
        id: 'crm-funnel',
        label: 'CRM & Lead-Nurture Automation',
        description: 'Automated email/WhatsApp follow-ups, scoring & pipeline sync.',
        baseInr: 90000,
        weeks: 3,
        hoursSavedPerWeek: 11,
        stack: ['HubSpot', 'Webhooks', 'Analytics', 'Email APIs'],
      },
      {
        id: 'cro-redesign',
        label: 'High-Conversion Funnel Engineering',
        description: 'Interactive calculators, A/B tested landing pages & tracking.',
        baseInr: 105000,
        weeks: 3,
        hoursSavedPerWeek: 6,
        stack: ['React', 'GA4 Events', 'Tailwind CSS', 'WCAG A11y'],
      },
    ],
  },
];

export const SCALE_TIERS: ScaleTier[] = [
  {
    id: 'mvp',
    label: 'MVP / Pilot',
    subtitle: 'Validate fast with core workflow',
    multiplier: 1.0,
    timelineFactor: 1.0,
    teamSummary: '1 Tech Lead + 1 Full-Stack Engineer',
    deliverableNote: 'Single environment, core integrations, launch-ready docs.',
  },
  {
    id: 'growth',
    label: 'Growth Ready',
    subtitle: 'Built for live traffic & teams',
    multiplier: 1.45,
    timelineFactor: 1.25,
    teamSummary: '1 Architect + 2 Engineers + 1 UI/UX Designer',
    deliverableNote: 'Staging + prod CI/CD, analytics, automated tests, 30-day hypercare.',
  },
  {
    id: 'enterprise',
    label: 'Enterprise Scale',
    subtitle: 'Security, SLA & multi-region',
    multiplier: 2.1,
    timelineFactor: 1.55,
    teamSummary: 'Principal Architect + 3-4 Engineers + QA + DevOps',
    deliverableNote: 'Zero-trust audit, SSO/RBAC, load testing, 99.9% SLA & handover.',
  },
];

export const LIFECYCLE_PHASES = [
  { step: '01', title: 'Discovery & audit', share: 0.1 },
  { step: '02', title: 'Strategy & blueprinting', share: 0.14 },
  { step: '03', title: 'High-fidelity design', share: 0.16 },
  { step: '04', title: 'Technical implementation', share: 0.36 },
  { step: '05', title: 'Quality & integrity check', share: 0.14 },
  { step: '06', title: 'Deployment & evolution', share: 0.1 },
];

export const TIME_SLOTS_IST = [
  '10:30 AM IST',
  '12:00 PM IST',
  '02:30 PM IST',
  '04:00 PM IST',
  '05:30 PM IST',
];

export type AuditCategory = 'UX & Conversion' | 'Styling & A11y' | 'Frontend & Perf' | 'SEO & Security';
export type AuditSeverity = 'Critical' | 'High' | 'Medium';

export interface AuditFinding {
  id: string;
  title: string;
  category: AuditCategory;
  severity: AuditSeverity;
  page: string;
  evidence: string;
  impact: string;
  fix: string;
  fixedInPrototype: boolean;
}

export const AUDIT_FINDINGS: AuditFinding[] = [
  {
    id: 'ux-contact-funnel',
    title: 'Unguided 5-field inquiry form with zero scoping or ROI tools',
    category: 'UX & Conversion',
    severity: 'Critical',
    page: '/, /services, /contact',
    evidence: 'Every CTA routes to /contact with only fullName, email, company, industry, and free-text message — no service selector, budget range, timeline, or booking slot.',
    impact: 'High-intent B2B leads face friction explaining project scope and have no cost/ROI clarity before submitting, depressing conversion.',
    fix: 'Replace with an interactive Smart Discovery & ROI Studio featuring capability selection, instant estimates, ROI break-even chart, and IST slot booking.',
    fixedInPrototype: true,
  },
  {
    id: 'a11y-contact-labels',
    title: 'Form labels unlinked from inputs & low-contrast 10px micro-copy',
    category: 'Styling & A11y',
    severity: 'Critical',
    page: '/contact',
    evidence: '<label class="text-[10px] font-black uppercase tracking-widest opacity-60 ml-4"> has no htmlFor, inputs lack id, aria-label, and autocomplete attributes.',
    impact: 'Screen readers cannot associate labels with inputs, clicking labels does not focus fields, and 10px text at 60% opacity fails readability & WCAG AA contrast.',
    fix: 'Link every <label htmlFor> to a matching input id, raise label font size to 13–14px high contrast, add autocomplete, inline validation, and aria-describedby.',
    fixedInPrototype: true,
  },
  {
    id: 'ux-newsletter-missing-input',
    title: 'Footer newsletter CTA has no email input form in DOM',
    category: 'UX & Conversion',
    severity: 'High',
    page: 'Global Footer (all pages)',
    evidence: 'Homepage footer reads "Join 25k+ architects..." with a button "Join the Newsletter" but zero <form> or <input type="email"> inside the homepage DOM.',
    impact: 'Adds an extra click/modal hop or dead-end expectation for users trying to subscribe quickly from the footer.',
    fix: 'Embed a single-field inline email capture form directly inside the footer with real-time validation and confirmation state.',
    fixedInPrototype: true,
  },
  {
    id: 'sec-missing-headers',
    title: 'All 6 standard HTTP security headers are missing',
    category: 'SEO & Security',
    severity: 'Critical',
    page: 'All HTTP responses (cynbit.in)',
    evidence: 'Missing Strict-Transport-Security, Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and Permissions-Policy. Exposes Server: nginx/1.24.0 & X-Powered-By: Next.js.',
    impact: 'Leaves the domain exposed to clickjacking, MIME sniffing, downgrade attacks, and stack fingerprinting.',
    fix: 'Add security headers in Next.js/Nginx/Vercel config (included in vercel.json of this prototype) and disable X-Powered-By.',
    fixedInPrototype: true,
  },
  {
    id: 'seo-duplicate-titles',
    title: 'Duplicate "| Cynbit Technologies" title suffix & fallback titles',
    category: 'SEO & Security',
    severity: 'High',
    page: '/careers, /blog, /case-studies, /diaries, /privacy, /terms',
    evidence: '/careers renders "Careers | Cynbit Technologies | Cynbit Technologies". /case-studies and /diaries reuse the generic homepage title instead of unique page titles.',
    impact: 'Hurts search click-through rate (CTR), truncates SERP titles, and signals template misconfiguration to crawlers.',
    fix: 'Fix Next.js metadata title.template so pages do not manually append "| Cynbit Technologies", and add unique titles for /case-studies and /diaries.',
    fixedInPrototype: false,
  },
  {
    id: 'seo-missing-canonical',
    title: 'Missing rel="canonical" on 15 of 17 core pages',
    category: 'SEO & Security',
    severity: 'High',
    page: '/, /services, /products, /case-studies, /contact, etc.',
    evidence: 'Only /bitelevate and /internship include <link rel="canonical">. Homepage and all core commercial pages omit it.',
    impact: 'Risks duplicate URL indexing (query strings, trailing slashes, HTTP/www variants) and dilutes SEO authority.',
    fix: 'Set alternates.canonical globally inside each route metadata object (included on this prototype).',
    fixedInPrototype: true,
  },
  {
    id: 'perf-css-bloat',
    title: 'Heavy 225.9 KB main CSS bundle on initial load',
    category: 'Frontend & Perf',
    severity: 'High',
    page: 'All pages (/_next/static/css/57ff0b2b25dad4bf.css)',
    evidence: 'Single stylesheet weighs 225,923 bytes uncompressed alongside an 8.6 KB font CSS and external Material Symbols Google Fonts stylesheet.',
    impact: 'Delays First Contentful Paint (FCP) on slower mobile networks in India and globally.',
    fix: 'Audit Tailwind safelist/unused classes, drop external Material Symbols stylesheet in favor of tree-shaken SVG icons (Lucide), and keep CSS lean.',
    fixedInPrototype: true,
  },
  {
    id: 'perf-unsplash-4k',
    title: 'Case-study cards request 4K stock Unsplash images & duplicate photo',
    category: 'Frontend & Perf',
    severity: 'Medium',
    page: '/case-studies (20 images), /bitelevate (35 images)',
    evidence: 'Images pass w=3840&q=75 via /_next/image and reuse stock photo photo-1441984904996-e0b6ba687e04 on two different case studies.',
    impact: 'Inflates page weight, slows LCP, and reduces brand authenticity when real client screenshots are replaced with generic stock photos.',
    fix: 'Add tight responsive sizes props (max 800–1200w for cards), use real project screenshots/mockups, and deduplicate image assets.',
    fixedInPrototype: false,
  },
  {
    id: 'a11y-mobile-menu-and-skip',
    title: 'Missing skip-to-content link & unlabelled mobile menu button',
    category: 'Styling & A11y',
    severity: 'High',
    page: 'Global Header (all pages)',
    evidence: 'No skip link exists before <header>. Mobile menu toggle contains only Material Symbol ligature text "menu" with no aria-label or aria-expanded.',
    impact: 'Keyboard users must tab through every nav item on every page; screen readers announce "menu button" instead of state.',
    fix: 'Add a keyboard-accessible skip link and explicit aria-label + aria-expanded attributes on interactive header controls.',
    fixedInPrototype: true,
  },
  {
    id: 'content-typo-diaries',
    title: 'Typo in live <h1> heading on Student Diaries page',
    category: 'Styling & A11y',
    severity: 'Medium',
    page: '/diaries',
    evidence: 'Live H1 reads "Student Diaries: Unheared Stories" ("Unheared" misspelled).',
    impact: 'Undermines perceived editorial polish and attention to detail on a public-facing page.',
    fix: 'Correct copy to "Student Diaries: Unheard Stories" and add spellcheck/copy QA to CI or PR reviews.',
    fixedInPrototype: false,
  },
  {
    id: 'perf-inline-styles',
    title: '137 inline style attributes on homepage HTML & SSR-empty /candidate/[id]',
    category: 'Frontend & Perf',
    severity: 'Medium',
    page: '/ and /candidate/[id]',
    evidence: 'Homepage contains 137 inline style="..." attributes. Candidate task page (/candidate/[id]) renders empty shell HTML without loading skeleton metadata.',
    impact: 'Inline styles complicate theming/CSP policies (forcing unsafe-inline) and client-only task routes flash blank during hydration.',
    fix: 'Move recurring inline styles into Tailwind utility classes and add clean SSR/skeleton states plus a stricter CSP nonce policy.',
    fixedInPrototype: false,
  },
  {
    id: 'ux-no-pricing-anchor',
    title: 'No interactive service comparison or timeline transparency',
    category: 'UX & Conversion',
    severity: 'Medium',
    page: '/services',
    evidence: 'Services page presents 3 pillars with identical "Inquire east" links and no typical engagement ranges, timelines, or ROI context.',
    impact: 'Prospects cannot self-qualify before reaching out, increasing low-fit discovery calls for Cynbit engineers.',
    fix: 'Show transparent indicative pricing ranges, delivery weeks, and phased lifecycle breakdowns interactively inside the Discovery Studio.',
    fixedInPrototype: true,
  },
];

export interface FrontendTaskGroup {
  area: string;
  priority: 'P0' | 'P1' | 'P2';
  items: string[];
}

export const FRONTEND_IMPROVEMENT_ROADMAP: FrontendTaskGroup[] = [
  {
    area: 'Conversion & /contact Funnel',
    priority: 'P0',
    items: [
      'Replace static 5-field /contact form with the Smart Discovery & ROI Studio (implemented here).',
      'Add linked <label htmlFor>, input id, autocomplete, 14px crisp contrast labels, and inline error validation.',
      'Add direct inline email input in the global footer newsletter section instead of a button-only prompt.',
      'Offer instant IST/UTC discovery call slot booking and downloadable project brief summary.',
    ],
  },
  {
    area: 'Styling, Typography & Accessibility',
    priority: 'P0',
    items: [
      'Eliminate 10px opacity-60 form labels — enforce >=13px label size and WCAG AA 4.5:1 contrast everywhere.',
      'Add keyboard skip-to-content link, visible :focus-visible outlines, and aria-label / aria-expanded on menu & dropdown buttons.',
      'Replace Material Symbols icon font ligatures (which read aloud literally) with inline SVG / Lucide icons + aria-hidden.',
      'Respect prefers-reduced-motion across scroll animations and transitions.',
    ],
  },
  {
    area: 'Performance & Asset Hygiene',
    priority: 'P1',
    items: [
      'Shrink main stylesheet from 225.9 KB by auditing Tailwind utility generation and removing unused rules.',
      'Add accurate sizes attributes on /case-studies and /bitelevate images so mobile devices do not request w=3840 assets.',
      'Replace duplicated Unsplash stock photo (photo-1441984904996-e0b6ba687e04) with authentic project mockups/screenshots.',
      'Move inline style="..." attributes (137 on homepage) to reusable Tailwind/CSS token classes.',
    ],
  },
  {
    area: 'SEO, Content QA & Security Headers',
    priority: 'P1',
    items: [
      'Fix Next.js title template duplication ("| Cynbit Technologies | Cynbit Technologies") on /careers, /blog, /privacy, /terms, /cookies, /navigation.',
      'Give /case-studies and /diaries unique <title> and meta descriptions.',
      'Add rel="canonical" on the 15 missing routes (/, /services, /products, /contact, /case-studies, etc.).',
      'Fix typo on /diaries H1: "Unheared Stories" -> "Unheard Stories".',
      'Deploy HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy headers and hide X-Powered-By.',
    ],
  },
  {
    area: 'Candidate & Client UX Polish',
    priority: 'P2',
    items: [
      'Add SSR loading skeletons and proper robots noindex metadata to /candidate/[id] routes.',
      'Add interactive filters (Industry, Domain, Metric) on /case-studies and role search/filter on /careers.',
      'Add subtle before/after metric visuals and interactive architecture diagrams on /products.',
    ],
  },
];
