import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { UI_COPY } from '../data/portfolioData';
import type { SkillTabId } from '../types/portfolio';
import { BrandLogo, MagneticWrap } from './MotionPrimitives';

export function Navbar({
  onNavigateSkillTab,
}: {
  activeSkillTab?: SkillTabId;
  onNavigateSkillTab?: (tab: SkillTabId) => void;
}) {
  const { lang, isRtl, theme, toggleLang, toggleTheme } = usePreferences();
  const copy = UI_COPY[lang];
  const links = copy.nav.links;
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 18;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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
        if (window.scrollY < 80) {
          setActiveId('home');
          return;
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60) {
          setActiveId('contact');
          return;
        }
        let bestId = '';
        let bestRatio = -1;
        for (const id of ids) {
          const ratio = visibleRatios.get(id);
          if (ratio !== undefined && ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestId) setActiveId(bestId);
      },
      { rootMargin: '-18% 0px -55% 0px', threshold: [0, 0.15, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [links]);

  const normalizedActive = activeId === 'soft-skills' ? 'skills' : activeId;

  const navigateTo = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMenuOpen(false);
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
    <header className="pointer-events-none fixed inset-x-0 top-2.5 z-50 px-2.5 sm:px-4">
      <div
        className={`pointer-events-auto relative mx-auto max-w-[90rem] overflow-hidden rounded-full border transition-all duration-200 ${
          scrolled
            ? 'border-[var(--border-strong)] bg-[var(--nav-bg)] shadow-[0_12px_32px_-12px_var(--accent-glow)] backdrop-blur-xl'
            : 'border-[var(--border-subtle)] bg-[var(--nav-bg)]/95 shadow-[var(--card-shadow)] backdrop-blur-md'
        }`}
      >
        <div
          aria-hidden="true"
          dir="ltr"
          className="absolute inset-x-4 top-0 h-[2px] overflow-hidden rounded-full bg-transparent"
        >
          <motion.div
            style={{ scaleX }}
            className="h-full w-full origin-left bg-gradient-to-r from-[var(--accent-main)] to-[var(--accent-secondary)] will-change-transform"
          />
        </div>

        <div className="nav-font flex h-14 items-center justify-between gap-2.5 px-3 sm:h-[60px] sm:px-5 xl:grid xl:grid-cols-[auto_1fr_auto] xl:gap-4">
          <a
            href="#home"
            onClick={(e) => navigateTo(e, 'home')}
            aria-label={copy.brandName}
            className="flex shrink-0 items-center justify-self-start rounded-full p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
          >
            <BrandLogo className="h-10 w-10 shrink-0 transition-transform duration-200 hover:scale-105 sm:h-11 sm:w-11 xl:h-12 xl:w-12" />
          </a>

          <nav
            className="hidden items-center justify-center justify-self-center xl:flex xl:gap-1 2xl:gap-1.5"
            aria-label="Primary navigation"
          >
            {links.map((link) => {
              const isCurrent = normalizedActive === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => navigateTo(e, link.id)}
                  aria-current={isCurrent ? 'location' : undefined}
                  className={`relative shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13.5px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] 2xl:px-3 2xl:text-[14.5px] ${
                    isRtl ? 'tracking-normal' : 'tracking-[0.015em]'
                  } ${
                    isCurrent
                      ? 'bg-[var(--accent-main)]/15 text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-2.5 -bottom-0.5 h-[2px] rounded-full bg-[var(--accent-secondary)] transition-transform duration-200 ${
                      isRtl ? 'origin-right' : 'origin-left'
                    } ${isCurrent ? 'scale-x-100' : 'scale-x-0'}`}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center justify-self-end gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={copy.nav.langToggleLabel}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 text-[11.5px] font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] xl:px-3"
            >
              <Globe className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
              <span>{copy.nav.langBadge}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? copy.nav.themeToLight : copy.nav.themeToDark}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--accent-secondary)] transition-colors duration-150 hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <MagneticWrap strength={0.18}>
              <a
                href="#contact"
                onClick={(e) => navigateTo(e, 'contact')}
                aria-current={normalizedActive === 'contact' ? 'location' : undefined}
                className={`hidden h-8 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold text-[#F5EEF0] shadow-[0_6px_18px_-6px_var(--accent-glow)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:inline-flex xl:px-4 ${
                  isRtl ? 'tracking-normal' : 'tracking-[0.015em]'
                } ${
                  normalizedActive === 'contact'
                    ? 'bg-[var(--accent-main)] ring-1 ring-[var(--accent-secondary)]'
                    : 'bg-[var(--accent-strong)] hover:bg-[var(--accent-main)]'
                }`}
              >
                {copy.nav.cta}
              </a>
            </MagneticWrap>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? copy.nav.closeMenu : copy.nav.openMenu}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] xl:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Mobile navigation"
            className="nav-font pointer-events-auto mx-auto mt-2 max-w-[90rem] overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-main)]/98 p-3 shadow-[0_18px_42px_-12px_rgba(0,0,0,0.65)] backdrop-blur-xl xl:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {links.map((link) => {
                const isCurrent = normalizedActive === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => navigateTo(e, link.id)}
                    aria-current={isCurrent ? 'location' : undefined}
                    className={`flex min-h-[38px] items-center rounded-xl px-3 text-xs font-semibold transition-colors duration-150 sm:text-sm ${
                      isCurrent
                        ? 'bg-[var(--accent-main)]/18 text-[var(--accent-secondary)]'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
            <a
              href="#contact"
              onClick={(e) => navigateTo(e, 'contact')}
              className="mt-2.5 flex min-h-[38px] w-full items-center justify-center rounded-full bg-[var(--accent-strong)] px-4 py-2 text-xs font-semibold text-[#F5EEF0] transition-colors hover:bg-[var(--accent-main)] sm:hidden"
            >
              {copy.nav.cta}
            </a>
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
          setActiveId('home');
          return;
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60) {
          setActiveId('contact');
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
        if (best) setActiveId(best);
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
      <div className="pointer-events-auto relative flex flex-col items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/85 px-1.5 py-3 shadow-[0_14px_34px_-16px_var(--accent-glow)] backdrop-blur-md dark:border-[var(--border-subtle)]/70 dark:bg-[var(--bg-card)]/55 dark:shadow-[0_14px_34px_-16px_rgba(0,0,0,0.45)]">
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
              >
                <polygon
                  points="8,0 -4,-5.5 -2.2,0 -4,5.5"
                  fill="var(--text-primary)"
                  stroke="var(--accent-secondary)"
                  strokeWidth="1"
                  strokeLinejoin="round"
                  className="drop-shadow-[0_0_8px_var(--accent-glow)]"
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
                <span className="pointer-events-none absolute end-7 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)]/95 px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--text-primary)] opacity-0 shadow-md backdrop-blur-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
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
