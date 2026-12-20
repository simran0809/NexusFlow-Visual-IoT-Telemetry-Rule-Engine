import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setStatus('subscribed');
    setErrorMsg('');
    setEmail('');
  };

  return (
    <footer className="mt-20 border-t border-outline-variant/40 bg-surface-container-lowest">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 lg:px-8">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="Cynbit Technologies" width={128} height={44} className="h-9 w-auto" />
          </div>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-on-surface-variant">
            Working prototype created for the Full Stack Developer Intern challenge. Demonstrates an
            accessible, conversion-focused Smart Discovery &amp; ROI Studio modeled on Cynbit&apos;s
            live design system.
          </p>

          <div className="mt-5 space-y-2 text-sm text-on-surface-variant">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
              32/115 Pratap Nagar, Jaipur, Rajasthan 302033
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
              <a href="mailto:opportunities@cynbit.in" className="font-medium hover:text-primary">
                opportunities@cynbit.in
              </a>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
              <a href="tel:+918947962667" className="font-medium hover:text-primary">
                +91 89479 62667
              </a>
            </p>
          </div>
        </div>

        <div className="md:col-span-7">
          <div className="rounded-3xl border border-outline-variant/40 bg-surface p-6 sm:p-8">
            <h2 className="text-lg font-bold text-on-surface">
              Subscribe to the Cynbit Briefing
            </h2>
            <p className="mt-1.5 text-sm text-on-surface-variant">
              Weekly AI automation &amp; architecture deep-dives.{' '}
              <span className="font-semibold text-primary">
                (UX Fix: inline email input added directly in footer — missing on live site.)
              </span>
            </p>

            {status === 'subscribed' ? (
              <div
                role="status"
                className="mt-5 flex items-center gap-2.5 rounded-2xl bg-primary-fixed/50 px-4 py-3 text-sm font-semibold text-on-primary-fixed"
              >
                <CheckCircle2 className="h-5 w-5 text-primary" aria-hidden="true" />
                Subscribed locally in demo mode. Thank you for joining the briefing!
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-5">
                <label
                  htmlFor="footer-newsletter-email"
                  className="mb-2 block text-sm font-semibold text-on-surface"
                >
                  Work Email Address
                </label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    id="footer-newsletter-email"
                    name="newsletterEmail"
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === 'error') setStatus('idle');
                    }}
                    aria-invalid={status === 'error'}
                    aria-describedby={status === 'error' ? 'footer-newsletter-error' : undefined}
                    className={`w-full rounded-2xl border bg-surface-container-lowest px-4 py-3 text-sm font-medium text-on-surface transition-colors placeholder:text-outline focus:outline-none ${
                      status === 'error'
                        ? 'border-error focus:border-error'
                        : 'border-outline-variant focus:border-primary'
                    }`}
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-on-primary transition-colors hover:bg-primary-container"
                  >
                    Join Briefing
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                {status === 'error' && (
                  <p id="footer-newsletter-error" role="alert" className="mt-2 text-xs font-semibold text-error">
                    {errorMsg}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-outline-variant/30 py-5 text-center text-xs font-medium text-on-surface-variant">
        © {new Date().getFullYear()} Cynbit Technologies Prototype · Engineered for Optimism,
        Performance &amp; Accessibility.
      </div>
    </footer>
  );
}
