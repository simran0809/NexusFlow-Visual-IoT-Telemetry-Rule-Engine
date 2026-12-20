import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, FileSearch, Sparkles } from 'lucide-react';
import { AuditDashboard } from './components/AuditDashboard';
import { BookingForm, SavedInquiry } from './components/BookingForm';
import { ContactPage } from './components/ContactPage';
import { DiscoveryStudio } from './components/DiscoveryStudio';
import { Footer } from './components/Footer';
import { ActiveTab, Header } from './components/Header';
import { JoinUsModal } from './components/JoinUsModal';
import { Currency, ScaleId } from './data/cynbitData';
import { calculateEstimate } from './utils/estimator';

const STORAGE_KEY = 'cynbit_saved_inquiries_v1';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(() => {
    const path = window.location.pathname.toLowerCase();
    if (path === '/contact') return 'contact';
    if (path === '/audit') return 'audit';
    if (path === '/roadmap') return 'roadmap';
    return 'studio';
  });

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path === '/contact') setActiveTab('contact');
      else if (path === '/audit') setActiveTab('audit');
      else if (path === '/roadmap') setActiveTab('roadmap');
      else setActiveTab('studio');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    const nextPath = tab === 'studio' ? '/' : `/${tab}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  };
  const [joinUsOpen, setJoinUsOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'autonomous-agents',
    'stack-integration',
  ]);
  const [scaleId, setScaleId] = useState<ScaleId>('growth');
  const [manualHoursPerWeek, setManualHoursPerWeek] = useState(40);
  const [hourlyCostUsd, setHourlyCostUsd] = useState(24);
  const [currency, setCurrency] = useState<Currency>('INR');
  const [urgencyFastTrack, setUrgencyFastTrack] = useState(false);

  const [savedInquiries, setSavedInquiries] = useState<SavedInquiry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedInquiry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedInquiries));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedInquiries]);

  const estimate = useMemo(
    () =>
      calculateEstimate({
        selectedCapabilityIds: selectedIds,
        scaleId,
        manualHoursPerWeek,
        hourlyCostUsd,
        currency,
        urgencyFastTrack,
      }),
    [
      selectedIds,
      scaleId,
      manualHoursPerWeek,
      hourlyCostUsd,
      currency,
      urgencyFastTrack,
    ],
  );

  const handleToggleCapability = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleJumpToBooking = () => {
    const el = document.getElementById('booking-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Header
        activeTab={activeTab}
        onSelectTab={navigateTab}
        onOpenJoinUs={() => setJoinUsOpen(true)}
        savedCount={savedInquiries.length}
      />

      <main
        id="main-content"
        className="mx-auto max-w-7xl px-4 pb-6 pt-10 sm:px-6 sm:pt-14 lg:px-8"
      >
        {/* Hero (studio / audit / roadmap only; Contact has its own dedicated hero) */}
        {activeTab !== 'contact' && (
        <section className="mb-10 max-w-4xl sm:mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-fixed/35 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-on-primary-fixed">
            <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Full Stack Intern Challenge · Working Prototype
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-on-surface sm:text-5xl sm:leading-[1.1]">
            {activeTab === 'studio' && (
              <>
                Turn passive inquiries into a{' '}
                <span className="text-primary">Smart Discovery &amp; ROI Studio</span>.
              </>
            )}
            {activeTab === 'audit' && (
              <>
                Evidence-based UX, styling &amp; technical audit of{' '}
                <span className="text-primary">cynbit.in</span>.
              </>
            )}
            {activeTab === 'roadmap' && (
              <>
                Prioritized <span className="text-primary">frontend engineering roadmap</span>{' '}
                for Cynbit.
              </>
            )}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-on-surface-variant sm:text-lg">
            {activeTab === 'studio' &&
              "Live cynbit.in sends every high-intent visitor to a static 5-field contact form with unlinked 10px labels and no pricing clarity. This prototype replaces that dead-end with interactive project scoping, 12-month ROI modeling, and a WCAG-accessible booking flow."}
            {activeTab === 'audit' &&
              'Every issue below was inspected directly from live cynbit.in HTML, CSS bundles, routes, and HTTP response headers — spanning conversion friction, WCAG accessibility, performance, SEO, and security.'}
            {activeTab === 'roadmap' &&
              'A practical P0 / P1 / P2 execution plan detailing exactly what frontend styling, accessibility, performance, SEO, and UX changes Cynbit should ship across its Next.js codebase.'}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {activeTab === 'studio' ? (
              <>
                <button
                  type="button"
                  onClick={handleJumpToBooking}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-on-primary shadow-sm transition-colors hover:bg-primary-container"
                >
                  Jump to Accessible Booking
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTab('audit')}
                  className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-5 py-3 text-sm font-bold text-on-surface transition-colors hover:bg-surface-container"
                >
                  <FileSearch className="h-4 w-4 text-primary" aria-hidden="true" />
                  View 12 Live Audit Findings
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => navigateTab('studio')}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-on-primary shadow-sm transition-colors hover:bg-primary-container"
              >
                Open Smart Discovery Prototype
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
        )}

        {activeTab === 'contact' && (
          <ContactPage
            estimate={estimate}
            currency={currency}
            selectedIds={selectedIds}
            scaleId={scaleId}
            onInquirySaved={(inq) => setSavedInquiries((prev) => [inq, ...prev])}
            onOpenStudio={() => {
              navigateTab('studio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAudit={() => {
              navigateTab('audit');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'studio' && (
          <>
            <DiscoveryStudio
              selectedIds={selectedIds}
              onToggleCapability={handleToggleCapability}
              scaleId={scaleId}
              onChangeScale={setScaleId}
              manualHoursPerWeek={manualHoursPerWeek}
              onChangeManualHours={setManualHoursPerWeek}
              hourlyCostUsd={hourlyCostUsd}
              onChangeHourlyCost={setHourlyCostUsd}
              currency={currency}
              onChangeCurrency={setCurrency}
              urgencyFastTrack={urgencyFastTrack}
              onToggleFastTrack={() => setUrgencyFastTrack((p) => !p)}
              estimate={estimate}
              onJumpToBooking={handleJumpToBooking}
            />

            <BookingForm
              estimate={estimate}
              currency={currency}
              selectedIds={selectedIds}
              scaleId={scaleId}
              savedInquiries={savedInquiries}
              onInquirySaved={(inq) => setSavedInquiries((prev) => [inq, ...prev])}
            />
          </>
        )}

        {activeTab === 'audit' && <AuditDashboard mode="audit" />}
        {activeTab === 'roadmap' && <AuditDashboard mode="roadmap" />}
      </main>

      <Footer />

      <JoinUsModal
        open={joinUsOpen}
        onClose={() => setJoinUsOpen(false)}
      />
    </div>
  );
}
