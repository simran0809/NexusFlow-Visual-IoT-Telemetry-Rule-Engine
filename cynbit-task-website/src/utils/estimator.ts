import {
  Currency,
  LIFECYCLE_PHASES,
  SCALE_TIERS,
  SERVICE_DOMAINS,
  ScaleId,
} from '../data/cynbitData';

export const USD_PER_INR = 1 / 84;

export interface EstimateInput {
  selectedCapabilityIds: string[];
  scaleId: ScaleId;
  manualHoursPerWeek: number;
  hourlyCostUsd: number;
  currency: Currency;
  urgencyFastTrack: boolean;
}

export interface MonthlyProjectionPoint {
  month: number;
  investment: number;
  cumulativeSavings: number;
  net: number;
}

export interface EstimateResult {
  lowCost: number;
  highCost: number;
  midCost: number;
  totalWeeks: number;
  weeklyHoursSaved: number;
  annualHoursSaved: number;
  annualSavings: number;
  paybackMonths: number | null;
  roiPercent12m: number;
  recommendedStack: string[];
  selectedLabels: string[];
  scaleLabel: string;
  teamSummary: string;
  deliverableNote: string;
  phases: Array<{ step: string; title: string; weeks: number }>;
  projection: MonthlyProjectionPoint[];
}

export function formatMoney(amount: number, currency: Currency, compact = false): string {
  if (currency === 'INR') {
    if (compact) {
      if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)}Cr`;
      if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
      if (amount >= 1000) return `₹${Math.round(amount / 1000)}K`;
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Math.round(amount));
  }

  if (compact) {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(2)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function calculateEstimate(input: EstimateInput): EstimateResult {
  const allCaps = SERVICE_DOMAINS.flatMap((d) => d.capabilities);
  const selected = allCaps.filter((c) => input.selectedCapabilityIds.includes(c.id));
  const scale = SCALE_TIERS.find((t) => t.id === input.scaleId) ?? SCALE_TIERS[0];

  // Fallback baseline if user temporarily deselects all capabilities
  const baseInrRaw =
    selected.length > 0 ? selected.reduce((sum, c) => sum + c.baseInr, 0) : 120000;
  const bundleDiscount = selected.length >= 4 ? 0.86 : selected.length >= 2 ? 0.92 : 1.0;
  const urgencyMultiplier = input.urgencyFastTrack ? 1.18 : 1.0;

  const adjustedInr = baseInrRaw * scale.multiplier * bundleDiscount * urgencyMultiplier;
  const midCost =
    input.currency === 'INR' ? adjustedInr : adjustedInr * USD_PER_INR;

  const lowCost = midCost * 0.88;
  const highCost = midCost * 1.16;

  // Weeks compress when capabilities run in parallel
  const rawWeeks =
    selected.length > 0 ? selected.reduce((sum, c) => sum + c.weeks, 0) : 3;
  const parallelFactor = selected.length > 2 ? 0.68 : selected.length === 2 ? 0.82 : 1.0;
  const fastTrackFactor = input.urgencyFastTrack ? 0.78 : 1.0;
  const totalWeeks = Math.max(
    3,
    Math.round(rawWeeks * parallelFactor * scale.timelineFactor * fastTrackFactor),
  );

  // Automation/ops savings model (capped realistically at 80% of manual hours)
  const capSavedHours =
    selected.length > 0
      ? selected.reduce((sum, c) => sum + c.hoursSavedPerWeek, 0)
      : 8;
  const weeklyHoursSaved = Math.min(
    Math.round(input.manualHoursPerWeek * 0.8),
    Math.max(4, Math.round(capSavedHours * (input.scaleId === 'enterprise' ? 1.15 : 1))),
  );

  const annualHoursSaved = weeklyHoursSaved * 50; // 50 productive weeks/year
  const hourlyCostInSelectedCurrency =
    input.currency === 'INR'
      ? input.hourlyCostUsd / USD_PER_INR
      : input.hourlyCostUsd;
  const annualSavings = annualHoursSaved * hourlyCostInSelectedCurrency;
  const monthlySavings = annualSavings / 12;

  const paybackMonths =
    monthlySavings > 0 ? Math.min(36, Number((midCost / monthlySavings).toFixed(1))) : null;
  const roiPercent12m =
    midCost > 0 ? Math.round(((annualSavings - midCost) / midCost) * 100) : 0;

  const stackSet = new Set<string>();
  selected.forEach((c) => c.stack.forEach((s) => stackSet.add(s)));
  if (stackSet.size === 0) {
    ['Next.js', 'TypeScript', 'FastAPI', 'PostgreSQL'].forEach((s) => stackSet.add(s));
  }

  const phases = LIFECYCLE_PHASES.map((phase) => ({
    step: phase.step,
    title: phase.title,
    weeks: Math.max(0.5, Number((totalWeeks * phase.share).toFixed(1))),
  }));

  const projection: MonthlyProjectionPoint[] = Array.from({ length: 13 }, (_, month) => {
    // Savings ramp smoothly after month 1 deployment window
    const ramp = month === 0 ? 0 : month === 1 ? 0.35 : month === 2 ? 0.75 : 1;
    const prev = month === 0 ? 0 : Math.max(0, month - 2) * monthlySavings + (month >= 1 ? 0.35 * monthlySavings : 0) + (month >= 2 ? 0.75 * monthlySavings : 0);
    const cumulativeSavings = month === 0 ? 0 : Math.round(month <= 2 ? prev : (1.1 + (month - 2)) * monthlySavings * ramp);
    return {
      month,
      investment: Math.round(midCost),
      cumulativeSavings,
      net: cumulativeSavings - Math.round(midCost),
    };
  });

  return {
    lowCost,
    highCost,
    midCost,
    totalWeeks,
    weeklyHoursSaved,
    annualHoursSaved,
    annualSavings,
    paybackMonths,
    roiPercent12m,
    recommendedStack: Array.from(stackSet).slice(0, 8),
    selectedLabels: selected.map((s) => s.label),
    scaleLabel: scale.label,
    teamSummary: scale.teamSummary,
    deliverableNote: scale.deliverableNote,
    phases,
    projection,
  };
}

export function buildMarkdownBrief(
  estimate: EstimateResult,
  currency: Currency,
  contact?: { fullName?: string; email?: string; company?: string; slot?: string; notes?: string },
): string {
  const lines = [
    '# Cynbit Technologies — Project Discovery Brief',
    `Generated: ${new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' })}`,
    '',
    '## Scope Summary',
    `- **Scale Tier**: ${estimate.scaleLabel}`,
    `- **Selected Capabilities**: ${estimate.selectedLabels.join(', ') || 'General Discovery'}`,
    `- **Estimated Investment**: ${formatMoney(estimate.lowCost, currency)} – ${formatMoney(estimate.highCost, currency)}`,
    `- **Estimated Timeline**: ~${estimate.totalWeeks} weeks`,
    `- **Recommended Team**: ${estimate.teamSummary}`,
    '',
    '## Projected Automation ROI (12-Month)',
    `- **Weekly Hours Reclaimed**: ${estimate.weeklyHoursSaved} hrs/wk (${estimate.annualHoursSaved.toLocaleString()} hrs/yr)`,
    `- **Estimated Annual Savings**: ${formatMoney(estimate.annualSavings, currency)}`,
    `- **Estimated Payback Period**: ${estimate.paybackMonths ? `${estimate.paybackMonths} months` : 'N/A'}`,
    `- **Projected 12-Month ROI**: ${estimate.roiPercent12m >= 0 ? '+' : ''}${estimate.roiPercent12m}%`,
    '',
    '## Recommended Tech Stack',
    estimate.recommendedStack.map((s) => `- ${s}`).join('\n'),
    '',
    '## Cynbit 6-Phase Delivery Roadmap',
    ...estimate.phases.map((p) => `- **${p.step}. ${p.title}** — ~${p.weeks} weeks`),
  ];

  if (contact?.fullName || contact?.email) {
    lines.push(
      '',
      '## Contact & Discovery Slot',
      `- **Name**: ${contact.fullName || '-'}`,
      `- **Email**: ${contact.email || '-'}`,
      `- **Company**: ${contact.company || '-'}`,
      `- **Preferred Slot**: ${contact.slot || '-'}`,
      `- **Notes**: ${contact.notes || '-'}`,
    );
  }

  return lines.join('\n');
}
