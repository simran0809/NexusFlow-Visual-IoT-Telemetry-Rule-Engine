import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Globe2,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Timer,
} from 'lucide-react';
import { Currency, SERVICE_DOMAINS, TIME_SLOTS_IST } from '../data/cynbitData';
import { EstimateResult, formatMoney } from '../utils/estimator';
import { SavedInquiry } from './BookingForm';

interface ContactPageProps {
  estimate: EstimateResult;
  currency: Currency;
  selectedIds: string[];
  scaleId: string;
  onInquirySaved: (inquiry: SavedInquiry) => void;
  onOpenStudio: () => void;
  onOpenAudit: () => void;
}

interface ContactErrors {
  fullName?: string;
  email?: string;
  message?: string;
}

const FAQS = [
  {
    q: 'How can I start a project with Cynbit?',
    a: "You can start by submitting The Blueprint form above or reaching out via email or phone. We'll schedule an initial discovery call to understand your requirements and architectural needs.",
  },
  {
    q: 'Do you offer custom AI automation solutions?',
    a: 'Yes, we specialize in building custom AI agents, LLM integrations, and automated business workflows tailored to your specific operations.',
  },
  {
    q: 'Where is Cynbit Technologies located?',
    a: 'Our core engineering hub is located in Pratap Nagar, Jaipur, Rajasthan, but we serve visionaries and enterprises globally.',
  },
  {
    q: 'Can I join the BitElevate program?',
    a: 'Absolutely! BitElevate is our flagship 60-day remote training initiative. Visit the BitElevate page or contact us directly for enrollment information.',
  },
];

export function ContactPage({
  estimate,
  currency,
  selectedIds,
  scaleId,
  onInquirySaved,
  onOpenStudio,
  onOpenAudit,
}: ContactPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState('');
  const [serviceDomain, setServiceDomain] = useState(SERVICE_DOMAINS[0].title);
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS_IST[1]);
  const [attachEstimate, setAttachEstimate] = useState(true);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<SavedInquiry | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const validate = (): ContactErrors => {
    const next: ContactErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please share a brief overview (at least 10 characters).';
    }
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const estimateRange = attachEstimate
      ? `${formatMoney(estimate.lowCost, currency, true)} – ${formatMoney(estimate.highCost, currency, true)}`
      : 'Not attached';

    const payload = {
      fullName: fullName.trim(),
      email: email.trim(),
      company: company.trim(),
      industry: industry.trim(),
      serviceDomain,
      preferredSlot,
      message: message.trim(),
      scaleTier: scaleId,
      selectedCapabilities:
        selectedIds.length > 0 ? selectedIds : [serviceDomain],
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

  const scrollToForm = () => {
    document
      .getElementById('blueprint-form')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-16">
      {/* Hero Section (matching live cynbit.in/contact) */}
      <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-fixed/35 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-on-primary-fixed">
            <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Inquiry Hub
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-on-surface sm:text-5xl sm:leading-[1.1]">
            Start Your Next <span className="text-primary">Project</span> With Us
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-on-surface-variant sm:text-lg">
            Whether you&apos;re building a product, automating operations, or scaling digitally,
            our architects are ready to design the solution that scales with your ambition. The
            Cynbit team is ready to help.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={scrollToForm}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold text-on-primary shadow-sm transition-colors hover:bg-primary-container"
            >
              Write us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <a
              href="tel:+918947962667"
              className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-6 py-3.5 text-sm font-bold text-on-surface transition-colors hover:bg-surface-container"
            >
              <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
              Secure Voice Line
            </a>
          </div>
        </div>

        {/* Status Card */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-primary/20 bg-surface-container-lowest p-6 shadow-lg shadow-primary/5 sm:p-8">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-fixed/40 px-3 py-1 text-xs font-extrabold text-on-primary-fixed">
                <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                Status: 100% Trust
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                Online
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-surface p-4">
                <Timer className="h-5 w-5 text-primary" aria-hidden="true" />
                <p className="mt-3 text-2xl font-extrabold text-on-surface">24 H</p>
                <p className="text-xs font-semibold text-on-surface-variant">Response Sync</p>
              </div>
              <div className="rounded-2xl bg-surface p-4">
                <Globe2 className="h-5 w-5 text-secondary" aria-hidden="true" />
                <p className="mt-3 text-2xl font-extrabold text-on-surface">Global</p>
                <p className="text-xs font-semibold text-on-surface-variant">Delivery Hub</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-outline-variant/40 bg-surface-container-low px-4 py-3 text-xs leading-relaxed text-on-surface-variant">
              <strong className="text-on-surface">Live Audit Fixes Applied:</strong> Linked{' '}
              <code className="rounded bg-surface-container-lowest px-1">htmlFor</code>/<code className="rounded bg-surface-container-lowest px-1">id</code> labels, 14px contrast text, visible 3:1 borders,{' '}
              <code className="rounded bg-surface-container-lowest px-1">autocomplete</code>, inline validation, service selector &amp; IST slot picker.
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: The Blueprint Form + Direct Channels */}
      <section
        id="blueprint-form"
        aria-labelledby="blueprint-heading"
        className="grid gap-8 lg:grid-cols-12 lg:items-start"
      >
        {/* Left: Upgraded Blueprint Form */}
        <div className="rounded-3xl border border-outline-variant/50 bg-surface-container-lowest p-6 shadow-xs sm:p-9 lg:col-span-7">
          <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
            Project Intelligence
          </p>
          <h2
            id="blueprint-heading"
            className="mt-1.5 text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl"
          >
            The Blueprint<span className="text-primary">.</span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
            Tell us what you&apos;re building. Our team will analyze your requirements and
            prepare a tailored strategic overview before we connect.
          </p>

          {confirmed ? (
            <div
              role="status"
              className="mt-7 rounded-3xl border border-primary/30 bg-primary-fixed/25 p-6 sm:p-7"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-on-primary">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-on-primary-fixed">
                Inquiry received — Reference {confirmed.referenceId}
              </h3>
              <p className="mt-2 text-sm text-on-surface-variant">
                Thank you, <strong className="text-on-surface">{confirmed.fullName}</strong>.
                We&apos;ll respond to <strong className="text-on-surface">{confirmed.email}</strong>{' '}
                within 24 hours ({confirmed.mode === 'api' ? 'verified by /api/inquiries' : 'saved locally in demo mode'}).
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-on-surface-variant">
                <span className="rounded-full bg-surface-container-lowest px-3 py-1.5">
                  Slot: {confirmed.preferredSlot}
                </span>
                <span className="rounded-full bg-surface-container-lowest px-3 py-1.5 text-primary">
                  Estimate: {confirmed.estimateRange}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setConfirmed(null);
                  setMessage('');
                }}
                className="mt-6 rounded-full bg-primary px-6 py-2.5 text-xs font-bold text-on-primary hover:bg-primary-container"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-full-name"
                    className="mb-1.5 block text-sm font-semibold text-on-surface"
                  >
                    Full Name <span className="text-error">*</span>
                  </label>
                  <input
                    id="contact-full-name"
                    name="fullName"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="e.g. Alex Rivera"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                    }}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'contact-full-name-err' : undefined}
                    className={`w-full rounded-2xl border bg-surface px-4 py-3.5 text-sm font-medium text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none ${
                      errors.fullName
                        ? 'border-error focus:border-error'
                        : 'border-outline/60 focus:border-primary'
                    }`}
                  />
                  {errors.fullName && (
                    <p
                      id="contact-full-name-err"
                      role="alert"
                      className="mt-1.5 text-xs font-semibold text-error"
                    >
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-sm font-semibold text-on-surface"
                  >
                    Email Address <span className="text-error">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="alex@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-err' : undefined}
                    className={`w-full rounded-2xl border bg-surface px-4 py-3.5 text-sm font-medium text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none ${
                      errors.email
                        ? 'border-error focus:border-error'
                        : 'border-outline/60 focus:border-primary'
                    }`}
                  />
                  {errors.email && (
                    <p
                      id="contact-email-err"
                      role="alert"
                      className="mt-1.5 text-xs font-semibold text-error"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-company"
                    className="mb-1.5 block text-sm font-semibold text-on-surface"
                  >
                    Company{' '}
                    <span className="text-xs font-normal text-on-surface-variant">(Optional)</span>
                  </label>
                  <input
                    id="contact-company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    placeholder="Your Organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full rounded-2xl border border-outline/60 bg-surface px-4 py-3.5 text-sm font-medium text-on-surface placeholder:text-outline focus:border-primary focus:bg-surface-container-lowest focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-industry"
                    className="mb-1.5 block text-sm font-semibold text-on-surface"
                  >
                    Industry{' '}
                    <span className="text-xs font-normal text-on-surface-variant">(Optional)</span>
                  </label>
                  <input
                    id="contact-industry"
                    name="industry"
                    type="text"
                    placeholder="e.g. Fintech, Healthcare"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full rounded-2xl border border-outline/60 bg-surface px-4 py-3.5 text-sm font-medium text-on-surface placeholder:text-outline focus:border-primary focus:bg-surface-container-lowest focus:outline-none"
                  />
                </div>
              </div>

              {/* Added UX Improvements over live /contact */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-domain"
                    className="mb-1.5 block text-sm font-semibold text-on-surface"
                  >
                    Primary Focus
                  </label>
                  <select
                    id="contact-domain"
                    name="serviceDomain"
                    value={serviceDomain}
                    onChange={(e) => setServiceDomain(e.target.value)}
                    className="w-full rounded-2xl border border-outline/60 bg-surface px-4 py-3.5 text-sm font-medium text-on-surface focus:border-primary focus:bg-surface-container-lowest focus:outline-none"
                  >
                    {SERVICE_DOMAINS.map((d) => (
                      <option key={d.id} value={d.title}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-slot"
                    className="mb-1.5 block text-sm font-semibold text-on-surface"
                  >
                    Preferred Call Slot (IST)
                  </label>
                  <select
                    id="contact-slot"
                    name="preferredSlot"
                    value={preferredSlot}
                    onChange={(e) => setPreferredSlot(e.target.value)}
                    className="w-full rounded-2xl border border-outline/60 bg-surface px-4 py-3.5 text-sm font-medium text-on-surface focus:border-primary focus:bg-surface-container-lowest focus:outline-none"
                  >
                    {TIME_SLOTS_IST.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-primary-fixed/20 px-4 py-3">
                <span className="flex items-center gap-2.5 text-xs font-semibold text-on-surface sm:text-sm">
                  <input
                    type="checkbox"
                    checked={attachEstimate}
                    onChange={(e) => setAttachEstimate(e.target.checked)}
                    className="h-4 w-4 rounded accent-primary"
                  />
                  Attach current Discovery Studio estimate
                </span>
                <span className="shrink-0 text-xs font-extrabold text-primary">
                  {formatMoney(estimate.lowCost, currency, true)} –{' '}
                  {formatMoney(estimate.highCost, currency, true)}
                </span>
              </label>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-semibold text-on-surface"
                >
                  Your Message <span className="text-error">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  placeholder="How can we help you architect your next chapter?"
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
                  }}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-err' : undefined}
                  className={`w-full resize-none rounded-2xl border bg-surface px-4 py-3.5 text-sm font-medium text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none ${
                    errors.message
                      ? 'border-error focus:border-error'
                      : 'border-outline/60 focus:border-primary'
                  }`}
                />
                {errors.message && (
                  <p
                    id="contact-message-err"
                    role="alert"
                    className="mt-1.5 text-xs font-semibold text-error"
                  >
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-bold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:opacity-60 sm:w-auto"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Sending Inquiry...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send Inquiry
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Right: Direct Channels & Specialized Portals */}
        <aside aria-label="Direct contact channels" className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-6 space-y-6">
            <div className="flex items-start gap-4">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-fixed/40 text-primary"
                aria-hidden="true"
              >
                <Mail className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-on-surface-variant">
                  Mail us at
                </p>
                <a
                  href="mailto:opportunities@cynbit.in"
                  className="mt-1 block text-sm font-bold text-on-surface hover:text-primary"
                >
                  opportunities@cynbit.in
                </a>
                <a
                  href="mailto:support@cynbit.in"
                  className="mt-0.5 block text-sm font-semibold text-on-surface-variant hover:text-primary"
                >
                  support@cynbit.in
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4 border-t border-outline-variant/30 pt-5">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary-fixed text-secondary"
                aria-hidden="true"
              >
                <Phone className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-on-surface-variant">
                  Contact us at
                </p>
                <a
                  href="tel:+918947962667"
                  className="mt-1 block text-sm font-bold text-on-surface hover:text-primary"
                >
                  +91 89479 62667
                </a>
                <a
                  href="tel:+917891209777"
                  className="mt-0.5 block text-sm font-semibold text-on-surface-variant hover:text-primary"
                >
                  +91 78912 09777
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4 border-t border-outline-variant/30 pt-5">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-tertiary-fixed text-tertiary"
                aria-hidden="true"
              >
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-on-surface-variant">
                  Address
                </p>
                <p className="mt-1 text-sm font-bold text-on-surface">
                  32/115 Pratap Nagar,
                </p>
                <p className="text-sm font-medium text-on-surface-variant">
                  Jaipur, RJ 302033, India
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-6">
            <h3 className="text-base font-extrabold text-on-surface">
              Specialized Portals
            </h3>
            <p className="mt-1 text-xs text-on-surface-variant">
              Seeking educational paths or joining our engineering lab?
            </p>

            <div className="mt-4 space-y-2.5">
              <a
                href="https://cynbit.in/bitelevate"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-outline-variant/40 bg-surface p-4 transition-colors hover:border-primary"
              >
                <span className="flex items-center gap-3">
                  <GraduationCap className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span className="text-sm font-bold text-on-surface">
                    BitElevate Program
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-primary" aria-hidden="true" />
              </a>

              <a
                href="https://cynbit.in/careers"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-outline-variant/40 bg-surface p-4 transition-colors hover:border-primary"
              >
                <span className="flex items-center gap-3">
                  <Briefcase className="h-5 w-5 text-secondary" aria-hidden="true" />
                  <span className="text-sm font-bold text-on-surface">
                    Join the Team
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-secondary" aria-hidden="true" />
              </a>
            </div>
          </div>
        </aside>
      </section>

      {/* Common Inquiries FAQ Accordion */}
      <section aria-labelledby="faq-heading" className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
            Technical FAQ
          </p>
          <h2
            id="faq-heading"
            className="mt-1.5 text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl"
          >
            Common Inquiries<span className="text-primary">.</span>
          </h2>
        </div>

        <div className="mt-7 space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-container-lowest"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-bold text-on-surface transition-colors hover:bg-surface sm:text-base"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-primary transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={`faq-panel-${idx}`}
                    className="border-t border-outline-variant/25 bg-surface px-6 py-4 text-sm leading-relaxed text-on-surface-variant"
                  >
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="rounded-3xl bg-primary px-6 py-12 text-center text-on-primary sm:px-12">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Ready to construct?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-on-primary-container sm:text-base">
          Join the visionaries who trust Cynbit to architect their technical futures. Our
          engineering lab is ready for your challenge.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-primary shadow-sm transition-opacity hover:opacity-95"
          >
            Open Estimator Studio
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenAudit}
            className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-transparent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
          >
            View Live Website Audit
          </button>
        </div>
      </section>
    </div>
  );
}
