import { useState } from 'react';
import {
  ArrowDown,
  Bot,
  Check,
  Clock,
  Cloud,
  Code2,
  Copy,
  Download,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  Currency,
  DomainId,
  SCALE_TIERS,
  SERVICE_DOMAINS,
  ScaleId,
} from '../data/cynbitData';
import {
  EstimateResult,
  buildMarkdownBrief,
  formatMoney,
} from '../utils/estimator';
import { RoiChart } from './RoiChart';

interface DiscoveryStudioProps {
  selectedIds: string[];
  onToggleCapability: (id: string) => void;
  scaleId: ScaleId;
  onChangeScale: (id: ScaleId) => void;
  manualHoursPerWeek: number;
  onChangeManualHours: (hours: number) => void;
  hourlyCostUsd: number;
  onChangeHourlyCost: (cost: number) => void;
  currency: Currency;
  onChangeCurrency: (currency: Currency) => void;
  urgencyFastTrack: boolean;
  onToggleFastTrack: () => void;
  estimate: EstimateResult;
  onJumpToBooking: () => void;
}

const DOMAIN_ICONS: Record<DomainId, typeof Bot> = {
  'ai-automation': Bot,
  'software-dev': Code2,
  'cloud-infra': Cloud,
  'digital-marketing': TrendingUp,
};

export function DiscoveryStudio({
  selectedIds,
  onToggleCapability,
  scaleId,
  onChangeScale,
  manualHoursPerWeek,
  onChangeManualHours,
  hourlyCostUsd,
  onChangeHourlyCost,
  currency,
  onChangeCurrency,
  urgencyFastTrack,
  onToggleFastTrack,
  estimate,
  onJumpToBooking,
}: DiscoveryStudioProps) {
  const [activeDomainId, setActiveDomainId] = useState<DomainId>('ai-automation');
  const [copied, setCopied] = useState(false);

  const activeDomain =
    SERVICE_DOMAINS.find((d) => d.id === activeDomainId) ?? SERVICE_DOMAINS[0];

  const handleCopyBrief = async () => {
    const md = buildMarkdownBrief(estimate, currency);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadBrief = () => {
    const md = buildMarkdownBrief(estimate, currency);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cynbit-project-discovery-brief.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-labelledby="studio-heading"
      className="grid gap-8 lg:grid-cols-12 lg:items-start"
    >
      {/* Left Configuration Column */}
      <div className="space-y-6 lg:col-span-7">
        {/* Step 1: Domain & Capability Selection */}
        <div className="rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-5 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
                Step 01 · Choose Capabilities
              </p>
              <h2
                id="studio-heading"
                className="mt-1 text-xl font-bold tracking-tight text-on-surface sm:text-2xl"
              >
                What are we architecting together?
              </h2>
            </div>

            <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-bold text-on-surface-variant">
              {selectedIds.length} selected
            </span>
          </div>

          {/* Domain Tabs */}
          <div
            role="tablist"
            aria-label="Service domains"
            className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {SERVICE_DOMAINS.map((domain) => {
              const Icon = DOMAIN_ICONS[domain.id];
              const isActive = domain.id === activeDomainId;
              const countInDomain = domain.capabilities.filter((c) =>
                selectedIds.includes(c.id),
              ).length;

              return (
                <button
                  key={domain.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveDomainId(domain.id)}
                  className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3 text-left transition-all ${
                    isActive
                      ? 'border-primary bg-primary text-on-primary shadow-sm'
                      : 'border-outline-variant/50 bg-surface text-on-surface hover:border-primary/50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {countInDomain > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          isActive
                            ? 'bg-primary-fixed text-on-primary-fixed'
                            : 'bg-primary text-on-primary'
                        }`}
                      >
                        {countInDomain}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold leading-tight">
                    {domain.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-sm text-on-surface-variant">{activeDomain.tagline}</p>

          {/* Capability Cards */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {activeDomain.capabilities.map((cap) => {
              const checked = selectedIds.includes(cap.id);
              return (
                <button
                  key={cap.id}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => onToggleCapability(cap.id)}
                  className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                    checked
                      ? 'border-primary bg-primary-fixed/25 ring-1 ring-primary'
                      : 'border-outline-variant/50 bg-surface hover:border-primary/60 hover:bg-surface-container-low'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-on-surface">
                        {cap.label}
                      </span>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          checked
                            ? 'border-primary bg-primary text-on-primary'
                            : 'border-outline bg-surface-container-lowest'
                        }`}
                        aria-hidden="true"
                      >
                        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-on-surface-variant">
                      {cap.description}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-outline-variant/30 pt-2.5 text-xs font-semibold text-on-surface-variant">
                    <span>~{cap.weeks} wks</span>
                    <span className="text-primary">
                      ~{cap.hoursSavedPerWeek} hrs/wk saved
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Scale & ROI Inputs */}
        <div className="rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-5 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
                Step 02 · Calibrate Scale &amp; ROI
              </p>
              <h3 className="mt-1 text-xl font-bold tracking-tight text-on-surface">
                Size your rollout &amp; team savings
              </h3>
            </div>

            <div
              role="group"
              aria-label="Currency selector"
              className="inline-flex rounded-full border border-outline-variant/50 bg-surface p-1"
            >
              {(['INR', 'USD'] as Currency[]).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => onChangeCurrency(cur)}
                  aria-pressed={currency === cur}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold transition-colors ${
                    currency === cur
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {cur === 'INR' ? '₹ INR' : '$ USD'}
                </button>
              ))}
            </div>
          </div>

          {/* Scale Tier Buttons */}
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {SCALE_TIERS.map((tier) => {
              const active = tier.id === scaleId;
              return (
                <button
                  key={tier.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeScale(tier.id)}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? 'border-primary bg-primary text-on-primary shadow-sm'
                      : 'border-outline-variant/50 bg-surface text-on-surface hover:border-primary/50'
                  }`}
                >
                  <p className="text-sm font-bold">{tier.label}</p>
                  <p
                    className={`mt-1 text-xs ${
                      active ? 'text-on-primary-container' : 'text-on-surface-variant'
                    }`}
                  >
                    {tier.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Fast Track Switch */}
          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-outline-variant/40 bg-surface px-4 py-3.5">
            <div className="flex items-start gap-3">
              <Zap className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-on-surface">
                  Fast-Track Delivery Sprint
                </p>
                <p className="text-xs text-on-surface-variant">
                  Compresses schedule by ~22% with dedicated parallel engineering (+18%).
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={urgencyFastTrack}
              aria-label="Toggle fast-track delivery sprint"
              onClick={onToggleFastTrack}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                urgencyFastTrack ? 'bg-primary' : 'bg-outline-variant'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                  urgencyFastTrack ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* ROI Sliders */}
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="manual-hours-slider"
                  className="text-sm font-semibold text-on-surface"
                >
                  Manual Ops Hours / Week
                </label>
                <span className="rounded-lg bg-surface-container px-2.5 py-0.5 text-sm font-extrabold text-primary">
                  {manualHoursPerWeek} hrs
                </span>
              </div>
              <input
                id="manual-hours-slider"
                type="range"
                min={10}
                max={160}
                step={5}
                value={manualHoursPerWeek}
                onChange={(e) => onChangeManualHours(Number(e.target.value))}
                className="cynbit-slider"
              />
              <p className="mt-1.5 text-xs text-on-surface-variant">
                Repetitive tasks your team handles today (leads, support, reporting).
              </p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="hourly-cost-slider"
                  className="text-sm font-semibold text-on-surface"
                >
                  Avg. Team Hourly Cost
                </label>
                <span className="rounded-lg bg-surface-container px-2.5 py-0.5 text-sm font-extrabold text-primary">
                  {currency === 'INR'
                    ? `₹${Math.round(hourlyCostUsd * 84)}`
                    : `$${hourlyCostUsd}`}
                  /hr
                </span>
              </div>
              <input
                id="hourly-cost-slider"
                type="range"
                min={8}
                max={120}
                step={2}
                value={hourlyCostUsd}
                onChange={(e) => onChangeHourlyCost(Number(e.target.value))}
                className="cynbit-slider"
              />
              <p className="mt-1.5 text-xs text-on-surface-variant">
                Blended cost per hour used to compute payback &amp; annual ROI.
              </p>
            </div>
          </div>
        </div>

        {/* Cynbit 6-Phase Delivery Lifecycle Preview */}
        <div className="rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-5 shadow-xs sm:p-7">
          <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
            Architectural Lifecycle
          </p>
          <h3 className="mt-1 text-lg font-bold text-on-surface">
            Your estimated 6-phase Cynbit delivery schedule
          </h3>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {estimate.phases.map((phase) => (
              <div
                key={phase.step}
                className="rounded-2xl border border-outline-variant/35 bg-surface px-4 py-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-primary">
                    {phase.step}
                  </span>
                  <span className="text-xs font-bold text-on-surface-variant">
                    ~{phase.weeks} wks
                  </span>
                </div>
                <p className="mt-1 text-sm font-bold text-on-surface">
                  {phase.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Sticky Estimate Blueprint Column */}
      <aside
        aria-label="Live project estimate and ROI summary"
        className="space-y-4 lg:sticky lg:top-24 lg:col-span-5"
      >
        <div className="rounded-3xl border border-primary/25 bg-surface-container-lowest p-6 shadow-lg shadow-primary/5 sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-fixed px-3 py-1 text-xs font-extrabold text-on-primary-fixed">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Live Blueprint Estimate
            </span>
            <span className="text-xs font-semibold text-on-surface-variant">
              Indicative ±15%
            </span>
          </div>

          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Estimated Investment
            </p>
            <p
              aria-live="polite"
              className="mt-1 text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl"
            >
              {formatMoney(estimate.lowCost, currency, true)}{' '}
              <span className="text-outline">–</span>{' '}
              {formatMoney(estimate.highCost, currency, true)}
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-on-surface-variant">
              <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
              Estimated timeline:{' '}
              <strong className="text-on-surface">~{estimate.totalWeeks} weeks</strong> ·{' '}
              {estimate.scaleLabel}
            </p>
          </div>

          {/* 3 Key ROI Metrics */}
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-surface p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
                Yr-1 Savings
              </p>
              <p className="mt-1 text-base font-extrabold text-primary sm:text-lg">
                {formatMoney(estimate.annualSavings, currency, true)}
              </p>
            </div>
            <div className="rounded-2xl bg-surface p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
                Payback
              </p>
              <p className="mt-1 text-base font-extrabold text-secondary sm:text-lg">
                {estimate.paybackMonths ? `${estimate.paybackMonths} mo` : '—'}
              </p>
            </div>
            <div className="rounded-2xl bg-surface p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
                12m ROI
              </p>
              <p
                className={`mt-1 text-base font-extrabold sm:text-lg ${
                  estimate.roiPercent12m >= 0 ? 'text-primary' : 'text-tertiary'
                }`}
              >
                {estimate.roiPercent12m >= 0 ? '+' : ''}
                {estimate.roiPercent12m}%
              </p>
            </div>
          </div>

          {/* Break-even Chart */}
          <div className="mt-5">
            <RoiChart
              projection={estimate.projection}
              currency={currency}
              paybackMonths={estimate.paybackMonths}
            />
          </div>

          {/* Team & Stack */}
          <div className="mt-5 space-y-3 rounded-2xl bg-surface p-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Recommended Pod
              </p>
              <p className="mt-0.5 text-sm font-semibold text-on-surface">
                {estimate.teamSummary}
              </p>
              <p className="mt-0.5 text-xs text-on-surface-variant">
                {estimate.deliverableNote}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Proposed Stack
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {estimate.recommendedStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-outline-variant/50 bg-surface-container-lowest px-2.5 py-1 text-xs font-semibold text-on-surface"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={onJumpToBooking}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-on-primary shadow-sm transition-colors hover:bg-primary-container"
            >
              Lock This Estimate &amp; Book Call
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-xs font-bold text-on-surface transition-colors hover:bg-surface-container"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Brief
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadBrief}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-xs font-bold text-on-surface transition-colors hover:bg-surface-container"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download .md
              </button>
            </div>
          </div>
        </div>
      </aside>
    </section>
  );
}
