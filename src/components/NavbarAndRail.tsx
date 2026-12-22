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

function AirwayJetGlyph({
  className = '',
  isDark = true,
  uid = 'nav',
}: {
  className?: string;
  isDark?: boolean;
  uid?: string;
}) {
  const hullId = `airwayHull-${uid}`;
  const wingId = `airwayWing-${uid}`;
  const canopyId = `airwayCanopy-${uid}`;
  const plumeId = `airwayPlume-${uid}`;

  return (
    <svg
      viewBox="0 0 60 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={hullId} x1="6" y1="14" x2="58" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDark ? '#8F4C63' : '#5E2438'} />
          <stop offset="48%" stopColor={isDark ? '#F3D9E2' : '#A95D77'} />
          <stop offset="86%" stopColor={isDark ? '#FFFFFF' : '#733248'} />
          <stop offset="100%" stopColor={isDark ? '#D8AAB8' : '#4C1B2D'} />
        </linearGradient>
        <linearGradient id={wingId} x1="16" y1="2" x2="36" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDark ? '#C896A8' : '#7A354E'} />
          <stop offset="50%" stopColor={isDark ? '#FFF5F8' : '#C27A92'} />
          <stop offset="100%" stopColor={isDark ? '#C4B5FD' : '#6D2C43'} />
        </linearGradient>
        <linearGradient id={canopyId} x1="38" y1="12" x2="49" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#140B20" />
          <stop offset="100%" stopColor={isDark ? '#C4B5FD' : '#9D536C'} />
        </linearGradient>
        <linearGradient id={plumeId} x1="0" y1="14" x2="12" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDark ? '#C4B5FD' : '#9D536C'} stopOpacity="0" />
          <stop offset="100%" stopColor={isDark ? '#FFF5F8' : '#D8AAB8'} stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Supersonic Twin Engine Plumes */}
      <path d="M 1 11.4 L 13 10.6 L 13 12.2 Z" fill={`url(#${plumeId})`} />
      <path d="M 1 16.6 L 13 15.8 L 13 17.4 Z" fill={`url(#${plumeId})`} />

      {/* Swept Crescent Supercritical Delta Wings */}
      <path
        d="M 40 12.2 C 33 10.6, 26 5.8, 19.8 1.6 C 18.2 1.2, 16.8 1.5, 16.5 2.2 C 20.5 6.4, 24.5 9.8, 25.4 11.8 L 25.4 16.2 C 24.5 18.2, 20.5 21.6, 16.5 25.8 C 16.8 26.5, 18.2 26.8, 19.8 26.4 C 26 22.2, 33 17.4, 40 15.8 Z"
        fill={`url(#${wingId})`}
        stroke={isDark ? '#FFF7FA' : '#5E2438'}
        strokeOpacity="0.62"
        strokeWidth="0.65"
        strokeLinejoin="round"
      />

      {/* Sculpted Rear Horizontal Stabilizers */}
      <path
        d="M 15.5 12.4 C 12 10.2, 8.6 7.4, 6.2 6.0 L 4.4 6.2 C 6.2 8.8, 8.4 10.8, 9.8 12.6 L 9.8 15.4 C 8.4 17.2, 6.2 19.2, 4.4 21.8 L 6.2 22.0 C 8.6 20.6, 12 17.8, 15.5 15.6 Z"
        fill={isDark ? '#BC8CA0' : '#7C3850'}
      />

      {/* Area-Ruled Ogive Fuselage */}
      <path
        d="M 58.2 14 C 54.4 11.9, 48.2 11.1, 39.2 11.2 C 29.5 11.3, 18.4 11.6, 11.2 12.4 L 7.4 14 L 11.2 15.6 C 18.4 16.4, 29.5 16.7, 39.2 16.8 C 48.2 16.9, 54.4 16.1, 58.2 14 Z"
        fill={`url(#${hullId})`}
      />

      {/* Integrated Twin Nacelle Pods */}
      <rect
        x="12.5"
        y="9.9"
        width="7.2"
        height="2.1"
        rx="1.05"
        fill={isDark ? '#FFF5F8' : '#4C1B2D'}
      />
      <rect
        x="12.5"
        y="16.0"
        width="7.2"
        height="2.1"
        rx="1.05"
        fill={isDark ? '#FFF5F8' : '#4C1B2D'}
      />
      <circle cx="12.3" cy="10.95" r="1.2" fill={isDark ? '#C4B5FD' : '#E6C2CE'} />
      <circle cx="12.3" cy="17.05" r="1.2" fill={isDark ? '#C4B5FD' : '#E6C2CE'} />

      {/* Panoramic Cockpit Canopy & Dorsal Chrome Spine */}
      <path
        d="M 50.4 14 C 47.4 12.6, 43.2 12.5, 40.4 14 C 43.2 15.5, 47.4 15.4, 50.4 14 Z"
        fill={`url(#${canopyId})`}
      />
      <path
        d="M 48.2 13.4 C 46.2 12.9, 44.2 12.9, 42.6 13.3"
        stroke="#FFFFFF"
        strokeOpacity="0.8"
        strokeWidth="0.65"
        strokeLinecap="round"
      />
      <line
        x1="37.5"
        y1="14"
        x2="13.5"
        y2="14"
        stroke={isDark ? '#FFF7FA' : '#F8E7EE'}
        strokeOpacity="0.72"
        strokeWidth="0.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface WaypointMetrics {
  centers: number[];
  width: number;
  height: number;
}

interface ContrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  tone: 'rose' | 'lavender' | 'star';
}

interface RibbonPoint {
  x: number;
  y: number;
  age: number;
}

function NavbarFlightStage({
  metrics,
  activeIdx,
  hoveredIdx,
  isDark,
  isRtl,
  reduced,
  flightPulseKey,
}: {
  metrics: WaypointMetrics;
  activeIdx: number;
  hoveredIdx: number | null;
  isDark: boolean;
  isRtl: boolean;
  reduced: boolean;
  flightPulseKey: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jetWrapRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);

  const stateRef = useRef({
    metrics,
    activeIdx,
    hoveredIdx,
    isDark,
    isRtl,
    initialized: false,
    // Current kinematic state of the single sculpted aircraft
    jetX: 0,
    jetY: 48,
    facing: (isRtl ? -1 : 1) as 1 | -1,
    angleDeg: 0,
    // Active curved flight leg
    flying: false,
    startX: 0,
    targetX: 0,
    flightStartTime: 0,
    flightDuration: 620,
    lastTargetIdx: activeIdx,
    lastPulseKey: flightPulseKey,
    ribbon: [] as RibbonPoint[],
    sparks: [] as ContrailSpark[],
  });

  useEffect(() => {
    const s = stateRef.current;
    s.metrics = metrics;
    s.activeIdx = activeIdx;
    s.hoveredIdx = hoveredIdx;
    s.isDark = isDark;
    s.isRtl = isRtl;

    const centers = metrics.centers;
    if (centers.length === 0 || activeIdx < 0) return;

    const targetX = centers[activeIdx] ?? centers[0];
    const baseY = Math.max(46, metrics.height - 11);

    if (!s.initialized) {
      s.jetX = targetX;
      s.jetY = baseY;
      s.startX = targetX;
      s.targetX = targetX;
      s.facing = isRtl ? -1 : 1;
      s.lastTargetIdx = activeIdx;
      s.initialized = true;
      return;
    }

    const idxChanged = activeIdx !== s.lastTargetIdx;
    const pulseTriggered = flightPulseKey !== s.lastPulseKey;

    if (idxChanged || (pulseTriggered && Math.abs(targetX - s.jetX) > 2)) {
      s.lastTargetIdx = activeIdx;
      s.lastPulseKey = flightPulseKey;
      s.startX = s.jetX;
      s.targetX = targetX;
      const dist = Math.abs(targetX - s.startX);
      if (dist > 4) {
        s.facing = targetX >= s.startX ? 1 : -1;
        s.flying = true;
        s.flightStartTime = performance.now();
        s.flightDuration = Math.min(720, Math.max(460, 420 + dist * 0.42));
      } else {
        s.facing = isRtl ? -1 : 1;
      }
    } else if (pulseTriggered) {
      s.lastPulseKey = flightPulseKey;
    }
  }, [metrics, activeIdx, hoveredIdx, isDark, isRtl, flightPulseKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    if (reduced) {
      const s = stateRef.current;
      const targetX =
        s.metrics.centers[Math.max(0, s.activeIdx)] ?? s.metrics.centers[0] ?? 0;
      const baseY = Math.max(46, s.metrics.height - 11);
      if (jetWrapRef.current && s.metrics.centers.length > 0) {
        jetWrapRef.current.style.opacity = '1';
        jetWrapRef.current.style.transform = `translate3d(${targetX.toFixed(1)}px, ${baseY.toFixed(1)}px, 0) translate(-50%, -50%) scaleX(${s.isRtl ? -1 : 1})`;
      }
      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    let rafId = 0;

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      const s = stateRef.current;
      const { centers, width, height } = s.metrics;
      if (width <= 0 || height <= 0 || centers.length < 2) return;

      const baseY = Math.max(46, height - 11);
      const safeActiveIdx = Math.max(0, Math.min(centers.length - 1, s.activeIdx));
      const activeCenterX = centers[safeActiveIdx] ?? centers[0];

      if (!s.initialized) {
        s.jetX = activeCenterX;
        s.jetY = baseY;
        s.startX = activeCenterX;
        s.targetX = activeCenterX;
        s.facing = s.isRtl ? -1 : 1;
        s.initialized = true;
      }

      let targetAngleDeg = 0;
      let bankBoost = 1;

      if (s.flying) {
        const rawT = Math.min(1, Math.max(0, (now - s.flightStartTime) / s.flightDuration));
        // Smooth cubic ease-in-out
        const ease =
          rawT < 0.5
            ? 4 * rawT * rawT * rawT
            : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
        const dxTotal = s.targetX - s.startX;
        const dist = Math.abs(dxTotal);
        // Gentle downward sky swoop strictly BELOW the nav words (zero word overlap)
        const dip = Math.min(10, Math.max(4.5, dist * 0.024));

        const nextX = s.startX + dxTotal * ease;
        const nextY = baseY + Math.sin(ease * Math.PI) * dip;

        const velX = nextX - s.jetX;
        const velY = nextY - s.jetY;
        s.jetX = nextX;
        s.jetY = nextY;

        if (Math.abs(velX) > 0.05 || Math.abs(velY) > 0.05) {
          // Local slope relative to facing direction: positive = nose dips slightly along dive
          const rawPitch = (Math.atan2(velY, Math.max(0.5, Math.abs(velX))) * 180) / Math.PI;
          targetAngleDeg = Math.max(-16, Math.min(16, rawPitch));
        }

        bankBoost = 1 + Math.sin(ease * Math.PI) * 0.22;

        // Record silky vapor ribbon tail behind engine exhaust
        s.ribbon.push({
          x: s.jetX - s.facing * 12,
          y: s.jetY,
          age: 0,
        });

        // Subtle stardust wake sparks while banking
        if (Math.random() > 0.25) {
          s.sparks.push({
            x: s.jetX - s.facing * (11 + Math.random() * 6),
            y: s.jetY + (Math.random() - 0.5) * 3,
            vx: -s.facing * (0.45 + Math.random() * 0.8),
            vy: (Math.random() - 0.5) * 0.25,
            life: 0,
            maxLife: 22 + Math.random() * 14,
            size: 0.9 + Math.random() * 1.15,
            tone: Math.random() > 0.45 ? 'lavender' : 'rose',
          });
        }

        if (rawT >= 1) {
          s.flying = false;
          s.jetX = s.targetX;
          s.jetY = baseY;
        }
      } else {
        // Gentle weightless cruise glide & hover readiness
        s.jetX += (activeCenterX - s.jetX) * 0.22;
        const hoverFloat = Math.sin(now * 0.0028) * 0.85;
        s.jetY += (baseY + hoverFloat - s.jetY) * 0.2;

        if (
          s.hoveredIdx !== null &&
          s.hoveredIdx !== safeActiveIdx &&
          centers[s.hoveredIdx] !== undefined
        ) {
          const hx = centers[s.hoveredIdx];
          s.facing = hx >= s.jetX ? 1 : -1;
          targetAngleDeg = -6;
        } else {
          s.facing = s.isRtl ? -1 : 1;
          targetAngleDeg = 0;
        }
      }

      s.angleDeg += (targetAngleDeg - s.angleDeg) * 0.22;

      if (jetWrapRef.current) {
        jetWrapRef.current.style.opacity = '1';
        jetWrapRef.current.style.transform = `translate3d(${s.jetX.toFixed(2)}px, ${s.jetY.toFixed(2)}px, 0) translate(-50%, -50%) scaleX(${s.facing}) rotate(${s.angleDeg.toFixed(2)}deg) scale(${bankBoost.toFixed(3)})`;
      }
      if (glowRef.current) {
        glowRef.current.style.opacity = s.flying ? '1' : '0.45';
      }

      // Draw Canvas Sky Trajectory (Hover preview curve + Active Contrail Ribbon + Sparks)
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const canvasCssH = height + 16;
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(canvasCssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, canvasCssH);

      // 1. Subtle luminous sky-arc preview when hovering another tab
      if (
        !s.flying &&
        s.hoveredIdx !== null &&
        s.hoveredIdx !== safeActiveIdx &&
        centers[s.hoveredIdx] !== undefined
      ) {
        const hx = centers[s.hoveredIdx];
        const dist = Math.abs(hx - s.jetX);
        const arcDip = Math.min(10, Math.max(4.5, dist * 0.024));
        const ctrlX = (s.jetX + hx) / 2;
        const ctrlY = baseY + arcDip * 2;

        const arcGrad = ctx.createLinearGradient(s.jetX, baseY, hx, baseY);
        if (s.isDark) {
          arcGrad.addColorStop(0, 'rgba(216,170,184,0.12)');
          arcGrad.addColorStop(0.5, 'rgba(196,181,253,0.68)');
          arcGrad.addColorStop(1, 'rgba(255,245,248,0.88)');
        } else {
          arcGrad.addColorStop(0, 'rgba(157,83,108,0.12)');
          arcGrad.addColorStop(0.5, 'rgba(127,105,216,0.56)');
          arcGrad.addColorStop(1, 'rgba(128,60,84,0.85)');
        }

        ctx.save();
        ctx.strokeStyle = arcGrad;
        ctx.lineWidth = 1.4;
        ctx.lineCap = 'round';
        ctx.setLineDash([4, 5]);
        ctx.lineDashOffset = -(now * 0.025) % 18;
        ctx.beginPath();
        ctx.moveTo(s.jetX, baseY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, hx, baseY);
        ctx.stroke();

        // Soft destination beacon diamond under hovered word
        ctx.setLineDash([]);
        ctx.fillStyle = s.isDark ? 'rgba(255,245,248,0.92)' : 'rgba(128,60,84,0.9)';
        ctx.translate(hx, baseY);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-2.4, -2.4, 4.8, 4.8);
        ctx.restore();
      }

      // 2. Smooth fading contrail ribbon behind moving aircraft
      for (let i = s.ribbon.length - 1; i >= 0; i -= 1) {
        s.ribbon[i].age += 1;
        if (s.ribbon[i].age > 24) {
          s.ribbon.splice(i, 1);
        }
      }
      if (s.ribbon.length > 1) {
        for (let i = 1; i < s.ribbon.length; i += 1) {
          const prev = s.ribbon[i - 1];
          const curr = s.ribbon[i];
          const lifeRatio = 1 - curr.age / 24;
          const alpha = Math.max(0, lifeRatio * 0.72);
          ctx.strokeStyle = s.isDark
            ? `rgba(216,170,184,${alpha.toFixed(3)})`
            : `rgba(157,83,108,${(alpha * 0.85).toFixed(3)})`;
          ctx.lineWidth = 0.8 + lifeRatio * 1.9;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
      }

      // 3. Stardust sparks
      for (let i = s.sparks.length - 1; i >= 0; i -= 1) {
        const p = s.sparks[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          s.sparks.splice(i, 1);
          continue;
        }
        p.x += p.vx;
        p.y += p.vy;
        const prog = p.life / p.maxLife;
        const alpha = Math.sin(prog * Math.PI) * 0.9;
        if (s.isDark) {
          ctx.fillStyle =
            p.tone === 'star'
              ? `rgba(255,245,248,${alpha.toFixed(3)})`
              : p.tone === 'lavender'
                ? `rgba(196,181,253,${alpha.toFixed(3)})`
                : `rgba(216,170,184,${alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle =
            p.tone === 'star'
              ? `rgba(128,60,84,${alpha.toFixed(3)})`
              : p.tone === 'lavender'
                ? `rgba(127,105,216,${alpha.toFixed(3)})`
                : `rgba(157,83,108,${alpha.toFixed(3)})`;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - prog * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [reduced]);

  return (
    <>
      {!reduced && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100%+16px)] w-full"
        />
      )}
      <div
        ref={jetWrapRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute top-0 left-0 z-20 flex items-center justify-center will-change-transform"
      >
        <span
          ref={glowRef}
          className={`pointer-events-none absolute -left-2 h-3.5 w-8 rounded-full blur-[5px] transition-opacity duration-200 ${
            isDark ? 'bg-[var(--lavender-accent)]/75' : 'bg-[var(--accent-main)]/45'
          }`}
        />
        <AirwayJetGlyph
          uid="master"
          isDark={isDark}
          className="relative h-[17px] w-[36px] drop-shadow-[0_2px_10px_var(--accent-glow)]"
        />
      </div>
    </>
  );
}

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
  const [flightPulseKey, setFlightPulseKey] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pointerInside, setPointerInside] = useState(false);
  const [waypointMetrics, setWaypointMetrics] = useState<WaypointMetrics>({
    centers: [],
    width: 0,
    height: 68,
  });
  const reduced = !!useReducedMotion();

  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const activeIdRef = useRef('home');
  const scrollLockUntilRef = useRef(0);

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 24;
    setScrolled((prev) => (prev === next ? prev : next));
  });

  const triggerAfterburnerSurge = useCallback(() => {
    if (reduced) return;
    setFlightPulseKey((k) => k + 1);
  }, [reduced]);

  const updateActiveSection = useCallback(
    (nextId: string) => {
      if (nextId === activeIdRef.current) return;
      activeIdRef.current = nextId;
      setActiveId(nextId);
      triggerAfterburnerSurge();
    },
    [triggerAfterburnerSurge]
  );

  const measureWaypoints = useCallback(() => {
    const navEl = navRef.current;
    if (!navEl) return;
    const navRect = navEl.getBoundingClientRect();
    if (navRect.width === 0) return;
    const centers = links.map((_, idx) => {
      const linkEl = linkRefs.current[idx];
      if (!linkEl) return 0;
      const r = linkEl.getBoundingClientRect();
      return Number((r.left - navRect.left + r.width / 2).toFixed(1));
    });
    setWaypointMetrics({
      centers,
      width: Number(navRect.width.toFixed(1)),
      height: Number(navRect.height.toFixed(1)) || 60,
    });
  }, [links]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(measureWaypoints);
    const navEl = navRef.current;
    let observer: ResizeObserver | null = null;
    if (navEl && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measureWaypoints);
      observer.observe(navEl);
    }
    window.addEventListener('resize', measureWaypoints);
    if (document.fonts?.ready) {
      document.fonts.ready.then(measureWaypoints).catch(() => {});
    }
    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', measureWaypoints);
    };
  }, [measureWaypoints, lang]);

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

  const navigateTo = useCallback(
    (e: MouseEvent<HTMLAnchorElement>, id: string) => {
      e.preventDefault();
      setMobileOpen(false);
      scrollLockUntilRef.current = performance.now() + 880;
      const normalizedId = id === 'soft-skills' ? 'skills' : id;
      if (id === 'soft-skills') {
        onNavigateSkillTab?.('soft');
      }
      if (normalizedId === activeIdRef.current) {
        triggerAfterburnerSurge();
      } else {
        updateActiveSection(normalizedId);
      }

      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        window.history.replaceState(null, '', `#${id}`);
      }
    },
    [onNavigateSkillTab, reduced, triggerAfterburnerSurge, updateActiveSection]
  );

  const isDark = theme === 'dark';
  const themeLabel = isDark ? copy.nav.themeToLight : copy.nav.themeToDark;
  const activeIdx = links.findIndex((l) => l.id === activeId);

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

      <div
        data-testid="navbar-transform-shell"
        className="relative mx-auto flex h-16 max-w-[1340px] items-center justify-between gap-4 px-4 sm:h-[68px] sm:px-7"
      >
        {/* Zone 1: Floating SA Emblem */}
        <div className="flex shrink-0 items-center">
          <a
            href="#home"
            onClick={(e) => navigateTo(e, 'home')}
            aria-label={copy.brandName}
            className="group relative flex shrink-0 items-center justify-center p-1 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(216,170,184,0.36),rgba(196,181,253,0.14)_52%,transparent_74%)] opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100"
            />
            <BrandLogo
              variant="auto"
              className="relative h-9 w-9 shrink-0 drop-shadow-[0_2px_12px_rgba(169,111,130,0.4)] sm:h-10 sm:w-10"
            />
          </a>
        </div>

        {/* Zone 2: Cohesive Navigation Words + Unified 60fps Curved Flight Lane Strictly Below Text */}
        <nav
          ref={navRef}
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary Navigation'}
          onMouseLeave={() => setHoveredIdx(null)}
          className="relative hidden h-full items-center justify-center gap-0.5 lg:flex xl:gap-1"
        >
          <NavbarFlightStage
            metrics={waypointMetrics}
            activeIdx={activeIdx}
            hoveredIdx={hoveredIdx}
            isDark={isDark}
            isRtl={lang === 'ar'}
            reduced={reduced}
            flightPulseKey={flightPulseKey}
          />

          {links.map((link, idx) => {
            const isActive = activeId === link.id;
            const isHovered = hoveredIdx === idx;
            const isNeighbor = hoveredIdx !== null && Math.abs(hoveredIdx - idx) === 1;

            return (
              <a
                key={link.id}
                ref={(el) => {
                  linkRefs.current[idx] = el;
                }}
                href={`#${link.id}`}
                onClick={(e) => navigateTo(e, link.id)}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseMove={() => {
                  if (hoveredIdx !== idx) setHoveredIdx(idx);
                }}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                aria-current={isActive ? 'location' : undefined}
                className={`nav-font group relative inline-flex h-full shrink-0 flex-col items-center justify-center px-2 pb-3.5 antialiased whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-secondary)] xl:px-2.5 ${
                  lang === 'ar'
                    ? 'text-[13.5px] tracking-normal xl:text-[14px]'
                    : 'text-[12.75px] tracking-[0.005em] xl:text-[13.25px]'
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
                {/* Soft Word Aura Behind Active / Hovered Word Only */}
                {(isActive || isHovered) && (
                  <motion.span
                    key={`aura-${link.id}-${isActive ? 'act' : 'hov'}`}
                    aria-hidden="true"
                    initial={reduced ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className={`pointer-events-none absolute -inset-x-4 inset-y-0 ${
                      isActive
                        ? isDark
                          ? 'bg-[radial-gradient(ellipse_48%_44%_at_50%_42%,rgba(216,170,184,0.22),rgba(196,181,253,0.08)_46%,transparent_72%)]'
                          : 'bg-[radial-gradient(ellipse_48%_44%_at_50%_42%,rgba(157,83,108,0.13),rgba(127,105,216,0.05)_46%,transparent_72%)]'
                        : isDark
                          ? 'bg-[radial-gradient(ellipse_48%_44%_at_50%_42%,rgba(196,181,253,0.15),rgba(216,170,184,0.05)_46%,transparent_70%)]'
                          : 'bg-[radial-gradient(ellipse_48%_44%_at_50%_42%,rgba(127,105,216,0.09),rgba(157,83,108,0.04)_46%,transparent_70%)]'
                    }`}
                  />
                )}

                {/* Airfoil Magnetic Lift & Luminous Gradient Typography */}
                <span
                  className={`relative z-10 inline-flex flex-col items-center px-0.5 py-0.5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isHovered
                      ? '-translate-y-0.5 scale-[1.05]'
                      : isNeighbor
                        ? '-translate-y-[1px] scale-[1.015]'
                        : ''
                  }`}
                >
                  <span
                    data-active={isActive ? 'true' : 'false'}
                    className={`nav-luminous-label ${
                      isActive
                        ? 'drop-shadow-[0_0_12px_var(--accent-glow)]'
                        : 'group-hover:drop-shadow-[0_0_10px_var(--accent-glow)]'
                    }`}
                  >
                    {link.label}
                  </span>
                </span>
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Weightless Language, Theme & Frameless CTA */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleLang}
            aria-label={copy.nav.langToggleLabel}
            title={copy.nav.langToggleLabel}
            className="nav-font group relative inline-flex h-8 shrink-0 items-center gap-1.5 px-2 text-[12px] font-semibold tracking-[0.04em] whitespace-nowrap text-[var(--text-primary)] antialiased transition-all duration-200 hover:text-[var(--accent-secondary)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,var(--accent-glow),transparent_72%)] opacity-0 blur-sm transition-opacity duration-200 group-hover:opacity-100"
            />
            <Globe
              className="relative h-3.5 w-3.5 text-[var(--accent-secondary)] transition-transform duration-300 group-hover:rotate-45"
              aria-hidden="true"
            />
            <span dir="ltr" className="relative">
              {copy.nav.langBadge}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
            className="group relative inline-flex h-8 w-8 shrink-0 items-center justify-center text-[var(--text-primary)] transition-all duration-200 hover:text-[var(--accent-secondary)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,var(--lavender-glow),transparent_72%)] opacity-0 blur-sm transition-opacity duration-200 group-hover:opacity-100"
            />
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

          <a
            href="#contact"
            onClick={(e) => navigateTo(e, 'contact')}
            aria-current={activeId === 'contact' ? 'location' : undefined}
            className={`nav-accent-font animate-sheen-hover group relative hidden h-8 shrink-0 items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-[#7B354D] via-[#B47489] to-[#873E57] px-3.5 text-[#FFF7FA] shadow-[0_6px_20px_-6px_var(--accent-glow)] antialiased whitespace-nowrap transition-[filter,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:inline-flex ${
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
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-[var(--text-primary)] transition-colors duration-200 hover:text-[var(--accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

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
                      <AirwayJetGlyph
                        uid={`mob-${link.id}`}
                        isDark={isDark}
                        className="h-3.5 w-6 shrink-0 rtl:-scale-x-100"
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
