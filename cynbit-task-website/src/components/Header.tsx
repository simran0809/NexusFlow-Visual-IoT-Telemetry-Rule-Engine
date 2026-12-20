import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  ChevronDown,
  ClipboardCheck,
  ExternalLink,
  FileSearch,
  Globe2,
  GraduationCap,
  History,
  Layers,
  Mail,
  Menu,
  Package,
  Route,
  Sparkles,
  Terminal,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';

export type ActiveTab = 'studio' | 'contact' | 'audit' | 'roadmap';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenJoinUs: () => void;
  savedCount: number;
}

interface DropdownItem {
  label: string;
  description: string;
  icon: typeof History;
  href?: string;
  tab?: ActiveTab;
  action?: 'booking';
}

interface DropdownGroup {
  id: 'company' | 'expertise' | 'bitelevate';
  label: string;
  items: DropdownItem[];
}

const DROPDOWN_GROUPS: DropdownGroup[] = [
  {
    id: 'company',
    label: 'Company',
    items: [
      {
        label: 'Our Story',
        description: 'The vision behind Cynbit.',
        icon: History,
        href: 'https://cynbit.in/story',
      },
      {
        label: 'Our Team',
        description: 'Meet the architects.',
        icon: Users,
        href: 'https://cynbit.in/team',
      },
      {
        label: 'Careers',
        description: 'Join the revolution.',
        icon: Briefcase,
        href: 'https://cynbit.in/careers',
      },
      {
        label: 'Social Impact',
        description: 'BitElevate & Manav Seva Trust.',
        icon: Globe2,
        href: 'https://cynbit.in/impact',
      },
    ],
  },
  {
    id: 'expertise',
    label: 'Expertise',
    items: [
      {
        label: 'Discovery & ROI Studio',
        description: 'Interactive estimator & scope builder.',
        icon: Sparkles,
        tab: 'studio',
      },
      {
        label: 'Live Website Audit',
        description: '12 UX, A11y, SEO & security findings.',
        icon: FileSearch,
        tab: 'audit',
      },
      {
        label: 'Frontend Fix Roadmap',
        description: 'Prioritized P0 / P1 / P2 backlog.',
        icon: ClipboardCheck,
        tab: 'roadmap',
      },
      {
        label: 'Services Hub',
        description: 'Tailored AI & software solutions.',
        icon: Terminal,
        href: 'https://cynbit.in/services',
      },
      {
        label: 'Product Suite',
        description: 'Cynbit Studio, Revio & TenantEase.',
        icon: Package,
        href: 'https://cynbit.in/products',
      },
      {
        label: 'Case Studies',
        description: 'Real-world client outcomes.',
        icon: TrendingUp,
        href: 'https://cynbit.in/case-studies',
      },
    ],
  },
  {
    id: 'bitelevate',
    label: 'BitElevate',
    items: [
      {
        label: 'The Ecosystem',
        description: '60-day remote software internships.',
        icon: GraduationCap,
        href: 'https://cynbit.in/bitelevate',
      },
      {
        label: 'Learning Paths',
        description: 'Full-Stack, UI/UX & AI systems.',
        icon: Route,
        href: 'https://cynbit.in/bitelevate/paths',
      },
      {
        label: 'Student Diaries',
        description: 'Real stories & raw journeys.',
        icon: BookOpen,
        href: 'https://cynbit.in/diaries',
      },
    ],
  },
];

const MODE_TABS: Array<{ id: ActiveTab; label: string; badge?: string; icon: typeof Layers }> = [
  { id: 'studio', label: 'Discovery & ROI Studio', icon: Sparkles },
  { id: 'contact', label: 'Contact (Rebuilt /contact)', icon: Mail },
  { id: 'audit', label: 'Live Website Audit', badge: '12', icon: FileSearch },
  { id: 'roadmap', label: 'Frontend Fix Roadmap', icon: ClipboardCheck },
];

export function Header({
  activeTab,
  onSelectTab,
  onOpenJoinUs,
  savedCount,
}: HeaderProps) {
  const [openMenu, setOpenMenu] = useState<DropdownGroup['id'] | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<DropdownGroup['id'] | null>('expertise');
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  const handleSelectTab = (tab: ActiveTab) => {
    onSelectTab(tab);
    setOpenMenu(null);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContactClick = () => {
    setOpenMenu(null);
    setMobileOpen(false);
    onSelectTab('contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-outline-variant/40 bg-surface-container-lowest/95 backdrop-blur-md"
      >
        {/* Main Cynbit Taskbar */}
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Official Cynbit Infinity Logo */}
          <button
            type="button"
            onClick={() => handleSelectTab('studio')}
            className="flex shrink-0 items-center rounded-xl py-1 pr-2 transition-opacity hover:opacity-85"
            aria-label="Cynbit Technologies — Home"
          >
            <img
              src="/logo.svg"
              alt="Cynbit Technologies"
              width={136}
              height={48}
              className="h-9 w-auto sm:h-11"
            />
          </button>

          {/* Center: Desktop Dropdowns & Links (matching screenshot) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex xl:gap-2"
          >
            {DROPDOWN_GROUPS.map((group) => {
              const isOpen = openMenu === group.id;
              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(group.id)}
                  onMouseLeave={() => setOpenMenu((cur) => (cur === group.id ? null : cur))}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => setOpenMenu(isOpen ? null : group.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-bold uppercase tracking-[0.12em] transition-colors ${
                      isOpen
                        ? 'bg-surface-container text-primary'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                    }`}
                  >
                    {group.label}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-primary' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div
                      role="menu"
                      aria-label={`${group.label} menu`}
                      className="absolute left-0 top-full w-80 pt-2"
                    >
                      <div className="rounded-3xl border border-outline-variant/50 bg-surface-container-lowest p-3 shadow-xl shadow-on-surface/8">
                        <div className="space-y-1">
                          {group.items.map((item) => {
                            const Icon = item.icon;
                            const isCurrentTab = item.tab && item.tab === activeTab;

                            if (item.tab) {
                              return (
                                <button
                                  key={item.label}
                                  type="button"
                                  role="menuitem"
                                  onClick={() => handleSelectTab(item.tab!)}
                                  className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition-colors ${
                                    isCurrentTab
                                      ? 'bg-primary-fixed/35 text-on-primary-fixed'
                                      : 'hover:bg-surface-container-low'
                                  }`}
                                >
                                  <span
                                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                      isCurrentTab
                                        ? 'bg-primary text-on-primary'
                                        : 'bg-surface-container text-primary'
                                    }`}
                                    aria-hidden="true"
                                  >
                                    <Icon className="h-4 w-4" />
                                  </span>
                                  <span>
                                    <span className="block text-sm font-bold text-on-surface">
                                      {item.label}
                                    </span>
                                    <span className="block text-xs text-on-surface-variant">
                                      {item.description}
                                    </span>
                                  </span>
                                </button>
                              );
                            }

                            return (
                              <a
                                key={item.label}
                                role="menuitem"
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setOpenMenu(null)}
                                className="flex w-full items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-surface-container-low"
                              >
                                <span
                                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-container text-primary"
                                  aria-hidden="true"
                                >
                                  <Icon className="h-4 w-4" />
                                </span>
                                <span className="flex-1">
                                  <span className="flex items-center justify-between text-sm font-bold text-on-surface">
                                    {item.label}
                                    <ExternalLink
                                      className="h-3.5 w-3.5 text-outline"
                                      aria-hidden="true"
                                    />
                                  </span>
                                  <span className="block text-xs text-on-surface-variant">
                                    {item.description}
                                  </span>
                                </span>
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <a
              href="https://cynbit.in/blog"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full px-4 py-2 text-[13px] font-bold uppercase tracking-[0.12em] text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
            >
              Blog
            </a>

            <button
              type="button"
              onClick={handleContactClick}
              aria-current={activeTab === 'contact' ? 'page' : undefined}
              className={`rounded-full px-4 py-2 text-[13px] font-bold uppercase tracking-[0.12em] transition-colors ${
                activeTab === 'contact'
                  ? 'bg-surface-container text-primary'
                  : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Right: JOIN US pill CTA (WCAG AA contrast #006067 -> 7.32:1) + Mobile Trigger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setMobileOpen(false);
                onOpenJoinUs();
              }}
              className="hidden items-center gap-2 rounded-full bg-primary px-7 py-3 text-[13px] font-extrabold uppercase tracking-[0.1em] text-on-primary shadow-sm transition-all hover:bg-primary-container active:scale-[0.98] sm:inline-flex"
            >
              Join Us
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-container text-on-surface transition-colors hover:bg-surface-container-high lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Prototype Quick-Switch Sub-Taskbar */}
        <div className="border-t border-outline-variant/30 bg-surface/90">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
            <div
              role="tablist"
              aria-label="Prototype views"
              className="flex items-center gap-1.5"
            >
              {MODE_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectTab(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'bg-primary text-on-primary shadow-xs'
                        : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {tab.label}
                    {tab.badge && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11px] font-extrabold leading-none ${
                          active
                            ? 'bg-primary-fixed text-on-primary-fixed'
                            : 'bg-surface-container-high text-on-surface'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {savedCount > 0 && (
              <span
                className="hidden shrink-0 rounded-full bg-primary-fixed px-3 py-1 text-xs font-bold text-on-primary-fixed sm:inline-flex"
                aria-label={`${savedCount} saved discovery brief${savedCount === 1 ? '' : 's'}`}
              >
                {savedCount} Brief{savedCount === 1 ? '' : 's'} Saved
              </span>
            )}
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="max-h-[calc(100vh-8rem)] overflow-y-auto border-t border-outline-variant/40 bg-surface-container-lowest px-4 pb-6 pt-3 lg:hidden"
          >
            <div className="space-y-2">
              {DROPDOWN_GROUPS.map((group) => {
                const expanded = mobileSection === group.id;
                return (
                  <div
                    key={group.id}
                    className="overflow-hidden rounded-2xl border border-outline-variant/40"
                  >
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setMobileSection(expanded ? null : group.id)}
                      className="flex w-full items-center justify-between bg-surface px-4 py-3 text-left text-xs font-extrabold uppercase tracking-[0.12em] text-on-surface"
                    >
                      {group.label}
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          expanded ? 'rotate-180 text-primary' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {expanded && (
                      <div className="space-y-1 bg-surface-container-lowest p-2">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          if (item.tab) {
                            return (
                              <button
                                key={item.label}
                                type="button"
                                onClick={() => handleSelectTab(item.tab!)}
                                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-on-surface hover:bg-surface-container-low"
                              >
                                <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                                <span>{item.label}</span>
                              </button>
                            );
                          }
                          return (
                            <a
                              key={item.label}
                              href={item.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-on-surface hover:bg-surface-container-low"
                            >
                              <span className="flex items-center gap-3">
                                <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                                {item.label}
                              </span>
                              <ExternalLink className="h-3.5 w-3.5 text-outline" aria-hidden="true" />
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              <a
                href="https://cynbit.in/blog"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-outline-variant/40 bg-surface px-4 py-3 text-xs font-extrabold uppercase tracking-[0.12em] text-on-surface"
              >
                Blog
                <ExternalLink className="h-3.5 w-3.5 text-outline" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleContactClick}
                className="w-full rounded-2xl border border-outline-variant/40 bg-surface px-4 py-3 text-left text-xs font-extrabold uppercase tracking-[0.12em] text-on-surface"
              >
                Contact
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenJoinUs();
                }}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-extrabold uppercase tracking-[0.08em] text-on-primary"
              >
                Join Us
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
