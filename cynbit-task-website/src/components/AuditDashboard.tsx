import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  AUDIT_FINDINGS,
  AuditCategory,
  AuditSeverity,
  FRONTEND_IMPROVEMENT_ROADMAP,
} from '../data/cynbitData';

const CATEGORIES: Array<'All' | AuditCategory> = [
  'All',
  'UX & Conversion',
  'Styling & A11y',
  'Frontend & Perf',
  'SEO & Security',
];

const SEVERITY_STYLE: Record<AuditSeverity, string> = {
  Critical: 'bg-error-container text-on-error-container',
  High: 'bg-tertiary-fixed text-on-tertiary-fixed',
  Medium: 'bg-secondary-fixed text-on-secondary-fixed',
};

const COMPARISON_ROWS = [
  {
    metric: 'Inquiry & Conversion Flow',
    before: 'Unguided 5-field form on /contact',
    after: 'Interactive Scope + ROI Studio + IST Slot Picker',
  },
  {
    metric: 'Form Label Accessibility',
    before: '10px, opacity-60, no htmlFor/id/autocomplete',
    after: '14px crisp contrast, linked htmlFor, aria-invalid & alerts',
  },
  {
    metric: 'Footer Newsletter Capture',
    before: 'Button prompt only (no <input> in DOM)',
    after: 'Inline validated email form directly in footer',
  },
  {
    metric: 'HTTP Security Headers',
    before: '0 of 6 standard headers set (X-Powered-By exposed)',
    after: '6 of 6 configured via vercel.json (HSTS, CSP, XFO, etc.)',
  },
  {
    metric: 'Canonical SEO Link',
    before: 'Missing on 15 of 17 core pages',
    after: 'Present globally in route metadata',
  },
  {
    metric: 'Icon Rendering & A11y',
    before: 'External Material Symbols font ligatures',
    after: 'Tree-shaken Lucide SVGs with aria-hidden="true"',
  },
  {
    metric: 'Skip Link & Mobile Menu ARIA',
    before: 'Missing skip link & aria-expanded/aria-label',
    after: 'Keyboard skip link + full ARIA disclosure state',
  },
];

export function AuditDashboard({ mode }: { mode: 'audit' | 'roadmap' }) {
  const [category, setCategory] = useState<'All' | AuditCategory>('All');
  const [query, setQuery] = useState('');
  const [onlyFixed, setOnlyFixed] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AUDIT_FINDINGS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (onlyFixed && !item.fixedInPrototype) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.page.toLowerCase().includes(q) ||
        item.evidence.toLowerCase().includes(q) ||
        item.fix.toLowerCase().includes(q)
      );
    });
  }, [category, query, onlyFixed]);

  const criticalCount = AUDIT_FINDINGS.filter((f) => f.severity === 'Critical').length;
  const fixedCount = AUDIT_FINDINGS.filter((f) => f.fixedInPrototype).length;

  if (mode === 'roadmap') {
    return (
      <section aria-labelledby="roadmap-heading" className="space-y-8">
        <div className="rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-6 sm:p-8">
          <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
            Prioritized Engineering Backlog
          </p>
          <h2
            id="roadmap-heading"
            className="mt-1 text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl"
          >
            What frontend work Cynbit should ship next
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-on-surface-variant">
            Every task below traces back to verifiable faults observed on live{' '}
            <code className="rounded bg-surface-container px-1.5 py-0.5 text-xs">cynbit.in</code>{' '}
            routes, grouped by priority (<strong className="text-on-surface">P0</strong> = immediate
            conversion/a11y blockers, <strong className="text-on-surface">P1</strong> = perf/SEO/security,{' '}
            <strong className="text-on-surface">P2</strong> = UX polish).
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {FRONTEND_IMPROVEMENT_ROADMAP.map((group) => (
              <div
                key={group.area}
                className="rounded-2xl border border-outline-variant/40 bg-surface p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-on-surface">{group.area}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                      group.priority === 'P0'
                        ? 'bg-error-container text-on-error-container'
                        : group.priority === 'P1'
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : 'bg-secondary-fixed text-on-secondary-fixed'
                    }`}
                  >
                    {group.priority}
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-sm text-on-surface-variant">
                  {group.items.map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <ClipboardCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="audit-heading" className="space-y-8">
      {/* KPI Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-on-surface-variant">
            <AlertTriangle className="h-4 w-4 text-primary" aria-hidden="true" />
            Live Findings Audited
          </div>
          <p className="mt-2 text-3xl font-extrabold text-on-surface">{AUDIT_FINDINGS.length}</p>
          <p className="mt-1 text-xs text-on-surface-variant">
            Across 17 public routes on cynbit.in
          </p>
        </div>
        <div className="rounded-3xl border border-error/25 bg-surface-container-lowest p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-error">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            Critical Blockers
          </div>
          <p className="mt-2 text-3xl font-extrabold text-error">{criticalCount}</p>
          <p className="mt-1 text-xs text-on-surface-variant">
            Conversion, WCAG labels &amp; HTTP security headers
          </p>
        </div>
        <div className="rounded-3xl border border-primary/25 bg-surface-container-lowest p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Fixed in This Prototype
          </div>
          <p className="mt-2 text-3xl font-extrabold text-primary">{fixedCount}</p>
          <p className="mt-1 text-xs text-on-surface-variant">
            Implemented &amp; demonstrable live right now
          </p>
        </div>
      </div>

      {/* Before vs After Matrix */}
      <div className="overflow-hidden rounded-3xl border border-outline-variant/40 bg-surface-container-lowest">
        <div className="border-b border-outline-variant/30 px-6 py-5">
          <h2
            id="audit-heading"
            className="text-xl font-extrabold tracking-tight text-on-surface"
          >
            Before vs. After Comparison
          </h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            Measured directly from live <code className="rounded bg-surface-container px-1 text-xs">cynbit.in</code> HTML, CSS &amp; HTTP headers.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-surface text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              <tr>
                <th className="px-6 py-3.5">Area</th>
                <th className="px-6 py-3.5">Live cynbit.in (Before)</th>
                <th className="px-6 py-3.5 text-primary">This Prototype (After)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/25">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.metric} className="hover:bg-surface/60">
                  <td className="px-6 py-3.5 font-bold text-on-surface">{row.metric}</td>
                  <td className="px-6 py-3.5 text-on-surface-variant">{row.before}</td>
                  <td className="px-6 py-3.5 font-semibold text-primary">{row.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Filterable Detailed Findings */}
      <div className="rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter findings by category">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-on-surface">
              <input
                type="checkbox"
                checked={onlyFixed}
                onChange={(e) => setOnlyFixed(e.target.checked)}
                className="h-4 w-4 rounded accent-primary"
              />
              Fixed in prototype only
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-outline"
                aria-hidden="true"
              />
              <label htmlFor="audit-search" className="sr-only">
                Search audit findings
              </label>
              <input
                id="audit-search"
                type="search"
                placeholder="Search route or issue..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-52 rounded-full border border-outline-variant bg-surface py-1.5 pl-9 pr-4 text-xs font-medium text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-outline-variant/40 bg-surface p-5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${SEVERITY_STYLE[item.severity]}`}>
                    {item.severity}
                  </span>
                  <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-[11px] font-semibold text-on-surface-variant">
                    {item.category}
                  </span>
                  {item.fixedInPrototype && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-fixed px-2.5 py-0.5 text-[11px] font-bold text-on-primary-fixed">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Fixed Here
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-base font-bold text-on-surface">{item.title}</h3>
                <p className="mt-1 text-xs font-semibold text-primary">Page: {item.page}</p>

                <dl className="mt-3 space-y-2 text-xs leading-relaxed">
                  <div>
                    <dt className="font-bold text-on-surface">Evidence:</dt>
                    <dd className="text-on-surface-variant">{item.evidence}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-on-surface">Impact:</dt>
                    <dd className="text-on-surface-variant">{item.impact}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-primary">Recommended Fix:</dt>
                    <dd className="text-on-surface-variant">{item.fix}</dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="mt-8 text-center text-sm font-medium text-on-surface-variant">
            No findings match your filter. Try clearing the search or category filter.
          </p>
        )}
      </div>
    </section>
  );
}
