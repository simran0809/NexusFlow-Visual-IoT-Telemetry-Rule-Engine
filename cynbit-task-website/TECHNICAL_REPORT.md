# Technical Report — Improving Cynbit's Website

**Candidate Deliverable:** Full Stack Developer Intern Task — *Improve Cynbit's Website*  
**Target Website Analyzed:** `https://cynbit.in` (17 public routes + CSS/HTML/HTTP headers)  
**Proposed Improvement:** **Cynbit Smart Discovery & ROI Studio** + WCAG-Accessible Booking Flow

---

## 1. Executive Summary

After auditing `cynbit.in` from both a **user (conversion/UX)** and **developer (accessibility, styling, performance, SEO, security)** perspective, Cynbit already has a strong visual identity (`#006067` deep teal, `Plus Jakarta Sans`, crisp light `#f7fafa` surfaces) and clean architectural storytelling.

However, the **single highest-impact gap** lies in the **lead-to-discovery conversion funnel**:
- Every major CTA across `/` and `/services` (`Get Started Now`, `Start discovery`, `Inquire`, `Start discovery phase`) drops visitors onto a generic 5-field `/contact` form with **no service selector, no budget/timeline anchor, no ROI justification, no scheduling slot**, and **critical WCAG accessibility faults** (unlinked `10px` labels at `60%` opacity, missing `id`/`htmlFor`/`autocomplete`).

This repository implements a working full-stack prototype — the **Cynbit Smart Discovery & ROI Studio** — that upgrades Cynbit's static contact funnel into an interactive project scoping, 12-month ROI modeling, brief export, and WCAG-accessible booking experience, while also remediating key security, styling, and SEO gaps.

---

## 2. Live Website Audit Findings (`cynbit.in`)

### A. User Perspective (UX, Styling & Conversion)
1. **Unguided `/contact` funnel (Critical):** Only `fullName`, `email`, `company`, `industry`, and free-text `message`. Visitors exploring AI Automation, Custom SaaS, Cloud, or Technical SEO have zero interactive scoping, pricing anchors, or call scheduling.
2. **No pricing or timeline transparency (Medium):** `/services` repeats identical `"Inquire"` buttons across pillars without indicative effort ranges or delivery weeks.
3. **Footer newsletter CTA lacks an inline email input (High):** Footer copy promises *"Join 25k+ architects receiving our weekly technical and strategic deep-dives"* alongside a `"Join the Newsletter"` button, with zero `<form>` or `<input>` in the initial homepage DOM.
4. **Live editorial typo on `/diaries` (Medium):** The page `<h1>` currently renders `"Student Diaries: Unheared Stories"` (misspelling of *"Unheard"*).
5. **Stock photo duplication on `/case-studies` (Medium):** Multiple case studies use Unsplash stock photos rather than authentic product screenshots, and `photo-1441984904996-e0b6ba687e04` appears on two distinct cards.

### B. Developer Perspective (Accessibility, Performance, SEO & Security)
1. **Unlinked & low-contrast form labels on `/contact` (Critical):**
   - Exact markup observed: `<label class="text-[10px] font-black uppercase tracking-widest opacity-60 ml-4">Full Name</label>`
   - No `htmlFor` attribute, no matching input `id`, no `aria-label`, and no `autocomplete`. Fails click-to-focus, screen-reader labeling, and readability/contrast guidance.
2. **Verified WCAG contrast & micro-typography faults on `/` and `/contact` (High):**
   - **68 instances** of `8–11px` text (`text-[8px]`, `text-[9px]`, `text-[10px]`, `text-[11px]`) on `/`, and **47** on `/contact`.
   - **`/contact` labels** (`#181c1d` @ 60% on `#f7fafa` = `#717575`): **4.44:1** (fails WCAG AA `4.5:1`).
   - **Low-opacity muted text**: `#3e494a` @ 60% = **3.11:1**; `#181c1d` @ 40% = **2.48:1**; `#6e797a` outline = **4.28:1** (all fail AA).
   - **Almost invisible input borders**: `border-outline-variant/10` (`#bdc9ca` @ 10% on `#f1f4f4` = `#ecf0f0`) yields **1.04:1** (WCAG 1.4.11 recommends `3.0:1` for UI boundaries).
   - **Excessive tracking & pill radii**: 56 `tracking-widest`/`tracking-[0.x em]` usages and 15 `rounded-[2-4rem]` containers hurt dense scannability on small screens.
3. **Heading skips & duplicated marquee readouts (High):**
   - Homepage skips `h2 -> h4` **4 separate times** (`h1 h2 h3... h2 h4... h2 h4... h2 h4...`).
   - Client marquee renders `"Marketing Addict"` **6 times** with **0 `aria-hidden` attributes** across the entire homepage HTML — screen readers announce every partner name repeatedly.
4. **Missing keyboard skip link & mobile menu ARIA (High):** No skip-to-content link before `<header>`. The mobile hamburger button relies on Material Symbols ligature text `"menu"` without `aria-label` or `aria-expanded`.
5. **All 6 standard HTTP security headers missing (Critical):**
   - Missing: `Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.
   - Exposes `Server: nginx/1.24.0 (Ubuntu)` and `X-Powered-By: Next.js`.
6. **SEO metadata defects (High):**
   - Duplicate title suffix template bug on `/careers` (`"Careers | Cynbit Technologies | Cynbit Technologies"`), `/blog`, `/navigation`, `/privacy`, `/terms`, `/cookies`.
   - `/case-studies` and `/diaries` fall back to the generic homepage `<title>`.
   - `<link rel="canonical">` is missing on **15 of 17** core pages (only `/bitelevate` and `/internship` include it).
7. **CSS & asset bloat (High/Medium):**
   - Main stylesheet (`/_next/static/css/57ff0b2b25dad4bf.css`) weighs **225.92 KB** uncompressed alongside an extra `8.6 KB` font CSS and an external Google Fonts Material Symbols stylesheet.
   - Case-study cards request `w=3840&q=75` (4K) Unsplash images via `/_next/image`.
   - Homepage HTML contains **137 inline `style="..."` attributes**, complicating CSP hardening.
8. **Client-only `/candidate/[id]` shell (Medium):** Renders empty main content HTML prior to hydration with no SSR loading skeleton or route-specific metadata.

---

## 3. Problem Statement & Hypothesis

- **Problem:** High-intent B2B buyers visiting `cynbit.in` cannot quickly estimate scope, timeline, investment, or ROI before contacting the team, and face accessibility friction on `/contact`.
- **Hypothesis:** Replacing the static inquiry form with an interactive **Smart Discovery & ROI Studio** (preserving Cynbit's exact visual identity) will:
  1. Reduce inquiry ambiguity by attaching structured scope, team pod, tech stack, and ROI assumptions to every lead.
  2. Increase perceived engineering maturity and self-qualification before sales calls.
  3. Achieve clean WCAG 2.2 accessibility, lean CSS payload, and hardened HTTP security headers.

---

## 4. Technical Stack Choices

| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| **UI & State** | React 19 + TypeScript (strict) | Type-safe pricing/ROI engine, modular components, zero runtime surprises. |
| **Styling** | Tailwind CSS v4 (`@theme` tokens) | Mirrors Cynbit's exact extracted design tokens (`#006067`, `#12629d`, `#f7fafa`, `Plus Jakarta Sans`) with a drastically smaller CSS bundle. |
| **Build Tool** | Vite 6 | Fast HMR, ES2020 targeting, optimized production chunks, 1-click deployment to Vercel/Netlify/GitHub Pages. |
| **Icons** | `lucide-react` | Tree-shaken inline SVGs with `aria-hidden="true"` — removes the external Material Symbols font stylesheet and fixes ligature screen-reader announcements. |
| **Charts** | Custom Accessible SVG (`RoiChart.tsx`) | Zero heavy chart library overhead (~0 KB external dep) with `role="img"` + descriptive `aria-label`. |
| **API Layer** | Vercel Serverless Function (`api/inquiries.js`) | Real `POST /api/inquiries` endpoint validating name, email, and capabilities, returning structured `CYN-*` reference IDs with safe headers (`X-Content-Type-Options: nosniff`, `Cache-Control: no-store`). Includes graceful `localStorage` fallback when previewed statically. |
| **Security & Routing** | `vercel.json` | Adds all 6 missing HTTP security headers (`HSTS`, `CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`). |

---

## 5. Key Features Implemented

1. **Interactive Domain & Capability Selector** — Covers Cynbit's 4 real domains (AI Automation Suite, Custom Software & SaaS, Cloud Infrastructure, Digital Marketing & Technical SEO) with multi-select across domains.
2. **Dynamic Scale, Fast-Track & Currency Calibration** — Supports `MVP / Pilot`, `Growth Ready`, `Enterprise Scale`, parallel fast-track sprint toggle, and live `₹ INR` / `$ USD` switching.
3. **Live ROI & 12-Month Break-Even Engine** (`src/utils/estimator.ts`) — Computes indicative investment range, parallelized delivery weeks, Cynbit's 6-phase delivery roadmap, annual hours reclaimed, payback period (months), 12-month ROI %, and recommended tech stack.
4. **One-Click Brief Export** — Copy formatted Markdown summary to clipboard or download `.md` project brief directly.
5. **WCAG-Accessible Discovery Call Booking Form** (`src/components/BookingForm.tsx`) — Linked `<label htmlFor>` / `id`, `14px` high-contrast labels, `autocomplete`, inline `aria-invalid` + `role="alert"` validation, IST slot picker, server API submission (`POST /api/inquiries`), and recent brief history.
6. **Interactive Live Audit & Frontend Fix Roadmap Tabs** — Filterable findings dashboard (`UX & Conversion`, `Styling & A11y`, `Frontend & Perf`, `SEO & Security`), search, Before vs. After comparison table, and prioritized `P0 / P1 / P2` engineering backlog.
7. **Inline Footer Newsletter Form** — Directly embeds validated email signup in the footer (fixing the missing `<input>` on live `cynbit.in`).

---

## 6. Measurable Before vs. After Results

| Metric | Live `cynbit.in` (Before) | This Prototype (After) |
| :--- | :--- | :--- |
| Main CSS Bundle (uncompressed) | **225.92 KB** + 8.6 KB + Material Symbols font | **30.66 KB** (**6.11 KB gzip**) — **86.4% smaller** |
| Production JS Bundle | Multiple Next.js chunks + client hydration | **303.06 KB** (**92.13 KB gzip**), zero external chart libs |
| `/contact` Form Accessibility | 10px opacity-60, unlinked labels, no `autocomplete` | 14px high contrast, linked `htmlFor`/`id`, `autocomplete`, `aria-invalid` |
| HTTP Security Headers | **0 / 6** present | **6 / 6** configured in `vercel.json` |
| Canonical SEO Link | Missing on 15 / 17 routes | Configured in `index.html` |
| Keyboard Skip Link & Menu ARIA | Missing | Included (`skip-link`, `aria-expanded`, `aria-label`) |
| Footer Newsletter Input | Button prompt only | Inline validated `<form>` with `<input type="email">` |
| Scoping & ROI Capability | None | Live multi-domain estimator + SVG break-even chart + `.md` export |

---

## 7. Prioritized Frontend Fix Checklist for Cynbit's Production Repo

- **P0:** Upgrade `/contact` to the Smart Discovery Studio; fix unlinked 10px labels; add inline footer newsletter form; add skip link, `aria-label`, and `aria-expanded`; replace Material Symbols ligatures with inline SVGs.
- **P1:** Shrink the 225.9 KB Tailwind CSS bundle; add responsive `sizes` props on `/case-studies` & `/bitelevate` images; deduplicate Unsplash stock photo `photo-1441984904996-e0b6ba687e04`; fix duplicate `| Cynbit Technologies` title templates and add unique titles for `/case-studies` & `/diaries`; add `rel="canonical"` to the 15 missing routes; fix `"Unheared Stories"` typo on `/diaries`; enable all 6 security headers and remove `X-Powered-By`.
- **P2:** Add SSR skeletons + `robots: noindex` metadata on `/candidate/[id]`; add domain/industry filters on `/case-studies` and role filters on `/careers`.

---

## 8. Running Locally & Deploying

```bash
npm install
npm run typecheck
npm run build
npm run dev      # http://localhost:5173
```

**Deploy to Vercel (recommended — enables `/api/inquiries` & security headers automatically):**
1. Push this repository to GitHub.
2. Import the GitHub repo in [vercel.com/new](https://vercel.com/new) (Framework Preset: **Vite**).
3. Click **Deploy** — live URL is generated in under 30 seconds.

*Note on verification:* Live site inspection used direct HTTP/HTML/CSS/header analysis of `cynbit.in` because Chrome DevTools MCP was unavailable in this execution environment. Visual verification in Chrome/Lighthouse can be run immediately after `npm run dev` or post-deploy.
