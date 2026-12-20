import { FormEvent, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Download,
  Loader2,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { Currency, TIME_SLOTS_IST } from '../data/cynbitData';
import { EstimateResult, buildMarkdownBrief, formatMoney } from '../utils/estimator';

export interface SavedInquiry {
  referenceId: string;
  fullName: string;
  email: string;
  company: string;
  preferredSlot: string;
  estimateRange: string;
  submittedAt: string;
  mode: 'api' | 'local-demo';
}

interface BookingFormProps {
  estimate: EstimateResult;
  currency: Currency;
  selectedIds: string[];
  scaleId: string;
  onInquirySaved: (inquiry: SavedInquiry) => void;
  savedInquiries: SavedInquiry[];
}

interface FormErrors {
  fullName?: string;
  email?: string;
  notes?: string;
}

export function BookingForm({
  estimate,
  currency,
  selectedIds,
  scaleId,
  onInquirySaved,
  savedInquiries,
}: BookingFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS_IST[1]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<SavedInquiry | null>(null);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid work email address.';
    }
    if (notes.trim().length > 0 && notes.trim().length < 10) {
      next.notes = 'If adding context, please share at least 10 characters.';
    }
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const estimateRange = `${formatMoney(estimate.lowCost, currency, true)} – ${formatMoney(estimate.highCost, currency, true)}`;
    const payload = {
      fullName: fullName.trim(),
      email: email.trim(),
      company: company.trim(),
      preferredSlot,
      notes: notes.trim(),
      scaleTier: scaleId,
      selectedCapabilities: selectedIds.length > 0 ? selectedIds : ['general-discovery'],
      estimateRange,
    };

    let referenceId = `CYN-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    let mode: 'api' | 'local-demo' = 'local-demo';

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.referenceId) referenceId = data.referenceId;
        mode = 'api';
      }
    } catch {
      // Static preview or Vite dev server fallback (persisted locally)
      mode = 'local-demo';
    }

    const record: SavedInquiry = {
      referenceId,
      fullName: payload.fullName,
      email: payload.email,
      company: payload.company || 'Independent',
      preferredSlot,
      estimateRange,
      submittedAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      mode,
    };

    onInquirySaved(record);
    setConfirmed(record);
    setSubmitting(false);
  };

  const handleDownloadConfirmed = () => {
    if (!confirmed) return;
    const md = buildMarkdownBrief(estimate, currency, {
      fullName: confirmed.fullName,
      email: confirmed.email,
      company: confirmed.company,
      slot: confirmed.preferredSlot,
      notes,
    });
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${confirmed.referenceId}-cynbit-brief.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="booking-section"
      aria-labelledby="booking-heading"
      className="mt-14 rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-xs sm:p-10"
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-fixed px-3 py-1 text-xs font-extrabold text-on-secondary-fixed">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            WCAG-Accessible Rebuild of /contact
          </span>
          <h2
            id="booking-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl"
          >
            Book your architectural discovery call
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
            Your selected capabilities, estimated investment range, and ROI assumptions are
            automatically attached to this brief — so Cynbit engineers arrive prepared on minute
            one.
          </p>

          <ul className="mt-6 space-y-2.5 text-sm text-on-surface-variant">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <strong className="text-on-surface">Fixed A11y:</strong> Every input uses linked{' '}
                <code className="rounded bg-surface-container px-1 text-xs">htmlFor</code>/<code className="rounded bg-surface-container px-1 text-xs">id</code>, 14px contrast labels &amp;{' '}
                <code className="rounded bg-surface-container px-1 text-xs">autocomplete</code>.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <strong className="text-on-surface">Inline Validation:</strong> Accessible{' '}
                <code className="rounded bg-surface-container px-1 text-xs">aria-invalid</code> &amp;{' '}
                <code className="rounded bg-surface-container px-1 text-xs">role=&quot;alert&quot;</code> messages.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <strong className="text-on-surface">Full-Stack Endpoint:</strong> Submits to{' '}
                <code className="rounded bg-surface-container px-1 text-xs">POST /api/inquiries</code> with graceful local persistence fallback.
              </span>
            </li>
          </ul>

          {savedInquiries.length > 0 && (
            <div className="mt-7 rounded-2xl border border-outline-variant/40 bg-surface p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-on-surface-variant">
                Recent Briefs ({savedInquiries.length})
              </p>
              <div className="mt-2.5 space-y-2">
                {savedInquiries.slice(0, 3).map((item) => (
                  <div
                    key={item.referenceId}
                    className="flex items-center justify-between gap-2 rounded-xl bg-surface-container-lowest px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-on-surface">{item.referenceId}</p>
                      <p className="text-on-surface-variant">
                        {item.fullName} · {item.preferredSlot}
                      </p>
                    </div>
                    <span className="font-semibold text-primary">{item.estimateRange}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          {confirmed ? (
            <div
              role="status"
              className="rounded-3xl border border-primary/30 bg-primary-fixed/25 p-6 sm:p-8"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-on-primary">
                <CalendarCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-2xl font-extrabold text-on-primary-fixed">
                Discovery brief locked!
              </h3>
              <p className="mt-2 text-sm text-on-surface-variant">
                Reference <strong className="text-on-surface">{confirmed.referenceId}</strong>{' '}
                scheduled for <strong className="text-on-surface">{confirmed.preferredSlot}</strong>{' '}
                ({confirmed.mode === 'api' ? 'verified by /api/inquiries' : 'saved in local demo mode'}).
              </p>

              <div className="mt-5 grid gap-3 rounded-2xl bg-surface-container-lowest p-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Contact
                  </p>
                  <p className="font-semibold text-on-surface">{confirmed.fullName}</p>
                  <p className="text-on-surface-variant">{confirmed.email}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Attached Estimate
                  </p>
                  <p className="font-semibold text-primary">{confirmed.estimateRange}</p>
                  <p className="text-on-surface-variant">~{estimate.totalWeeks} weeks</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleDownloadConfirmed}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-on-primary hover:bg-primary-container"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Full Brief (.md)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmed(null);
                    setNotes('');
                  }}
                  className="rounded-full border border-outline-variant bg-surface-container-lowest px-5 py-2.5 text-sm font-bold text-on-surface hover:bg-surface-container"
                >
                  Create Another Brief
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-full-name"
                    className="mb-1.5 block text-sm font-semibold text-on-surface"
                  >
                    Full Name <span className="text-error">*</span>
                  </label>
                  <input
                    id="booking-full-name"
                    name="fullName"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="e.g. Aarav Sharma"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                    }}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'booking-full-name-err' : undefined}
                    className={`w-full rounded-2xl border bg-surface px-4 py-3 text-sm font-medium text-on-surface placeholder:text-outline focus:outline-none ${
                      errors.fullName
                        ? 'border-error focus:border-error'
                        : 'border-outline-variant focus:border-primary'
                    }`}
                  />
                  {errors.fullName && (
                    <p
                      id="booking-full-name-err"
                      role="alert"
                      className="mt-1.5 text-xs font-semibold text-error"
                    >
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-email"
                    className="mb-1.5 block text-sm font-semibold text-on-surface"
                  >
                    Work Email <span className="text-error">*</span>
                  </label>
                  <input
                    id="booking-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="aarav@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'booking-email-err' : undefined}
                    className={`w-full rounded-2xl border bg-surface px-4 py-3 text-sm font-medium text-on-surface placeholder:text-outline focus:outline-none ${
                      errors.email
                        ? 'border-error focus:border-error'
                        : 'border-outline-variant focus:border-primary'
                    }`}
                  />
                  {errors.email && (
                    <p
                      id="booking-email-err"
                      role="alert"
                      className="mt-1.5 text-xs font-semibold text-error"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-company"
                  className="mb-1.5 block text-sm font-semibold text-on-surface"
                >
                  Company / Organization <span className="text-xs font-normal text-on-surface-variant">(Optional)</span>
                </label>
                <input
                  id="booking-company"
                  name="company"
                  type="text"
                  autoComplete="organization"
                  placeholder="Your company name"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full rounded-2xl border border-outline-variant bg-surface px-4 py-3 text-sm font-medium text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                />
              </div>

              {/* Preferred Time Slot Picker */}
              <fieldset>
                <legend className="mb-2 block text-sm font-semibold text-on-surface">
                  Preferred Discovery Slot (IST)
                </legend>
                <div className="flex flex-wrap gap-2">
                  {TIME_SLOTS_IST.map((slot) => {
                    const active = preferredSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setPreferredSlot(slot)}
                        className={`rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
                          active
                            ? 'border-primary bg-primary text-on-primary'
                            : 'border-outline-variant bg-surface text-on-surface hover:border-primary/60'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="mb-1.5 block text-sm font-semibold text-on-surface"
                >
                  Goals or Existing Stack Context <span className="text-xs font-normal text-on-surface-variant">(Optional)</span>
                </label>
                <textarea
                  id="booking-notes"
                  name="notes"
                  rows={3}
                  placeholder="Share any key systems, bottlenecks, or launch dates..."
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    if (errors.notes) setErrors((p) => ({ ...p, notes: undefined }));
                  }}
                  aria-invalid={Boolean(errors.notes)}
                  aria-describedby={errors.notes ? 'booking-notes-err' : undefined}
                  className={`w-full resize-none rounded-2xl border bg-surface px-4 py-3 text-sm font-medium text-on-surface placeholder:text-outline focus:outline-none ${
                    errors.notes
                      ? 'border-error focus:border-error'
                      : 'border-outline-variant focus:border-primary'
                  }`}
                />
                {errors.notes && (
                  <p
                    id="booking-notes-err"
                    role="alert"
                    className="mt-1.5 text-xs font-semibold text-error"
                  >
                    {errors.notes}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Submitting Brief...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send Discovery Brief &amp; Reserve Slot
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
