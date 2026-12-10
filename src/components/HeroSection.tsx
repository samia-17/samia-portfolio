import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowUpRight, FileText } from 'lucide-react';
import { ASSETS, getProfile, UI_COPY } from '../data/portfolioData';
import { usePreferences } from '../context/PreferencesContext';
import {
  BrandLogo,
  MagneticWrap,
  RippleSurface,
  ScrambleText,
  useInteractive3D,
} from './MotionPrimitives';

const FIRST_NAME_CHARS = 'Samia'.split('');
const LAST_NAME_CHARS = 'Hassan'.split('');

const PORTRAIT_SLICES = [
  {
    id: 'crest',
    fromClip: 'inset(0% 50% 75% 50%)',
    toClip: 'inset(0% 0% 74% 0%)',
    initialTransform: { x: 0, y: -14 },
    delay: 0.65,
    duration: 0.56,
  },
  {
    id: 'left-wing',
    fromClip: 'inset(24.5% 100% 47.5% 0%)',
    toClip: 'inset(24.5% 49% 47% 0%)',
    initialTransform: { x: -20, y: 0 },
    delay: 0.92,
    duration: 0.56,
  },
  {
    id: 'right-wing',
    fromClip: 'inset(24.5% 0% 47.5% 100%)',
    toClip: 'inset(24.5% 0% 47% 49%)',
    initialTransform: { x: 20, y: 0 },
    delay: 1.12,
    duration: 0.56,
  },
  {
    id: 'torso-core',
    fromClip: 'inset(63% 38% 36% 38%)',
    toClip: 'inset(51.5% 0% 23% 0%)',
    initialTransform: { x: 0, y: 10 },
    delay: 1.38,
    duration: 0.58,
  },
  {
    id: 'lower-base',
    fromClip: 'inset(75.5% 0% 24.5% 0%)',
    toClip: 'inset(75.5% 0% 0% 0%)',
    initialTransform: { x: 0, y: 16 },
    delay: 1.66,
    duration: 0.58,
  },
] as const;

const PORTRAIT_ORBIT_DOTS = [
  { startX: -95, startY: -135, endX: -12, endY: -84, delay: 0.45 },
  { startX: 98, startY: -120, endX: 14, endY: -72, delay: 0.55 },
  { startX: -125, startY: -10, endX: -24, endY: -18, delay: 0.78 },
  { startX: 125, startY: 8, endX: 26, endY: -6, delay: 0.96 },
  { startX: -90, startY: 100, endX: -20, endY: 48, delay: 1.24 },
  { startX: 98, startY: 112, endX: 18, endY: 56, delay: 1.42 },
  { startX: 0, startY: -150, endX: 0, endY: -96, delay: 0.62 },
  { startX: 0, startY: 155, endX: 0, endY: 96, delay: 1.6 },
] as const;

function HeroBackgroundArcs({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.05 });
  const { reduced } = useInteractive3D();

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox="0 0 1200 640"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-85 dark:opacity-65"
      >
        <path
          d="M -60 470 Q 340 160 760 270 T 1260 110"
          stroke="var(--accent-main)"
          strokeOpacity="0.44"
          strokeWidth="1.25"
          strokeDasharray="6 8"
        />
        <path
          d="M -40 160 C 260 280, 640 80, 1240 340"
          stroke="var(--accent-secondary)"
          strokeOpacity="0.34"
          strokeWidth="1.15"
        />
        <g stroke="var(--accent-secondary)" strokeOpacity="0.36" strokeWidth="1.05">
          <line x1="110" y1="130" x2="250" y2="215" />
          <line x1="250" y1="215" x2="410" y2="145" />
          <line x1="190" y1="390" x2="250" y2="215" />
          <line x1="860" y1="120" x2="1010" y2="210" />
          <line x1="1010" y1="210" x2="1120" y2="140" />
          <line x1="920" y1="420" x2="1010" y2="210" />
          <line x1="920" y1="420" x2="1090" y2="495" />
        </g>
        {[
          { cx: 110, cy: 130, r: 2.2 },
          { cx: 250, cy: 215, r: 2.8 },
          { cx: 410, cy: 145, r: 2 },
          { cx: 190, cy: 390, r: 2.2 },
          { cx: 860, cy: 120, r: 2.2 },
          { cx: 1010, cy: 210, r: 3 },
          { cx: 1120, cy: 140, r: 2 },
          { cx: 920, cy: 420, r: 2.4 },
          { cx: 1090, cy: 495, r: 2 },
        ].map((dot, idx) => (
          <circle
            key={idx}
            cx={dot.cx}
            cy={dot.cy}
            r={dot.r}
            fill="var(--accent-secondary)"
            fillOpacity="0.72"
          />
        ))}
        {!reduced && inView && (
          <motion.circle
            r="3"
            fill="var(--accent-secondary)"
            initial={{ opacity: 0 }}
            animate={{
              cx: [40, 380, 760, 1140],
              cy: [425, 225, 270, 145],
              opacity: [0, 0.85, 0.85, 0],
            }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </svg>
    </div>
  );
}

function WireframeAircraft({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 120" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient
          id="aircraftWingGrad"
          x1="10"
          y1="20"
          x2="170"
          y2="100"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.94" />
          <stop offset="52%" stopColor="var(--accent-main)" stopOpacity="0.78" />
          <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.94" />
        </linearGradient>
      </defs>
      <path
        d="M90 10 L102 38 L166 76 L166 84 L104 68 L100 94 L124 108 L124 114 L90 104 L56 114 L56 108 L80 94 L76 68 L14 84 L14 76 L78 38 Z"
        stroke="url(#aircraftWingGrad)"
        strokeWidth="1.45"
        strokeLinejoin="round"
        fill="rgba(169, 111, 130, 0.14)"
      />
      <path
        d="M90 10 L90 104 M78 38 L90 48 L102 38 M38 78 L90 54 L142 78 M62 72 L90 66 L118 72 M78 94 L90 88 L102 94"
        stroke="var(--accent-secondary)"
        strokeOpacity="0.68"
        strokeWidth="1"
      />
      <circle cx="90" cy="30" r="2.2" fill="var(--accent-secondary)" />
      <circle cx="14" cy="79" r="2" fill="var(--accent-main)" />
      <circle cx="166" cy="79" r="2" fill="var(--accent-main)" />
      <circle cx="90" cy="104" r="1.8" fill="var(--accent-secondary)" />
    </svg>
  );
}

function TypewriterSubtitle({
  ready,
  titles,
  staticTitles,
}: {
  ready: boolean;
  titles: readonly string[];
  staticTitles: string;
}) {
  const { reduced } = useInteractive3D();
  const [state, setState] = useState<{
    titleIndex: number;
    charCount: number;
    phase: 'typing' | 'pausing' | 'deleting' | 'gap';
  }>({ titleIndex: 0, charCount: 0, phase: 'typing' });

  useEffect(() => {
    setState({ titleIndex: 0, charCount: 0, phase: 'typing' });
  }, [titles]);

  const current = titles[state.titleIndex % titles.length] ?? titles[0] ?? '';

  useEffect(() => {
    if (reduced || !ready) return;

    const delay =
      state.phase === 'typing'
        ? state.charCount < current.length
          ? 62
          : 2100
        : state.phase === 'pausing'
          ? 2100
          : state.phase === 'deleting' && state.charCount > 0
            ? 38
            : 260;

    const timer = window.setTimeout(() => {
      setState((prev) => {
        const word = titles[prev.titleIndex % titles.length] ?? titles[0] ?? '';
        if (prev.phase === 'typing') {
          const nextCount = prev.charCount + 1;
          return nextCount >= word.length
            ? { ...prev, charCount: word.length, phase: 'pausing' }
            : { ...prev, charCount: nextCount };
        }
        if (prev.phase === 'pausing') {
          return { ...prev, phase: 'deleting' };
        }
        if (prev.phase === 'deleting') {
          const nextCount = prev.charCount - 1;
          return nextCount <= 0
            ? { ...prev, charCount: 0, phase: 'gap' }
            : { ...prev, charCount: nextCount };
        }
        return {
          titleIndex: (prev.titleIndex + 1) % titles.length,
          charCount: 0,
          phase: 'typing',
        };
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [reduced, ready, state.phase, state.charCount, state.titleIndex, current, titles]);

  if (reduced) {
    return (
      <p className="mt-2.5 flex min-h-[1.85rem] w-full flex-wrap items-center justify-center font-display text-base font-semibold leading-normal tracking-[0.02em] text-[var(--accent-secondary)] sm:text-lg md:justify-start">
        {staticTitles}
      </p>
    );
  }

  const displayed = ready ? current.slice(0, state.charCount) : '';

  return (
    <p
      aria-live="polite"
      className="mt-2.5 flex min-h-[1.85rem] w-full flex-wrap items-center justify-center font-display text-base font-semibold leading-normal tracking-[0.02em] text-[var(--accent-secondary)] sm:text-lg md:justify-start"
    >
      <span className="inline-flex items-center whitespace-nowrap">
        <span>{displayed}</span>
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [1, 1, 0, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, times: [0, 0.49, 0.5, 1], ease: 'linear' }}
          className="ms-1 inline-block h-[1.15em] w-[2px] shrink-0 rounded-full bg-[var(--accent-secondary)]"
        />
      </span>
    </p>
  );
}

function HeroPortraitStage({
  ready,
  portraitFailed,
  onPortraitError,
  portraitAlt,
  fallbackName,
}: {
  ready: boolean;
  portraitFailed: boolean;
  onPortraitError: () => void;
  portraitAlt: string;
  fallbackName: string;
}) {
  const { reduced } = useInteractive3D();
  const [settled, setSettled] = useState(!!reduced);

  useEffect(() => {
    if (reduced) {
      setSettled(true);
      return;
    }
    if (!ready || settled) return;
    const timer = window.setTimeout(() => setSettled(true), 2320);
    return () => window.clearTimeout(timer);
  }, [ready, settled, reduced]);

  if (portraitFailed) {
    return (
      <div className="mx-auto flex aspect-[2/3] w-full max-w-[260px] flex-col items-center justify-center p-6 text-center sm:max-w-[285px]">
        <BrandLogo className="h-24 w-24" />
        <p className="mt-4 font-display text-sm font-semibold text-[var(--text-primary)]">
          {fallbackName}
        </p>
      </div>
    );
  }

  const maskStyle = {
    maskImage:
      'radial-gradient(ellipse 72% 64% at 50% 45%, #000 58%, rgba(0,0,0,0.72) 78%, transparent 98%)',
    WebkitMaskImage:
      'radial-gradient(ellipse 72% 64% at 50% 45%, #000 58%, rgba(0,0,0,0.72) 78%, transparent 98%)',
  };

  return (
    <div className="relative mx-auto aspect-[2/3] w-full max-w-[230px] sm:max-w-[265px] lg:max-w-[295px]">
      <picture className="relative z-10 block h-full w-full">
        <source srcSet={ASSETS.portraitWebp} type="image/webp" />
        <img
          src={ASSETS.portraitPng}
          alt={portraitAlt}
          width={832}
          height={1248}
          fetchPriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={onPortraitError}
          style={maskStyle}
          className={`h-full w-full object-contain select-none ${
            settled || reduced ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </picture>

      {!reduced && !settled && (
        <>
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 400 600"
            fill="none"
            initial={{ opacity: 0 }}
            animate={ready ? { opacity: [0, 0.95, 0.9, 0] } : { opacity: 0 }}
            transition={{ duration: 2.25, times: [0, 0.14, 0.8, 1], ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          >
            <motion.path
              d="M200 28 C258 28 302 74 302 138 C302 182 280 214 268 232 C322 258 352 326 356 420 C358 476 346 530 330 572 M200 28 C142 28 98 74 98 138 C98 182 120 214 132 232 C78 258 48 326 44 420 C42 476 54 530 70 572"
              stroke="var(--accent-secondary)"
              strokeOpacity="0.78"
              strokeWidth="1.25"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={ready ? { pathLength: 1 } : { pathLength: 0 }}
              transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.path
              d="M200 24 L200 576 M58 150 L342 150 M42 312 L358 312 M56 456 L344 456"
              stroke="var(--accent-main)"
              strokeOpacity="0.55"
              strokeWidth="0.9"
              strokeDasharray="4 6"
              initial={{ pathLength: 0 }}
              animate={ready ? { pathLength: 1 } : { pathLength: 0 }}
              transition={{ duration: 0.95, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.circle
              cx="200"
              cy="144"
              r="76"
              stroke="var(--accent-secondary)"
              strokeOpacity="0.52"
              strokeWidth="1"
              strokeDasharray="3 5"
              initial={{ pathLength: 0 }}
              animate={ready ? { pathLength: 1 } : { pathLength: 0 }}
              transition={{ duration: 0.85, delay: 0.22 }}
            />
          </motion.svg>

          <motion.div
            aria-hidden="true"
            initial={{ y: '-4%', opacity: 0 }}
            animate={ready ? { y: '102%', opacity: [0, 0.95, 0.9, 0] } : { opacity: 0 }}
            transition={{ duration: 1.65, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-x-4 top-0 z-30 h-[2px] bg-gradient-to-r from-transparent via-[var(--accent-secondary)] to-transparent shadow-[0_0_16px_3px_var(--accent-glow)]"
          />

          <motion.div
            aria-hidden="true"
            initial={{ x: '-95%', opacity: 0 }}
            animate={ready ? { x: '115%', opacity: [0, 0.82, 0] } : { opacity: 0 }}
            transition={{ duration: 0.95, delay: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-x-0 top-[28%] z-30 h-px -rotate-12 bg-gradient-to-r from-transparent via-[var(--accent-secondary)] to-transparent"
          />

          <motion.div
            aria-hidden="true"
            initial={{ x: '105%', opacity: 0 }}
            animate={ready ? { x: '-105%', opacity: [0, 0.78, 0] } : { opacity: 0 }}
            transition={{ duration: 0.95, delay: 1.28, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-x-0 top-[62%] z-30 h-px rotate-6 bg-gradient-to-r from-transparent via-[var(--accent-main)] to-transparent"
          />

          {PORTRAIT_ORBIT_DOTS.map((dot, idx) => (
            <motion.span
              key={idx}
              aria-hidden="true"
              initial={{ x: dot.startX, y: dot.startY, scale: 0.2, opacity: 0 }}
              animate={
                ready
                  ? { x: dot.endX, y: dot.endY, scale: [0.4, 1.35, 0], opacity: [0, 0.92, 0] }
                  : { opacity: 0 }
              }
              transition={{ duration: 0.95, delay: dot.delay, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute top-1/2 left-1/2 z-30 h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)]"
            />
          ))}

          {PORTRAIT_SLICES.map((slice) => (
            <motion.div
              key={slice.id}
              aria-hidden="true"
              initial={{
                clipPath: slice.fromClip,
                x: slice.initialTransform.x,
                y: slice.initialTransform.y,
                opacity: 0,
              }}
              animate={
                ready
                  ? { clipPath: slice.toClip, x: 0, y: 0, opacity: 1 }
                  : {
                      clipPath: slice.fromClip,
                      x: slice.initialTransform.x,
                      y: slice.initialTransform.y,
                      opacity: 0,
                    }
              }
              transition={{
                duration: slice.duration,
                delay: slice.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="pointer-events-none absolute inset-0 z-10 will-change-transform"
            >
              <picture className="block h-full w-full">
                <source srcSet={ASSETS.portraitWebp} type="image/webp" />
                <img
                  src={ASSETS.portraitPng}
                  alt=""
                  width={832}
                  height={1248}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  style={maskStyle}
                  className="h-full w-full object-contain select-none"
                />
              </picture>
            </motion.div>
          ))}
        </>
      )}

    </div>
  );
}

export function HeroSection({ ready = true }: { ready?: boolean }) {
  const { lang, isRtl } = usePreferences();
  const profile = getProfile(lang);
  const copy = UI_COPY[lang].hero;
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.05 });
  const { reduced, canInteractive3D } = useInteractive3D();
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [cvSoonVisible, setCvSoonVisible] = useState(false);

  useEffect(() => {
    if (!cvSoonVisible) return;
    const t = window.setTimeout(() => setCvSoonVisible(false), 3200);
    return () => window.clearTimeout(t);
  }, [cvSoonVisible]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 140, damping: 22, mass: 0.5 });
  const smy = useSpring(my, { stiffness: 140, damping: 22, mass: 0.5 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const portraitRotateX = useTransform(smy, [-1, 1], [3, -3]);
  const portraitRotateY = useTransform(smx, [-1, 1], [-4, 4]);
  const portraitX = useTransform(smx, [-1, 1], [-8, 8]);
  const craftShiftX = useTransform(smx, [-1, 1], [-14, 14]);
  const craftShiftY = useTransform(smy, [-1, 1], [-10, 10]);

  const portraitY = useTransform(smoothScroll, [0, 1], [0, 34]);
  const portraitScale = useTransform(smoothScroll, [0, 1], [1, 1.04]);
  const textY = useTransform(smoothScroll, [0, 1], [0, -26]);
  const textOpacity = useTransform(smoothScroll, [0, 0.82, 1], [1, 0.86, 0.45]);
  const craftScrollX = useTransform(smoothScroll, [0, 1], [0, 38]);
  const craftScrollY = useTransform(smoothScroll, [0, 1], [0, -32]);
  const backdropY = useTransform(smoothScroll, [0, 1], [0, -36]);

  return (
    <section
      ref={sectionRef}
      id="home"
      onPointerMove={(e) => {
        if (!canInteractive3D || e.pointerType !== 'mouse' || !sectionRef.current) return;
        const rect = sectionRef.current.getBoundingClientRect();
        mx.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
        my.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-section-main)] pt-24 pb-12 sm:pt-28 sm:pb-14 lg:pt-28 lg:pb-16"
    >
      <motion.div
        aria-hidden="true"
        style={reduced ? undefined : { y: backdropY }}
        className="bg-architectural-grid bg-aviation-mesh pointer-events-none absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_80%_75%_at_50%_45%,black_36%,transparent_92%)] will-change-transform"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_56%_at_72%_46%,rgba(226,184,200,0.28)_0%,rgba(216,170,184,0.12)_48%,transparent_76%)] dark:bg-[radial-gradient(ellipse_62%_56%_at_72%_46%,rgba(216,170,184,0.2)_0%,rgba(169,111,130,0.08)_48%,transparent_76%)]"
      />
      <motion.div
        aria-hidden="true"
        style={reduced ? undefined : { y: backdropY }}
        className="pointer-events-none absolute inset-0 opacity-75 will-change-transform"
      >
        <HeroBackgroundArcs />
      </motion.div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-[var(--bg-band-alt)]/65"
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-6 md:grid-cols-[1.18fr_0.82fr] lg:grid-cols-[1.22fr_0.78fr] lg:gap-10">
          <motion.div
            style={canInteractive3D ? { y: textY, opacity: textOpacity } : undefined}
            className="min-w-0 text-center md:text-start will-change-transform"
          >
            <motion.div
              initial={{ opacity: 0, x: isRtl ? 16 : -16 }}
              animate={ready ? { opacity: 1, x: 0 } : { opacity: 0, x: isRtl ? 16 : -16 }}
              transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center justify-center gap-2.5 md:justify-start"
            >
              <span className="hidden h-px w-7 bg-[var(--accent-main)] md:inline-block" />
              <p className="font-mono text-xs font-medium tracking-[0.2em] text-[var(--accent-secondary)] uppercase">
                {lang === 'ar' ? (
                  profile.heroKicker
                ) : (
                  <ScrambleText text={profile.heroKicker} hoverReplay />
                )}
              </p>
            </motion.div>

            <h1
              className={`mt-2.5 font-display text-[clamp(1.75rem,6.8vw,2.35rem)] font-extrabold text-[var(--text-primary)] sm:text-[clamp(2.1rem,3.8vw,2.75rem)] lg:text-[2.95rem] xl:text-[3.2rem] ${
                lang === 'ar' ? 'leading-[1.18]' : 'leading-[1.06] tracking-tight'
              }`}
            >
              {lang === 'ar' ? (
                <span className="inline-flex flex-nowrap items-baseline gap-x-[0.28em] whitespace-nowrap">
                  <motion.span
                    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
                    animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                    transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-block"
                  >
                    {profile.firstName}
                  </motion.span>
                  <motion.span
                    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
                    animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                    transition={{ duration: 0.58, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                    className="brand-gradient-text inline-block pb-1"
                  >
                    {profile.lastName}
                  </motion.span>
                </span>
              ) : (
                <span className="inline-flex flex-nowrap items-baseline gap-x-[0.26em] whitespace-nowrap">
                  <span className="inline-block">
                    {FIRST_NAME_CHARS.map((ch, idx) => (
                      <motion.span
                        key={`fn-${idx}`}
                        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 24, rotateX: -55 }}
                        animate={
                          ready
                            ? { opacity: 1, y: 0, rotateX: 0 }
                            : { opacity: 0, y: 24, rotateX: -55 }
                        }
                        transition={{
                          duration: reduced ? 0 : 0.52,
                          delay: reduced ? 0 : 0.045 * idx,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="inline-block"
                      >
                        {ch}
                      </motion.span>
                    ))}
                  </span>
                  <span className="inline-block">
                    {LAST_NAME_CHARS.map((ch, idx) => (
                      <motion.span
                        key={`ln-${idx}`}
                        initial={reduced ? { opacity: 1 } : { opacity: 0, y: -24, rotateX: 55 }}
                        animate={
                          ready
                            ? { opacity: 1, y: 0, rotateX: 0 }
                            : { opacity: 0, y: -24, rotateX: 55 }
                        }
                        transition={{
                          duration: reduced ? 0 : 0.56,
                          delay: reduced ? 0 : 0.14 + 0.035 * idx,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="brand-gradient-text inline-block pb-1"
                      >
                        {ch}
                      </motion.span>
                    ))}
                  </span>
                </span>
              )}
            </h1>

            <TypewriterSubtitle
              ready={ready}
              titles={copy.typewriterTitles}
              staticTitles={copy.staticTitles}
            />

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.5, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mt-3.5 max-w-[48ch] text-xs font-normal leading-relaxed text-[var(--text-muted)] sm:text-sm md:mx-0 md:text-base"
            >
              {profile.heroLead}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.45, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 flex flex-wrap items-center justify-center gap-3 md:justify-start"
            >
              <MagneticWrap>
                <RippleSurface className="rounded-full">
                  <a
                    href="#projects"
                    className="animate-sheen-hover group relative inline-flex min-h-[42px] shrink-0 items-center gap-2 overflow-hidden whitespace-nowrap rounded-full bg-[var(--accent-strong)] px-6 py-2.5 text-xs font-semibold text-[#F5EEF0] shadow-[0_10px_24px_-8px_var(--accent-glow)] transition-colors duration-200 hover:bg-[var(--accent-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:text-sm"
                  >
                    <span
                      aria-hidden="true"
                      className="sheen-bar pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[140%] bg-gradient-to-r from-transparent via-white/25 to-transparent"
                    />
                    <span className="relative z-10">{copy.viewWork}</span>
                    <ArrowUpRight className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:scale-x-[-1]" />
                  </a>
                </RippleSurface>
              </MagneticWrap>

              <MagneticWrap>
                <RippleSurface className="rounded-full">
                  {profile.cvUrl ? (
                    <a
                      href={profile.cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)]/85 px-6 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:text-sm"
                    >
                      <FileText className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
                      <span>{copy.cvLabel}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCvSoonVisible(true)}
                      className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)]/85 px-6 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:text-sm"
                    >
                      <FileText className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
                      <span>{copy.cvLabel}</span>
                    </button>
                  )}
                </RippleSurface>
              </MagneticWrap>
            </motion.div>

            {cvSoonVisible && !profile.cvUrl && (
              <p
                role="status"
                aria-live="polite"
                className="mt-3 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1 text-xs font-medium text-[var(--accent-secondary)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)]" aria-hidden="true" />
                <span>{copy.cvSoonNote}</span>
              </p>
            )}
          </motion.div>

          <div
            className="relative mx-auto flex w-full max-w-[270px] items-center justify-center md:max-w-none"
            style={{ perspective: '1050px' }}
          >
            <motion.div
              aria-hidden="true"
              style={canInteractive3D ? { x: craftScrollX, y: craftScrollY } : undefined}
              className="pointer-events-none absolute -top-3 end-0 z-20 w-24 sm:end-1 sm:w-28 lg:-top-2 lg:end-0 lg:w-32"
            >
              <motion.div
                style={
                  canInteractive3D
                    ? {
                        x: craftShiftX,
                        y: craftShiftY,
                        rotateX: portraitRotateX,
                        rotateY: portraitRotateY,
                        transformPerspective: 900,
                      }
                    : undefined
                }
                animate={!reduced && inView ? { y: [0, -7, 0], rotateZ: [-8, -3, -8] } : undefined}
                transition={
                  !reduced && inView
                    ? { duration: 6.2, repeat: Infinity, ease: 'easeInOut' }
                    : undefined
                }
                className="opacity-85 drop-shadow-[0_0_16px_var(--accent-glow)]"
              >
                <WireframeAircraft className="h-auto w-full" />
              </motion.div>
            </motion.div>
            <motion.div
              style={
                canInteractive3D
                  ? {
                      x: portraitX,
                      y: portraitY,
                      scale: portraitScale,
                      rotateX: portraitRotateX,
                      rotateY: portraitRotateY,
                      transformPerspective: 1000,
                    }
                  : undefined
              }
              className="relative z-10 w-full will-change-transform"
            >
              <HeroPortraitStage
                ready={ready}
                portraitFailed={portraitFailed}
                onPortraitError={() => setPortraitFailed(true)}
                portraitAlt={profile.illustratedPortraitAlt}
                fallbackName={profile.name}
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
