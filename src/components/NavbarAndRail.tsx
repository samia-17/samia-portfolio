import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { ArrowUpRight, Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { UI_COPY } from '../data/portfolioData';
import type { SkillTabId } from '../types/portfolio';
import { BrandLogo } from './MotionPrimitives';

export function Navbar({
  onNavigateSkillTab,
}: {
  activeSkillTab?: SkillTabId;
  onNavigateSkillTab?: (tab: SkillTabId) => void;
}) {
  const { lang, theme, toggleLang, toggleTheme } = usePreferences();
  const copy = UI_COPY[lang];
  const links = copy.nav.links;
  const [activeId, setActiveId] = useState('home');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pointerInside, setPointerInside] = useState(false);
  const reduced = !!useReducedMotion();

  const headerRef = useRef<HTMLElement>(null);
  const dockRef = useRef<HTMLElement>(null);
  const [dockHovered, setDockHovered] = useState(false);
  const activeIdRef = useRef('home');
  const scrollLockUntilRef = useRef(0);

  const { scrollY, scrollYProgress } = useScroll();
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 24;
    setScrolled((prev) => (prev === next ? prev : next));
  });

  const updateActiveSection = useCallback((nextId: string) => {
    if (nextId === activeIdRef.current) return;
    activeIdRef.current = nextId;
    setActiveId(nextId);
  }, []);

  useEffect(() => {
    const visibleRatios = new Map<string, number>();
    const ids = [...links.map((l) => l.id), 'contact'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleRatios.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(entry.target.id);
          }
        }
        if (performance.now() < scrollLockUntilRef.current) return;

        let nextId = '';
        if (window.scrollY < 80) {
          nextId = 'home';
        } else if (
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 60
        ) {
          nextId = 'contact';
        } else {
          let bestRatio = -1;
          for (const id of ids) {
            const ratio = visibleRatios.get(id);
            if (ratio !== undefined && ratio > bestRatio) {
              bestRatio = ratio;
              nextId = id;
            }
          }
        }
        if (nextId && nextId !== activeIdRef.current) {
          updateActiveSection(nextId);
        }
      },
      { rootMargin: '-18% 0px -55% 0px', threshold: [0, 0.15, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [links, updateActiveSection]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleHeaderMouseMove = useCallback((e: MouseEvent<HTMLElement>) => {
    const el = headerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--nav-mx', `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty('--nav-my', `${(e.clientY - rect.top).toFixed(1)}px`);
  }, []);

  const handleDockMouseMove = useCallback((e: MouseEvent<HTMLElement>) => {
    const el = dockRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--dock-mx', `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty('--dock-my', `${(e.clientY - rect.top).toFixed(1)}px`);
  }, []);

  const navigateTo = useCallback(
    (e: MouseEvent<HTMLAnchorElement>, id: string) => {
      e.preventDefault();
      setMobileOpen(false);
      scrollLockUntilRef.current = performance.now() + 880;
      const normalizedId = id === 'soft-skills' ? 'skills' : id;
      if (id === 'soft-skills') {
        onNavigateSkillTab?.('soft');
      }
      if (normalizedId !== activeIdRef.current) {
        updateActiveSection(normalizedId);
      }

      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        window.history.replaceState(null, '', `#${id}`);
      }
    },
    [onNavigateSkillTab, reduced, updateActiveSection]
  );

  const isDark = theme === 'dark';
  const themeLabel = isDark ? copy.nav.themeToLight : copy.nav.themeToDark;

  return (
    <header
      ref={headerRef}
      data-scrolled={scrolled ? 'true' : 'false'}
      onMouseMove={handleHeaderMouseMove}
      onMouseEnter={() => setPointerInside(true)}
      onMouseLeave={() => {
        setPointerInside(false);
        setHoveredIdx(null);
      }}
      className="fixed inset-x-0 top-0 z-50 overflow-x-clip bg-transparent"
    >
      {/* Seamless Scrolled Sky Mist (Masked at Bottom Edge — Zero Rectangular Bar Edge) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-20 [mask-image:linear-gradient(to_bottom,black_55%,transparent_100%)] transition-opacity duration-300 sm:h-24 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        } ${
          isDark
            ? 'bg-[#121016]/84 backdrop-blur-lg'
            : 'bg-white/88 backdrop-blur-lg'
        }`}
      />

      {/* Soft Cursor Sky Spotlight (Zero Edges) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 overflow-hidden sm:h-[68px]"
      >
        <span
          className={`absolute inset-0 transition-opacity duration-300 ${
            pointerInside && !reduced ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background: isDark
              ? 'radial-gradient(320px 80px at var(--nav-mx, 50%) var(--nav-my, 50%), rgba(216,170,184,0.14), rgba(196,181,253,0.06) 48%, transparent 78%)'
              : 'radial-gradient(320px 80px at var(--nav-mx, 50%) var(--nav-my, 50%), rgba(157,83,108,0.09), rgba(127,105,216,0.04) 48%, transparent 78%)',
          }}
        />
      </div>

      <motion.div
        data-testid="navbar-transform-shell"
        initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-3 px-4 sm:h-[76px] sm:px-7"
      >
        {/* Zone 1: Orbiting Aurora SA Emblem Pill */}
        <div className="flex shrink-0 items-center">
          <div className="nav-aurora-shell shadow-[0_12px_30px_-10px_rgba(216,170,184,0.34)]">
            {!reduced && <span aria-hidden="true" className="nav-aurora-spinner opacity-85" />}
            <a
              href="#home"
              onClick={(e) => navigateTo(e, 'home')}
              aria-label={copy.brandName}
              className={`group relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:h-11 sm:w-11 ${
                isDark
                  ? 'bg-[#15111c]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                  : 'bg-white/92 shadow-[inset_0_1px_0_rgba(255,255,255,0.98)]'
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(232,180,198,0.38),rgba(196,181,253,0.18)_52%,transparent_76%)] opacity-0 blur-sm transition-opacity duration-300 group-hover:opacity-100"
              />
              <BrandLogo
                variant="auto"
                className="relative h-8 w-8 shrink-0 drop-shadow-[0_2px_12px_rgba(216,170,184,0.48)] transition-transform duration-300 group-hover:rotate-[8deg] sm:h-9 sm:w-9"
              />
            </a>
          </div>
        </div>

        {/* Zone 2: Living Aurora Floating Frosted-Glass Capsule Dock */}
        <div
          className={`nav-aurora-shell hidden lg:block ${
            isDark
              ? 'shadow-[0_22px_48px_-16px_rgba(0,0,0,0.9),0_0_28px_-10px_rgba(216,170,184,0.28)]'
              : 'shadow-[0_18px_38px_-14px_rgba(138,66,91,0.24),0_0_22px_-10px_rgba(157,83,108,0.2)]'
          }`}
        >
          {!reduced && <span aria-hidden="true" className="nav-aurora-spinner opacity-90" />}
          <nav
            ref={dockRef}
            aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary Navigation'}
            onMouseEnter={() => setDockHovered(true)}
            onMouseMove={handleDockMouseMove}
            onMouseLeave={() => {
              setDockHovered(false);
              setHoveredIdx(null);
            }}
            className={`relative z-10 flex items-center justify-center gap-0.5 overflow-hidden rounded-full p-1.5 backdrop-blur-2xl transition-colors duration-300 xl:gap-1 ${
              isDark
                ? 'bg-[#14111b]/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                : 'bg-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.98)]'
            }`}
          >
            {/* Inner Cursor-Tracking Magnetic Light Bloom */}
            {!reduced && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                  dockHovered ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  background: isDark
                    ? 'radial-gradient(180px 72px at var(--dock-mx, 50%) var(--dock-my, 50%), rgba(232,180,198,0.22), rgba(196,181,253,0.12) 45%, transparent 78%)'
                    : 'radial-gradient(180px 72px at var(--dock-mx, 50%) var(--dock-my, 50%), rgba(157,83,108,0.14), rgba(127,105,216,0.08) 45%, transparent 78%)',
                }}
              />
            )}

            {/* Specular Top Rim Highlight */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-50% to-transparent ${
                isDark ? 'via-white/45' : 'via-[#d8aab8]/85'
              }`}
            />

            {/* Interactive Scroll Progress Hairline Along Capsule Base */}
            {!reduced && (
              <motion.span
                aria-hidden="true"
                style={{
                  scaleX: smoothScroll,
                  originX: lang === 'ar' ? 1 : 0,
                }}
                className="pointer-events-none absolute inset-x-6 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[var(--accent-main)] via-[#f6dbe5] to-[var(--lavender-accent)] shadow-[0_0_10px_var(--accent-glow)]"
              />
            )}

            {links.map((link, idx) => {
              const isActive = activeId === link.id;
              const isHovered = hoveredIdx === idx;

              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => navigateTo(e, link.id)}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseMove={() => {
                    if (hoveredIdx !== idx) setHoveredIdx(idx);
                  }}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                  aria-current={isActive ? 'location' : undefined}
                  className={`nav-font group relative inline-flex h-9 shrink-0 items-center justify-center rounded-full px-3 antialiased whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] xl:px-3.5 ${
                    lang === 'ar'
                      ? 'text-[13px] tracking-normal xl:text-[13.5px]'
                      : 'text-[12.5px] tracking-[0.005em] xl:text-[13px]'
                  } ${
                    isActive
                      ? lang === 'ar'
                        ? 'font-bold'
                        : 'font-semibold'
                      : lang === 'ar'
                        ? 'font-semibold'
                        : 'font-medium'
                  }`}
                >
                  {/* Sliding Liquid-Glass Active Capsule with Glowing Micro-Orb */}
                  {isActive && (
                    <motion.span
                      layoutId="activeNavCapsule"
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 360, damping: 28, mass: 0.85 }
                      }
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 rounded-full border ${
                        isDark
                          ? 'border-[#f0c6d6]/50 bg-gradient-to-b from-[#e8b4c6]/30 via-[#a96f82]/18 to-[#c4b5fd]/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_6px_22px_-4px_rgba(232,180,198,0.48)]'
                          : 'border-[#9d536c]/35 bg-gradient-to-b from-[#fcf2f6] via-white to-[#f0eafa] shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_6px_16px_-4px_rgba(157,83,108,0.28)]'
                      }`}
                    >
                      <span className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-gradient-to-r from-transparent via-[var(--accent-secondary)] to-transparent" />
                      <span className="absolute bottom-[-2.5px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white shadow-[0_0_8px_var(--accent-secondary),0_0_14px_var(--lavender-accent)]" />
                    </motion.span>
                  )}

                  {/* Soft Hover Ghost Pill (Non-active links) */}
                  {!isActive && isHovered && (
                    <motion.span
                      key={`hov-${link.id}`}
                      aria-hidden="true"
                      initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className={`pointer-events-none absolute inset-0 rounded-full ${
                        isDark ? 'bg-white/[0.08]' : 'bg-[#9d536c]/[0.08]'
                      }`}
                    />
                  )}

                  <span
                    data-active={isActive ? 'true' : 'false'}
                    className={`nav-luminous-label relative z-10 transition-transform duration-200 group-hover:-translate-y-px ${
                      isActive
                        ? 'drop-shadow-[0_0_14px_var(--accent-glow)]'
                        : 'group-hover:drop-shadow-[0_0_10px_var(--accent-glow)]'
                    }`}
                  >
                    {link.label}
                  </span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Zone 3: Harmonized Glass Control Capsule & CTA */}
        <div className="flex shrink-0 items-center gap-2">
          <div
            className={`flex items-center gap-0.5 rounded-full border p-1 backdrop-blur-xl transition-all duration-300 ${
              isDark
                ? 'border-white/[0.12] bg-[#16131c]/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_28px_-10px_rgba(0,0,0,0.7)]'
                : 'border-[#9d536c]/18 bg-white/82 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_10px_24px_-10px_rgba(138,66,91,0.18)]'
            }`}
          >
            <button
              type="button"
              onClick={toggleLang}
              aria-label={copy.nav.langToggleLabel}
              title={copy.nav.langToggleLabel}
              className="nav-font group relative inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold tracking-[0.04em] whitespace-nowrap text-[var(--text-primary)] antialiased transition-all duration-200 hover:bg-[var(--accent-main)]/12 hover:text-[var(--accent-secondary)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
            >
              <Globe
                className="relative h-3.5 w-3.5 text-[var(--accent-secondary)] transition-transform duration-300 group-hover:rotate-45"
                aria-hidden="true"
              />
              <span dir="ltr" className="relative">
                {copy.nav.langBadge}
              </span>
            </button>

            <span
              aria-hidden="true"
              className={`h-4 w-px ${isDark ? 'bg-white/[0.12]' : 'bg-[#9d536c]/18'}`}
            />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeLabel}
              title={themeLabel}
              className="group relative inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] transition-all duration-200 hover:bg-[var(--accent-main)]/12 hover:text-[var(--accent-secondary)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
            >
              {isDark ? (
                <Sun
                  className="relative h-4 w-4 transition-transform duration-300 group-hover:rotate-45"
                  aria-hidden="true"
                />
              ) : (
                <Moon
                  className="relative h-4 w-4 transition-transform duration-300 group-hover:-rotate-12"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>

          <a
            href="#contact"
            onClick={(e) => navigateTo(e, 'contact')}
            aria-current={activeId === 'contact' ? 'location' : undefined}
            className={`nav-accent-font animate-sheen-hover group relative hidden h-10 shrink-0 items-center gap-1.5 overflow-hidden rounded-full border border-white/20 bg-gradient-to-r from-[#7B354D] via-[#B47489] to-[#873E57] px-4 text-[#FFF7FA] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_24px_-8px_var(--accent-glow)] antialiased whitespace-nowrap transition-[filter,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:inline-flex ${
              lang === 'ar'
                ? 'text-[13px] font-bold tracking-normal'
                : 'text-[12.5px] font-semibold tracking-[0.01em]'
            }`}
          >
            <span
              aria-hidden="true"
              className="sheen-bar pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent"
            />
            <span className="relative z-10">{copy.nav.cta}</span>
            <span className="relative z-10 inline-flex h-3.5 w-3.5 items-center justify-center overflow-hidden">
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3.5 group-hover:-translate-y-3.5 rtl:scale-x-[-1] rtl:group-hover:-translate-x-3.5"
                aria-hidden="true"
              />
              <ArrowUpRight
                className="absolute h-3.5 w-3.5 -translate-x-3.5 translate-y-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0 group-hover:translate-y-0 rtl:translate-x-3.5 rtl:scale-x-[-1] rtl:group-hover:translate-x-0"
                aria-hidden="true"
              />
            </span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? copy.nav.closeMenu : copy.nav.openMenu}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border backdrop-blur-xl text-[var(--text-primary)] transition-colors duration-200 hover:text-[var(--accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] lg:hidden ${
              isDark
                ? 'border-white/[0.12] bg-[#16131c]/75'
                : 'border-[#9d536c]/18 bg-white/82'
            }`}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </motion.div>

      {/* Borderless Glass Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label={lang === 'ar' ? 'قائمة التنقل' : 'Mobile Navigation'}
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`px-4 py-4 backdrop-blur-2xl lg:hidden ${
              isDark
                ? 'bg-[#121015]/95 shadow-[0_24px_48px_-14px_rgba(0,0,0,0.82)]'
                : 'bg-white/95 shadow-[0_20px_44px_-14px_rgba(138,66,91,0.2)]'
            }`}
          >
            <div className="mx-auto grid max-w-[1340px] grid-cols-2 gap-2 sm:grid-cols-3">
              {links.map((link) => {
                const isActive = activeId === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => navigateTo(e, link.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`nav-font inline-flex min-h-[44px] items-center gap-2.5 rounded-full px-3.5 text-[14px] whitespace-nowrap antialiased transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] ${
                      isActive
                        ? 'bg-[var(--accent-main)]/18 font-semibold text-[var(--text-primary)]'
                        : 'font-medium text-[var(--text-muted)] hover:bg-[var(--accent-main)]/10 hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rotate-45 bg-gradient-to-br from-[var(--accent-secondary)] to-[var(--lavender-accent)] shadow-[0_0_8px_var(--accent-glow)]"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--border-strong)]/60"
                      />
                    )}
                    <span>{link.label}</span>
                  </a>
                );
              })}

              <div className="col-span-2 mt-1.5 pt-2 sm:col-span-3">
                <a
                  href="#contact"
                  onClick={(e) => navigateTo(e, 'contact')}
                  aria-current={activeId === 'contact' ? 'location' : undefined}
                  className="nav-accent-font animate-sheen-hover relative inline-flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#7B354D] via-[#B47489] to-[#873E57] px-5 text-[14px] font-semibold text-[#FFF7FA] shadow-[0_6px_22px_-4px_var(--accent-glow)] transition-all duration-200 hover:brightness-110 sm:w-auto"
                >
                  <span
                    aria-hidden="true"
                    className="sheen-bar pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                  />
                  <span className="relative z-10">{copy.nav.cta}</span>
                  <ArrowUpRight className="relative z-10 h-4 w-4 rtl:scale-x-[-1]" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

const RAIL_X = [32, 46, 22, 45, 20, 46, 21, 44, 24, 32];
const RAIL_W = 64;
const RAIL_H = 480;
const RAIL_PAD = 24;

function buildTrajectoryPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    const midY = (prev.y + curr.y) / 2;
    d += ` C ${prev.x.toFixed(1)} ${midY.toFixed(1)}, ${curr.x.toFixed(1)} ${midY.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  return d;
}

export function FlightTrajectoryRail({
  onNavigateSkillTab,
}: {
  activeSkillTab?: SkillTabId;
  onNavigateSkillTab?: (tab: SkillTabId) => void;
}) {
  const { lang } = usePreferences();
  const reduced = useReducedMotion();
  const items = useMemo(
    () => [...UI_COPY[lang].nav.links, { id: 'contact', label: UI_COPY[lang].nav.cta }],
    [lang]
  );

  const [activeId, setActiveId] = useState('home');
  const pathRef = useRef<SVGPathElement>(null);
  const aircraftRef = useRef<SVGGElement>(null);
  const flRef = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const points = useMemo(() => {
    const count = Math.max(2, items.length);
    return items.map((_, i) => ({
      x: RAIL_X[i % RAIL_X.length],
      y: RAIL_PAD + (432 * i) / (count - 1),
    }));
  }, [items]);

  const pathD = useMemo(() => buildTrajectoryPath(points), [points]);

  useEffect(() => {
    const ratios = new Map<string, number>();
    const ids = items.map((item) => item.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) ratios.set(entry.target.id, entry.intersectionRatio);
          else ratios.delete(entry.target.id);
        }
        if (window.scrollY < 80) {
          setActiveId((prev) => (prev === 'home' ? prev : 'home'));
          return;
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60) {
          setActiveId((prev) => (prev === 'contact' ? prev : 'contact'));
          return;
        }
        let best = '';
        let bestVal = -1;
        for (const id of ids) {
          const val = ratios.get(id);
          if (val !== undefined && val > bestVal) {
            bestVal = val;
            best = id;
          }
        }
        if (best) setActiveId((prev) => (prev === best ? prev : best));
      },
      { rootMargin: '-20% 0px -52% 0px', threshold: [0, 0.2, 0.45] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    const el = pathRef.current;
    if (!el) return;
    let totalLen = 0;
    try {
      totalLen = el.getTotalLength();
    } catch {
      totalLen = 0;
    }

    const update = (raw: number) => {
      const p = Math.max(0, Math.min(1, raw));
      if (flRef.current) {
        const fl = Math.round(p * 380)
          .toString()
          .padStart(3, '0');
        flRef.current.textContent = `FL ${fl}`;
      }
      if (!aircraftRef.current || totalLen <= 0) return;
      const dist = p * totalLen;
      const pt = el.getPointAtLength(dist);
      const ahead = el.getPointAtLength(Math.min(totalLen, dist + 2.5));
      const behind = el.getPointAtLength(Math.max(0, dist - 2.5));
      const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
      aircraftRef.current.setAttribute(
        'transform',
        `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${angle.toFixed(2)})`
      );
    };

    update(smoothProgress.get());
    return smoothProgress.on('change', update);
  }, [smoothProgress, pathD]);

  const normalizedActive = activeId === 'soft-skills' ? 'skills' : activeId;
  const activeIndex = Math.max(
    0,
    items.findIndex((i) => i.id === normalizedActive)
  );

  const jumpTo = (id: string) => {
    if (id === 'soft-skills') {
      onNavigateSkillTab?.('soft');
      setActiveId('skills');
    } else {
      setActiveId(id);
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  return (
    <aside
      aria-label={lang === 'ar' ? 'مسار الرحلة عبر الأقسام' : 'Flight trajectory navigation'}
      className="pointer-events-none fixed end-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center 2xl:end-5 xl:flex"
    >
      <div className="pointer-events-auto relative flex flex-col items-center gap-2 px-1.5 py-2">
        <span
          ref={flRef}
          dir="ltr"
          className="font-mono text-[9px] font-semibold tracking-wider tabular-nums text-[var(--accent-secondary)]"
        >
          FL 000
        </span>

        <div className="relative h-[420px] w-14">
          <svg viewBox={`0 0 ${RAIL_W} ${RAIL_H}`} className="h-full w-full overflow-visible" fill="none">
            <defs>
              <linearGradient
                id="flight-rail-grad"
                x1="32"
                y1="0"
                x2="32"
                y2={RAIL_H}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="var(--accent-secondary)" />
                <stop offset="50%" stopColor="var(--accent-main)" />
                <stop offset="100%" stopColor="var(--accent-secondary)" />
              </linearGradient>
            </defs>
            <path
              d={pathD}
              stroke="var(--border-strong)"
              strokeOpacity="0.75"
              strokeWidth="1.25"
              strokeDasharray="3 5"
            />
            <motion.path
              ref={pathRef}
              d={pathD}
              stroke="url(#flight-rail-grad)"
              strokeWidth="2.1"
              strokeLinecap="round"
              initial={reduced ? { pathLength: 1 } : undefined}
              style={reduced ? undefined : { pathLength: smoothProgress }}
              className="drop-shadow-[0_0_6px_var(--accent-glow)]"
            />

            {items.map((item, idx) => {
              const pt = points[idx];
              const isCurrent = normalizedActive === item.id;
              const passed = idx <= activeIndex;
              return (
                <g key={item.id}>
                  {isCurrent && !reduced && (
                    <motion.circle
                      cx={pt.x}
                      cy={pt.y}
                      r={7}
                      stroke="var(--accent-secondary)"
                      strokeWidth="1"
                      initial={{ scale: 0.5, opacity: 0.9 }}
                      animate={{ scale: 1.9, opacity: 0 }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                      style={{ originX: `${pt.x}px`, originY: `${pt.y}px` }}
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isCurrent ? 4.2 : passed ? 2.8 : 2.2}
                    fill={
                      isCurrent
                        ? 'var(--accent-secondary)'
                        : passed
                          ? 'var(--accent-main)'
                          : 'var(--bg-main)'
                    }
                    stroke="var(--accent-secondary)"
                    strokeOpacity={isCurrent || passed ? 1 : 0.68}
                    strokeWidth={isCurrent ? 1.6 : 1.15}
                  />
                </g>
              );
            })}

            {!reduced && (
              <g
                ref={aircraftRef}
                transform={`translate(${points[0]?.x ?? 32}, ${RAIL_PAD}) rotate(90)`}
                className="drop-shadow-[0_0_10px_var(--accent-glow)]"
              >
                <path
                  d="M 13.2 0 C 11.2 -1.35 8.1 -1.75 4.2 -1.75 C 0.8 -4.4 -1.6 -7.8 -4.2 -10.8 C -5.1 -11 -5.8 -10.6 -5.5 -9.8 C -3.8 -6.6 -2.2 -3.8 -1.8 -1.8 L -7.6 -1.4 C -9.1 -3.0 -10.6 -4.6 -12.1 -5.5 L -13.0 -5.2 C -12.0 -3.2 -11.0 -1.6 -10.4 0 C -11.0 1.6 -12.0 3.2 -13.0 5.2 L -12.1 5.5 C -10.6 4.6 -9.1 3.0 -7.6 1.4 L -1.8 1.8 C -2.2 3.8 -3.8 6.6 -5.5 9.8 C -5.8 10.6 -5.1 11 -4.2 10.8 C -1.6 7.8 0.8 4.4 4.2 1.75 C 8.1 1.75 11.2 1.35 13.2 0 Z"
                  fill="var(--text-primary)"
                  stroke="var(--accent-secondary)"
                  strokeWidth="0.95"
                  strokeLinejoin="round"
                />
                <path
                  d="M 5.6 0 L -8.0 0 M 8.0 -0.65 C 9.2 -0.42 10.0 -0.2 10.4 0 C 10.0 0.2 9.2 0.42 8.0 0.65 Z"
                  stroke="var(--accent-secondary)"
                  strokeOpacity="0.9"
                  strokeWidth="0.85"
                  strokeLinecap="round"
                />
              </g>
            )}
          </svg>

          {items.map((item, idx) => {
            const pt = points[idx];
            const isCurrent = normalizedActive === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpTo(item.id)}
                aria-label={item.label}
                aria-current={isCurrent ? 'location' : undefined}
                style={{
                  left: `${(pt.x / RAIL_W) * 100}%`,
                  top: `${(pt.y / RAIL_H) * 100}%`,
                }}
                className="group absolute z-10 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
              >
                <span className="pointer-events-none absolute end-7 whitespace-nowrap rounded-full bg-[var(--bg-card)]/90 px-3 py-1 font-mono text-[10px] font-medium text-[var(--text-primary)] opacity-0 shadow-[0_8px_20px_-6px_var(--accent-glow)] backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <span
          dir="ltr"
          className="font-mono text-[9px] font-medium tabular-nums text-[var(--text-muted)]"
        >
          {String(activeIndex + 1).padStart(2, '0')}/{String(items.length).padStart(2, '0')}
        </span>
      </div>
    </aside>
  );
}
