import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import {
  ArrowUp,
  BarChart3,
  BookOpen,
  Code2,
  Cpu,
  Database,
  FileCode2,
  LineChart,
  Plane,
  Radar,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { ASSETS } from '../data/portfolioData';
import { usePreferences } from '../context/PreferencesContext';

export function useIsDesktop(breakpoint = 1024): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia(`(min-width: ${breakpoint}px)`);
    const update = () => setMatches(mql.matches);
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, [breakpoint]);

  return matches;
}

export function useInteractive3D() {
  const reduced = useReducedMotion();
  const isDesktop = useIsDesktop(1024);
  const [finePointer, setFinePointer] = useState(false);
  const [lowEnd, setLowEnd] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(pointer: fine)');
    const update = () => setFinePointer(mql.matches);
    update();
    mql.addEventListener('change', update);
    const cores = navigator.hardwareConcurrency ?? 4;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (cores <= 2 || conn?.saveData) setLowEnd(true);
    return () => mql.removeEventListener('change', update);
  }, []);

  return {
    reduced: !!reduced,
    isDesktop,
    finePointer,
    canInteractive3D: isDesktop && finePointer && !reduced && !lowEnd,
  };
}

export function BrandLogo({
  className = 'h-11 w-11',
  variant = 'auto',
}: {
  className?: string;
  variant?: 'auto' | 'dark-bg' | 'light-bg';
}) {
  const { theme } = usePreferences();
  const [failed, setFailed] = useState(false);

  const useDarkInk = variant === 'light-bg' || (variant === 'auto' && theme === 'light');

  if (failed) {
    return (
      <span
        aria-label="Samia Hassan logo"
        className={`inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--accent-main)]/20 text-xs font-bold text-[var(--accent-secondary)] ${className}`}
      >
        SH
      </span>
    );
  }

  return (
    <picture className={`inline-flex shrink-0 items-center justify-center ${className}`}>
      {!useDarkInk && <source srcSet={ASSETS.approvedLogoWebp} type="image/webp" />}
      <img
        src={useDarkInk ? ASSETS.approvedLogoDarkPng : ASSETS.approvedLogoPng}
        alt="Samia Hassan logo"
        fetchPriority="high"
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        onError={() => setFailed(true)}
        className="h-full w-full aspect-square object-contain text-transparent select-none"
      />
    </picture>
  );
}

export function HighlightDurationText({ text }: { text: string }) {
  const parts = text.split(/(120\s*(?:hours?|h)|120\s*ساعة)/gi);
  return (
    <>
      {parts.map((part, idx) =>
        /^(120\s*(?:hours?|h)|120\s*ساعة)$/i.test(part) ? (
          <span key={`${part}-${idx}`} className="font-semibold text-[var(--accent-secondary)]">
            {part}
          </span>
        ) : (
          <span key={`${part}-${idx}`}>{part}</span>
        )
      )}
    </>
  );
}

export function MagneticWrap({
  children,
  className = '',
  strength = 0.24,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { canInteractive3D } = useInteractive3D();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 280, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 280, damping: 18, mass: 0.4 });

  return (
    <motion.div
      ref={ref}
      onPointerMove={(e) => {
        if (!canInteractive3D || !ref.current || e.pointerType !== 'mouse') return;
        const rect = ref.current.getBoundingClientRect();
        x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
        y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={canInteractive3D ? { x: sx, y: sy } : undefined}
      className={`inline-block will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function TiltCard3D({
  children,
  className = '',
  maxTilt = 4.2,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const { canInteractive3D } = useInteractive3D();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const lift = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 220, damping: 22 });
  const sry = useSpring(ry, { stiffness: 220, damping: 22 });
  const slift = useSpring(lift, { stiffness: 240, damping: 24 });

  return (
    <motion.div
      ref={ref}
      data-interactive-card="true"
      onPointerMove={(e) => {
        if (!canInteractive3D || !ref.current || e.pointerType !== 'mouse') return;
        const rect = ref.current.getBoundingClientRect();
        const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        ry.set((px - 0.5) * maxTilt * 2);
        rx.set((0.5 - py) * maxTilt * 2);
        lift.set(-3);
        if (glowRef.current) {
          glowRef.current.style.opacity = '1';
          glowRef.current.style.background = `radial-gradient(340px circle at ${px * 100}% ${py * 100}%, rgba(216,170,184,0.16), rgba(169,111,130,0.06) 40%, transparent 70%)`;
        }
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
        lift.set(0);
        if (glowRef.current) {
          glowRef.current.style.opacity = '0';
        }
      }}
      style={
        canInteractive3D
          ? {
              rotateX: srx,
              rotateY: sry,
              y: slift,
              transformPerspective: 1050,
            }
          : undefined
      }
      className={`relative will-change-transform ${className}`}
    >
      {canInteractive3D && (
        <div
          ref={glowRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-10 rounded-2xl transition-opacity duration-200"
        />
      )}
      {children}
    </motion.div>
  );
}

interface RippleItem {
  id: number;
  x: number;
  y: number;
}

export function RippleSurface({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const reduced = useReducedMotion();

  const handlePointerDown = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (reduced) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const id = Date.now() + Math.random();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setRipples((prev) => [...prev.slice(-2), { id, x, y }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    },
    [reduced]
  );

  return (
    <div onPointerDown={handlePointerDown} className={`relative overflow-hidden ${className}`}>
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          style={{ left: r.x, top: r.y }}
          className="animate-ripple-burst pointer-events-none absolute h-14 w-14 rounded-full bg-[var(--accent-secondary)]/35"
        />
      ))}
    </div>
  );
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·×';

export function ScrambleText({
  text,
  className = '',
  hoverReplay = false,
}: {
  text: string;
  className?: string;
  hoverReplay?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);

  const play = useCallback(() => {
    if (reduced) {
      setDisplay(text);
      return;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }
    let step = 0;
    const totalSteps = Math.max(14, Math.round(text.length * 1.4));
    timerRef.current = window.setInterval(() => {
      step += 1;
      const resolvedCount = Math.floor((step / totalSteps) * text.length);
      const next = text
        .split('')
        .map((ch, idx) =>
          ch === ' ' || ch === '.' || ch === '×' || idx < resolvedCount
            ? ch
            : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
        )
        .join('');
      setDisplay(next);
      if (step >= totalSteps) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setDisplay(text);
      }
    }, 30);
  }, [text, reduced]);

  useEffect(() => {
    play();
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, [play]);

  return (
    <span
      ref={ref}
      onMouseEnter={hoverReplay ? () => play() : undefined}
      className={className}
    >
      {display}
    </span>
  );
}

export function ScrollKineticCard({
  children,
  className = '',
  variant = 'precision-flow',
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  variant?:
    | 'editorial-card'
    | 'network-node'
    | 'showcase-stage'
    | 'project-card'
    | 'project-card-left'
    | 'project-card-right'
    | 'precision-flow'
    | 'precision-left'
    | 'precision-right'
    | 'milestone-reveal'
    | 'finale-card'
    | 'finale-form';
  delayMs?: number;
  tiltX?: number;
  tiltY?: number;
  slideX?: number;
  riseY?: number;
  sheen?: boolean;
}) {
  return (
    <div
      data-cu-reveal={variant}
      style={delayMs > 0 ? ({ '--cu-delay': `${delayMs}ms` } as React.CSSProperties) : undefined}
      className={`relative ${className}`}
    >
      {children}
    </div>
  );
}

export function ParallaxMediaFrame({
  children,
  className = '',
  roundedClass = 'rounded-xl',
  parallaxSpeed = 0.045,
}: {
  children: ReactNode;
  className?: string;
  roundedClass?: string;
  parallaxSpeed?: number;
}) {
  return (
    <div className={`relative overflow-hidden ${roundedClass} ${className}`}>
      <div
        data-cu-reveal="clip-curtain"
        data-cu-once="true"
        className="absolute inset-0 overflow-hidden"
      >
        <div
          data-cu-parallax={String(parallaxSpeed)}
          className="absolute inset-x-0 -top-[4%] h-[108%] w-full will-change-transform"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export function SectionHeading({
  index,
  label,
  title,
  subtitle,
}: {
  index: string;
  label: string;
  title: string;
  subtitle?: string;
}) {
  const { isRtl } = usePreferences();

  return (
    <div className="mb-7 max-w-3xl sm:mb-8">
      <p
        data-cu-reveal="editorial-line"
        className="font-mono text-xs font-medium tracking-[0.16em] text-[var(--accent-secondary)] uppercase"
      >
        {index}. {label}
      </p>
      <div className="relative inline-block">
        <h2
          data-cu-reveal="editorial-mask"
          style={{ '--cu-delay': '60ms' } as React.CSSProperties}
          className="mt-1.5 font-display text-2xl font-bold tracking-tight text-balance text-[var(--text-primary)] sm:text-3xl lg:text-[2.15rem]"
        >
          {title}
        </h2>
        <div className="relative mt-2.5 h-[2px] w-28 overflow-visible">
          <span
            aria-hidden="true"
            data-cu-reveal="line-draw"
            style={{ '--cu-delay': '130ms' } as React.CSSProperties}
            className={`block h-full w-full rounded-full bg-gradient-to-r from-[var(--accent-secondary)] via-[var(--lavender-accent)] to-transparent shadow-[0_0_12px_var(--accent-glow)] ${
              isRtl ? 'origin-right' : 'origin-left'
            }`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -end-0.5 h-1.5 w-1.5 -translate-y-1/2 rotate-45 bg-[#FFF2F7] shadow-[0_0_10px_2px_var(--lavender-accent)]"
          />
        </div>
      </div>
      {subtitle && (
        <p
          data-cu-reveal="editorial-line"
          style={{ '--cu-delay': '150ms' } as React.CSSProperties}
          className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base"
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

const DIVIDER_STREAMS = {
  en: {
    'flight-arc': [
      'AERODYNAMIC STABILITY',
      'FLIGHT ENVELOPE TELEMETRY',
      'PYTHON & SCIKIT-LEARN',
      'LONGITUDINAL TRIM',
    ],
    'node-telemetry': [
      'EXPLORATORY DATA ANALYSIS',
      'FEATURE ENGINEERING',
      'PREDICTIVE MODELING',
      'SUPERVISED PIPELINES',
    ],
    'contour-wave': [
      'MODEL CALIBRATION',
      'STATISTICAL DIAGNOSTICS',
      'CLEAN DATA ARCHITECTURE',
      'APPLIED MACHINE LEARNING',
    ],
    'radar-horizon': [
      'AVIATION INTELLIGENCE',
      'DECISION PRECISION',
      'TELEMETRY ANALYTICS',
      'AIRWORTHINESS DATA',
    ],
    'approach-vector': [
      'FINAL APPROACH VECTOR',
      'PRODUCTION READINESS',
      'RUNWAY ALIGNMENT',
      'COLLABORATION READY',
    ],
  },
  ar: {
    'flight-arc': ['اتزان الطيران', 'قياسات الأداء الجوي', 'تحليل البيانات', 'النمذجة الهندسية'],
    'node-telemetry': ['التحليل الاستكشافي', 'هندسة الخصائص', 'النماذج التنبؤية', 'تعلم الآلة'],
    'contour-wave': ['معايرة النماذج', 'الإحصاء التطبيقي', 'تنظيف البيانات', 'الذكاء الاصطناعي'],
    'radar-horizon': ['ذكاء الطيران', 'دقة القرار', 'تحليلات القياس', 'بيانات الطائرات'],
    'approach-vector': ['مسار الاقتراب النهائي', 'جاهزية التنفيذ', 'دقة التحليل', 'تواصل مباشر'],
  },
} as const;

export function SectionDivider({
  variant = 'flight-arc',
}: {
  variant?: 'flight-arc' | 'node-telemetry' | 'contour-wave' | 'radar-horizon' | 'approach-vector';
}) {
  const { lang, isRtl } = usePreferences();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const dirSign = isRtl ? -1 : 1;
  const trackX = useTransform(smooth, [0, 1], [-88 * dirSign, 88 * dirSign]);
  const flareX = useTransform(smooth, [0, 1], ['-18%', '118%']);
  const diamondRotate = useTransform(smooth, [0, 1], [45, 225]);
  const waveShiftX = useTransform(smooth, [0, 1], [-48 * dirSign, 48 * dirSign]);

  const labels = DIVIDER_STREAMS[lang === 'ar' ? 'ar' : 'en'][variant];

  if (variant === 'contour-wave') {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none relative mx-auto flex h-14 w-full max-w-6xl items-center justify-center overflow-hidden px-4 sm:h-16"
      >
        <div
          data-cu-parallax="-0.06"
          className="absolute inset-x-16 h-6 rounded-full bg-[radial-gradient(ellipse_at_center,var(--lavender-glow)_0%,transparent_72%)] opacity-60 blur-lg will-change-transform"
        />
        <motion.svg
          viewBox="0 0 960 44"
          fill="none"
          style={reduced ? undefined : { x: waveShiftX }}
          className="relative h-full w-[112%] max-w-none opacity-80 will-change-transform"
          preserveAspectRatio="none"
        >
          <path
            d="M0 24 C180 8, 320 38, 480 22 C640 8, 780 38, 960 18"
            stroke="var(--accent-secondary)"
            strokeOpacity="0.48"
            strokeWidth="1.2"
            strokeDasharray="5 5"
          />
          <circle cx="480" cy="22" r="3.2" fill="var(--lavender-accent)" fillOpacity="0.9" />
        </motion.svg>
        <motion.div
          style={reduced ? undefined : { x: trackX }}
          className="absolute flex items-center gap-4 whitespace-nowrap font-mono text-[9.5px] font-medium tracking-[0.2em] text-[var(--text-subtle)]/75 uppercase will-change-transform"
        >
          {labels.map((item, idx) => (
            <span key={item} className="inline-flex items-center gap-4">
              <span>{item}</span>
              {idx < labels.length - 1 && (
                <span className="h-1 w-1 rotate-45 bg-[var(--accent-secondary)]/65" />
              )}
            </span>
          ))}
        </motion.div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative mx-auto flex h-14 w-full max-w-6xl flex-col items-center justify-center gap-1.5 overflow-hidden px-4 sm:h-16"
    >
      <div
        data-cu-parallax="0.06"
        className="absolute inset-x-24 h-6 rounded-full bg-[radial-gradient(ellipse_at_center,var(--accent-glow)_0%,var(--lavender-glow)_48%,transparent_75%)] opacity-55 blur-lg will-change-transform"
      />
      <div className="relative flex w-full items-center justify-center">
        <div
          data-cu-reveal="line-draw"
          className="h-px w-full origin-center bg-gradient-to-r from-transparent via-[var(--accent-secondary)]/45 via-50% to-transparent"
        />
        {!reduced && (
          <motion.div
            style={{ left: flareX }}
            className="absolute top-1/2 h-[2px] w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-[var(--lavender-accent)] to-transparent opacity-80 blur-[0.5px] will-change-transform"
          />
        )}
        <motion.span
          style={reduced ? { transform: 'rotate(45deg)' } : { rotate: diamondRotate }}
          className="absolute h-2.5 w-2.5 border border-[var(--lavender-accent)]/85 bg-[var(--bg-main)] shadow-[0_0_12px_var(--lavender-glow)] will-change-transform"
        />
      </div>

      <motion.div
        style={reduced ? undefined : { x: trackX }}
        className="flex items-center gap-4 whitespace-nowrap font-mono text-[9.5px] font-medium tracking-[0.22em] text-[var(--text-subtle)]/75 uppercase will-change-transform"
      >
        {labels.map((item, idx) => (
          <span key={item} className="inline-flex items-center gap-4">
            <span>{item}</span>
            {idx < labels.length - 1 && (
              <span className="h-1 w-1 rotate-45 bg-[var(--accent-secondary)]/60" />
            )}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function TechIcon({ name }: { name: string }) {
  const key = name.toLowerCase();
  if (key.includes('python')) return <Code2 className="h-3.5 w-3.5" aria-hidden="true" />;
  if (key.includes('pandas') || key.includes('sql')) return <Database className="h-3.5 w-3.5" aria-hidden="true" />;
  if (key.includes('numpy') || key.includes('machine') || key.includes('scikit'))
    return <Cpu className="h-3.5 w-3.5" aria-hidden="true" />;
  if (key.includes('matplotlib') || key.includes('seaborn') || key.includes('visual'))
    return <LineChart className="h-3.5 w-3.5" aria-hidden="true" />;
  if (key.includes('eda')) return <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />;
  if (key.includes('aviation')) return <Plane className="h-3.5 w-3.5" aria-hidden="true" />;
  if (key.includes('jupyter') || key.includes('colab')) return <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />;
  if (key.includes('fastapi')) return <Zap className="h-3.5 w-3.5" aria-hidden="true" />;
  if (key.includes('ai')) return <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />;
  return <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />;
}

export function ToolGridIcon({ toolId }: { toolId: string }) {
  switch (toolId) {
    case 'scikit-learn':
      return <Cpu className="h-5 w-5" aria-hidden="true" />;
    case 'pandas':
    case 'sql':
      return <Database className="h-5 w-5" aria-hidden="true" />;
    case 'numpy':
      return <Radar className="h-5 w-5" aria-hidden="true" />;
    case 'matplotlib':
      return <LineChart className="h-5 w-5" aria-hidden="true" />;
    case 'seaborn':
      return <BarChart3 className="h-5 w-5" aria-hidden="true" />;
    case 'fastapi':
      return <Zap className="h-5 w-5" aria-hidden="true" />;
    case 'jupyter':
    case 'colab':
      return <BookOpen className="h-5 w-5" aria-hidden="true" />;
    default:
      return <Terminal className="h-5 w-5" aria-hidden="true" />;
  }
}

const FLIGHT_PATH_D = 'M 54 78 C 16 215, 118 355, 58 515 C 18 640, 108 755, 62 872';

export function GlobalFlightPath() {
  const { reduced, isDesktop } = useInteractive3D();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });
  const activePathRef = useRef<SVGPathElement>(null);
  const beaconRef = useRef<HTMLDivElement>(null);
  const craftRef = useRef<HTMLDivElement>(null);
  const lengthRef = useRef(0);

  const updateAlongPath = useCallback((progress: number) => {
    const pathEl = activePathRef.current;
    if (!pathEl) return;
    if (!lengthRef.current) {
      lengthRef.current = pathEl.getTotalLength();
      pathEl.style.strokeDasharray = `${lengthRef.current}`;
    }
    const len = lengthRef.current;
    const clamped = Math.max(0.015, Math.min(1, progress));
    pathEl.style.strokeDashoffset = `${len * (1 - clamped)}`;

    if (len > 0) {
      const dist = len * clamped;
      const pt = pathEl.getPointAtLength(dist);
      const ahead = pathEl.getPointAtLength(Math.min(len, dist + 6));
      const behind = pathEl.getPointAtLength(Math.max(0, dist - 6));
      const tangentDeg = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
      const bankDeg = Math.sin(clamped * Math.PI * 3.2) * 18;
      const pitchDeg = Math.cos(clamped * Math.PI * 2) * 12;

      const xPct = `${(pt.x / 1440) * 100}%`;
      const yPct = `${(pt.y / 900) * 100}%`;

      if (beaconRef.current) {
        beaconRef.current.style.left = xPct;
        beaconRef.current.style.top = yPct;
        beaconRef.current.style.opacity = '1';
      }

      if (craftRef.current) {
        craftRef.current.style.left = xPct;
        craftRef.current.style.top = yPct;
        craftRef.current.style.opacity = clamped > 0.03 ? '1' : '0';
        craftRef.current.style.transform = `translate3d(-50%, -50%, 0) rotate(${(tangentDeg + 90).toFixed(1)}deg) rotateY(${bankDeg.toFixed(1)}deg) rotateX(${pitchDeg.toFixed(1)}deg)`;
      }
    }
  }, []);

  useEffect(() => {
    if (reduced) return;
    updateAlongPath(smoothProgress.get());
  }, [reduced, smoothProgress, updateAlongPath]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (reduced) return;
    updateAlongPath(latest);
  });

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      style={{ perspective: '680px' }}
      className="pointer-events-none fixed inset-0 z-[15] overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
        className={`h-full w-full transition-opacity duration-300 ${
          isDesktop ? 'opacity-90' : 'opacity-45'
        }`}
      >
        <defs>
          <linearGradient id="global-flight-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.68" />
            <stop offset="50%" stopColor="var(--accent-main)" stopOpacity="0.98" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.88" />
          </linearGradient>
        </defs>

        <path
          d={FLIGHT_PATH_D}
          vectorEffect="non-scaling-stroke"
          stroke="var(--border-strong)"
          strokeOpacity="0.54"
          strokeWidth="1.3"
          strokeDasharray="4 7"
        />

        <path
          ref={activePathRef}
          d={FLIGHT_PATH_D}
          vectorEffect="non-scaling-stroke"
          stroke="url(#global-flight-grad)"
          strokeWidth={isDesktop ? '2.2' : '1.8'}
          strokeLinecap="round"
        />
      </svg>

      <div
        ref={beaconRef}
        style={{ opacity: 0, left: '3.75%', top: '8.6%' }}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
      >
        <span className="block h-7 w-7 rounded-full bg-[radial-gradient(circle,var(--accent-secondary)_0%,var(--accent-glow)_42%,transparent_72%)] opacity-85" />
      </div>

      {/* Lightweight 3D Wireframe Aircraft Fly-Through following path tangent & bank angle */}
      <div
        ref={craftRef}
        style={{
          opacity: 0,
          left: '3.75%',
          top: '8.6%',
          transformStyle: 'preserve-3d',
        }}
        className="pointer-events-none absolute h-8 w-8 will-change-transform sm:h-9 sm:w-9"
      >
        {/* Subtle engine wake light trail */}
        <div
          className="absolute top-[74%] left-1/2 h-8 w-2 -translate-x-1/2 rounded-full bg-gradient-to-b from-[var(--accent-secondary)]/75 via-[var(--accent-main)]/30 to-transparent blur-[1.5px]"
        />
        <span className="absolute top-[88%] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--accent-secondary)] shadow-[0_0_8px_var(--accent-secondary)]" />
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full drop-shadow-[0_0_10px_var(--accent-glow)]">
          {/* Sculpted ogive fuselage & swept crescent wings */}
          <path
            d="M32 4 C34.6 10 35.4 17 35.8 23.5 C43.5 28 52 33 58 37.5 C58.6 38.6 58.2 39.8 56.6 39.6 C49.5 38.2 42 36.2 35.6 35 L34.8 46.5 C39 49 43.2 51.8 45.8 54 C46.2 54.8 45.6 55.6 44.4 55.2 L34.2 51.4 L32 54.5 L29.8 51.4 L19.6 55.2 C18.4 55.6 17.8 54.8 18.2 54 C20.8 51.8 25 49 29.2 46.5 L28.4 35 C22 36.2 14.5 38.2 7.4 39.6 C5.8 39.8 5.4 38.6 6 37.5 C12 33 20.5 28 28.2 23.5 C28.6 17 29.4 10 32 4 Z"
            fill="rgba(169, 111, 130, 0.24)"
            stroke="var(--accent-secondary)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M32 6 L32 52 M15 37.5 C21 33 26.5 29.5 32 27.5 C37.5 29.5 43 33 49 37.5"
            stroke="var(--accent-main)"
            strokeOpacity="0.72"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <ellipse cx="32" cy="17.5" rx="1.6" ry="3.8" fill="var(--lavender-accent)" fillOpacity="0.88" />
        </svg>
      </div>
    </div>
  );
}

const HUD_STAGES = [
  { id: 'home', code: '01', en: 'HOME', ar: 'الرئيسية', coord: 'AVN · 01' },
  { id: 'about', code: '02', en: 'WHO I AM', ar: 'من أنا', coord: 'NAV · 02' },
  { id: 'education', code: '03', en: 'EDUCATION', ar: 'التعليم', coord: 'EDU · 03' },
  { id: 'skills', code: '04', en: 'SKILLS', ar: 'المهارات', coord: 'SYS · 04' },
  { id: 'experience', code: '05', en: 'EXPERIENCE', ar: 'الخبرة', coord: 'OPS · 05' },
  { id: 'services', code: '06', en: 'SERVICES', ar: 'الخدمات', coord: 'ARC · 06' },
  { id: 'projects', code: '07', en: 'PROJECTS', ar: 'المشاريع', coord: 'DAT · 07' },
  { id: 'achievements', code: '08', en: 'MILESTONES', ar: 'الإنجازات', coord: 'MLS · 08' },
  { id: 'contact', code: '09', en: 'RUNWAY', ar: 'التواصل', coord: 'FIN · 09' },
] as const;

export function AviationHudOverlay() {
  const { lang } = usePreferences();
  const { isDesktop, reduced } = useInteractive3D();
  const { scrollYProgress } = useScroll();
  const [stageIdx, setStageIdx] = useState(0);
  const [visible, setVisible] = useState(false);

  const pitchTilt = useTransform(scrollYProgress, [0, 0.5, 1], [-8, 0, 8]);

  useEffect(() => {
    if (!isDesktop || typeof window === 'undefined') return;

    const updateFromScroll = () => {
      const y = window.scrollY;
      setVisible(y > 220);

      const probeY = window.innerHeight * 0.36;
      let active = 0;
      for (let i = 0; i < HUD_STAGES.length; i += 1) {
        const el = document.getElementById(HUD_STAGES[i].id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          active = i;
        }
      }
      setStageIdx(active);
    };

    updateFromScroll();
    window.addEventListener('scroll', updateFromScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateFromScroll);
  }, [isDesktop]);

  if (!isDesktop || !visible) return null;
  const stage = HUD_STAGES[stageIdx] ?? HUD_STAGES[0];

  return (
    <aside
      aria-hidden="true"
      className="pointer-events-none fixed bottom-5 start-5 z-20 hidden select-none xl:flex"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/92 px-3.5 py-2.5 shadow-[var(--card-shadow)] backdrop-blur-md dark:border-[var(--border-subtle)]/75 dark:bg-[var(--bg-card)]/65">
        {/* Decorative sweep radar & attitude horizon motif */}
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)]/80 bg-[var(--bg-inset)]/85">
          <svg viewBox="0 0 40 40" fill="none" className="h-full w-full">
            <circle cx="20" cy="20" r="14" stroke="var(--accent-secondary)" strokeOpacity="0.45" strokeWidth="0.95" strokeDasharray="2 3" />
            <motion.line
              x1="7"
              y1="20"
              x2="33"
              y2="20"
              stroke="var(--accent-main)"
              strokeOpacity="0.7"
              strokeWidth="1"
              style={reduced ? undefined : { rotate: pitchTilt, originX: '20px', originY: '20px' }}
            />
            {!reduced && (
              <motion.line
                x1="20"
                y1="20"
                x2="20"
                y2="6"
                stroke="var(--accent-secondary)"
                strokeOpacity="0.75"
                strokeWidth="1.2"
                strokeLinecap="round"
                animate={{ rotate: 360 }}
                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                style={{ originX: '20px', originY: '20px' }}
              />
            )}
            <circle cx="20" cy="20" r="1.8" fill="var(--accent-secondary)" />
          </svg>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[9px] font-semibold tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
            <span>{stage.coord}</span>
            <span aria-hidden="true" className="text-[var(--accent-main)]">
              //
            </span>
            <span>AVN·AI</span>
          </div>
          <p className="mt-0.5 font-display text-xs font-bold tracking-wide text-[var(--text-primary)]">
            {lang === 'ar' ? stage.ar : stage.en}
          </p>
        </div>
      </div>
    </aside>
  );
}

export function BackToTopButton() {
  const { lang } = usePreferences();
  const reduced = useReducedMotion();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const shouldShow = window.scrollY > 560;
      setShow((prev) => (prev === shouldShow ? prev : shouldShow));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.88 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.9 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })}
          aria-label={lang === 'ar' ? 'العودة إلى الأعلى' : 'Back to top'}
          title={lang === 'ar' ? 'العودة إلى الأعلى' : 'Back to top'}
          className="group fixed bottom-5 end-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)]/85 text-[var(--accent-secondary)] shadow-[0_10px_28px_-10px_var(--accent-glow)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-secondary)] hover:bg-[var(--accent-strong)] hover:text-[#F5EEF0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] md:bottom-5 md:end-4 xl:end-24"
        >
          <ArrowUp
            className="h-4.5 w-4.5 transition-transform duration-200 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export function CursorSpotlight() {
  const { canInteractive3D } = useInteractive3D();
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canInteractive3D) return;
    let rafId: number | null = null;
    let nextX = -500;
    let nextY = -500;

    const commit = () => {
      rafId = null;
      if (spotRef.current) {
        spotRef.current.style.transform = `translate3d(${nextX - 210}px, ${nextY - 210}px, 0)`;
        spotRef.current.style.opacity = '1';
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      nextX = e.clientX;
      nextY = e.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(commit);
      }
    };

    const onLeave = () => {
      if (spotRef.current) {
        spotRef.current.style.opacity = '0';
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [canInteractive3D]);

  if (!canInteractive3D) return null;

  return (
    <div
      ref={spotRef}
      aria-hidden="true"
      style={{
        opacity: 0,
        background:
          'radial-gradient(circle, rgba(216,170,184,0.12) 0%, rgba(169,111,130,0.045) 42%, transparent 72%)',
      }}
      className="pointer-events-none fixed top-0 left-0 z-[16] h-[420px] w-[420px] rounded-full transition-opacity duration-300"
    />
  );
}

export function AmbientBackdrop() {
  const reduced = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 26, restDelta: 0.001 });
  const velocity = useVelocity(scrollY);
  const smoothVel = useSpring(velocity, { stiffness: 160, damping: 28 });

  const haloAX = useTransform(smoothProgress, [0, 0.5, 1], ['-6%', '12%', '-4%']);
  const haloAY = useTransform(smoothProgress, [0, 1], ['-4%', '28%']);
  const haloBX = useTransform(smoothProgress, [0, 0.5, 1], ['8%', '-12%', '6%']);
  const haloBY = useTransform(smoothProgress, [0, 1], ['14%', '-18%']);
  const velBoost = useTransform(smoothVel, [-1600, 0, 1600], [1.14, 1, 1.14]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <motion.div
        style={reduced ? undefined : { x: haloAX, y: haloAY, scale: velBoost }}
        className="absolute -top-40 -left-32 h-[440px] w-[440px] rounded-full bg-[var(--mesh-a)] opacity-60 blur-3xl will-change-transform dark:opacity-50"
      />
      <motion.div
        style={reduced ? undefined : { x: haloBX, y: haloBY, scale: velBoost }}
        className="absolute top-[30%] -right-32 h-[400px] w-[400px] rounded-full bg-[var(--mesh-b)] opacity-55 blur-3xl will-change-transform dark:opacity-45"
      />
    </div>
  );
}
