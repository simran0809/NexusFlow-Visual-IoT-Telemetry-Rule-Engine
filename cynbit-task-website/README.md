# Cynbit Smart Discovery & ROI Studio

Working full-stack prototype and evidence-based website audit built for the **Cynbit Technologies Full Stack Developer Intern Task**.

## Highlights
- **Interactive Smart Discovery & ROI Studio**: Multi-domain capability selector (AI Automation, Custom Software & SaaS, Cloud Infrastructure, Digital Marketing & SEO), scale calibration, `INR ₹ / USD $` toggle, 12-month break-even SVG chart, 6-phase delivery roadmap, and downloadable Markdown brief.
- **WCAG-Accessible Discovery Booking Flow**: Rebuilds live `cynbit.in/contact` with linked `htmlFor`/`id` labels, 14px contrast labels, `autocomplete`, inline `aria-invalid` validation, IST slot picker, and `POST /api/inquiries` serverless endpoint (with graceful `localStorage` fallback).
- **Live Website Audit & Frontend Fix Roadmap**: Documents 12 real, measured findings across `cynbit.in` (conversion, accessibility, styling, performance, SEO, security headers) with filterable cards, Before/After matrix, and a `P0 / P1 / P2` backlog.
- **Security & Performance Hardening**: Includes all 6 missing HTTP security headers in `vercel.json`, lean Tailwind v4 styling, tree-shaken Lucide SVG icons, skip-to-content link, and inline footer newsletter capture.

## Tech Stack
React 19 · TypeScript · Vite · Tailwind CSS v4 · Lucide React · Vercel Serverless Functions (`/api/inquiries`)

## Local Development
```bash
npm install
npm run typecheck
npm run build
npm run dev
```

See [TECHNICAL_REPORT.md](./TECHNICAL_REPORT.md) for the complete problem statement, audit evidence, architecture decisions, measurable results, and deployment guide.
