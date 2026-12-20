import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  DraftingCompass,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';

interface JoinUsModalProps {
  open: boolean;
  onClose: () => void;
  onSubscribed?: (email: string) => void;
}

const AVATAR_INITIALS = [
  { label: 'AK', bg: '#002022', text: '#96f1fa' },
  { label: 'RS', bg: '#12629d', text: '#d0e4ff' },
  { label: 'PM', bg: '#774e00', text: '#ffddb3' },
  { label: 'NJ', bg: '#004c52', text: '#d0fbff' },
];

export function JoinUsModal({ open, onClose, onSubscribed }: JoinUsModalProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the email field smoothly after opening
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid business email address.');
      inputRef.current?.focus();
      return;
    }

    setError('');
    setSubmittedEmail(trimmed);
    onSubscribed?.(trimmed);
    try {
      localStorage.setItem('cynbit_digest_email', trimmed);
    } catch {
      // Ignore storage errors
    }
    setEmail('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="architect-digest-title"
      aria-describedby="architect-digest-desc"
    >
      {/* Frosted Backdrop */}
      <div
        className="absolute inset-0 bg-[#002022]/35 backdrop-blur-md transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div className="relative z-10 grid w-full max-w-[880px] overflow-hidden rounded-[2rem] bg-surface-container-lowest shadow-2xl shadow-[#002022]/25 md:grid-cols-12">
        {/* Left Brand Panel */}
        <div
          className="relative flex flex-col justify-between overflow-hidden px-8 py-9 text-white sm:px-10 sm:py-11 md:col-span-5"
          style={{
            background:
              'linear-gradient(155deg, #008c96 0%, #006e76 52%, #005b62 100%)',
          }}
        >
          {/* Subtle architectural cube grid pattern */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.11]"
            viewBox="0 0 360 480"
            preserveAspectRatio="xMidYMid slice"
          >
            <g fill="none" stroke="#d0fbff" strokeWidth="1.2">
              <polygon points="180,20 320,100 320,260 180,340 40,260 40,100" />
              <polyline points="40,100 180,180 320,100" />
              <line x1="180" y1="180" x2="180" y2="340" />
              <polygon points="180,180 320,260 320,420 180,500 40,420 40,260" />
            </g>
          </svg>

          <div className="relative z-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 backdrop-blur-xs">
              <DraftingCompass className="h-6 w-6 text-white" aria-hidden="true" />
            </div>

            <h2
              id="architect-digest-title"
              className="mt-8 text-3xl font-extrabold uppercase leading-[1.08] tracking-tight sm:text-[2.15rem]"
            >
              The
              <br />
              Architect&apos;s
              <br />
              Digest.
            </h2>

            <div className="mt-4 h-1 w-11 rounded-full bg-white/90" aria-hidden="true" />

            <p className="mt-5 max-w-[230px] text-sm font-medium leading-relaxed text-[#e6fcff]">
              Weekly insights on neural infrastructure and digital growth.
            </p>
          </div>

          <div className="relative z-10 mt-10">
            <div className="flex items-center">
              {AVATAR_INITIALS.map((av, idx) => (
                <span
                  key={av.label}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-[11px] font-extrabold shadow-xs ${
                    idx === 0 ? '' : '-ml-2.5'
                  }`}
                  style={{ backgroundColor: av.bg, color: av.text }}
                  aria-hidden="true"
                >
                  {av.label}
                </span>
              ))}
              <span className="-ml-2.5 flex h-9 items-center justify-center rounded-full border-2 border-white bg-[#004f55] px-2.5 text-[11px] font-extrabold text-white shadow-xs">
                25k+
              </span>
            </div>
            <p className="mt-3 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#d0fbff]">
              Join the Inner Circle
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="relative flex flex-col justify-between bg-surface-container-lowest px-8 py-9 sm:px-12 sm:py-11 md:col-span-7">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close newsletter modal"
            className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="my-auto py-4">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">
              Newsletter
            </p>
            <h3 className="mt-2.5 text-2xl font-extrabold tracking-tight text-on-surface sm:text-[2rem] sm:leading-tight">
              Zero Noise. High Strategy.
            </h3>
            <p
              id="architect-digest-desc"
              className="mt-3 max-w-md text-sm leading-relaxed text-on-surface-variant sm:text-[15px]"
            >
              We only send one editorial briefing per week. No spam, just pure technical and
              creative mastery.
            </p>

            {submittedEmail ? (
              <div
                role="status"
                className="mt-8 rounded-2xl border border-primary/25 bg-primary-fixed/30 p-5"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-bold text-on-primary-fixed">
                      You&apos;re in the Inner Circle!
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                      Subscribed <strong className="text-on-surface">{submittedEmail}</strong> to
                      The Architect&apos;s Digest (saved in local demo mode).
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedEmail(null);
                        onClose();
                      }}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-bold text-on-primary hover:bg-primary-container"
                    >
                      Continue Exploring
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
                <div>
                  <label
                    htmlFor="modal-business-email"
                    className="mb-2 block text-xs font-extrabold uppercase tracking-[0.12em] text-on-surface-variant"
                  >
                    Business Email
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-outline"
                      aria-hidden="true"
                    />
                    <input
                      ref={inputRef}
                      id="modal-business-email"
                      name="businessEmail"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? 'modal-business-email-err' : undefined}
                      className={`w-full rounded-2xl border bg-surface py-3.5 pl-11 pr-4 text-sm font-medium text-on-surface transition-colors placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none ${
                        error
                          ? 'border-error focus:border-error'
                          : 'border-outline-variant focus:border-primary'
                      }`}
                    />
                  </div>
                  {error && (
                    <p
                      id="modal-business-email-err"
                      role="alert"
                      className="mt-1.5 text-xs font-semibold text-error"
                    >
                      {error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-primary px-7 py-4 text-xs font-extrabold uppercase tracking-[0.12em] text-on-primary shadow-md shadow-primary/20 transition-all hover:bg-primary-container active:scale-[0.99]"
                >
                  Subscribe Now
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-outline-variant/30 pt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-on-surface-variant">
            <span>Secure &amp; Private</span>
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
