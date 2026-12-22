import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { usePreferences } from '../context/PreferencesContext';

interface LuminousDust {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
  size: number;
  phase: number;
  tone: 'rose' | 'blush' | 'pearl';
  gather: number;
  cooldown: number;
}

interface OrbitalCrystalFragment {
  orbitRx: number;
  orbitRy: number;
  tilt: number;
  inclination: number;
  angle: number;
  speed: number;
  rot: number;
  rotVel: number;
  size: number;
  phase: number;
  tone: 'deepRose' | 'blush' | 'pearl';
}

interface RosePetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
  size: number;
  rot: number;
  rotVel: number;
  flutterPhase: number;
  flutterSpeed: number;
  swayPhaseA: number;
  swayPhaseB: number;
  swayFreqA: number;
  swayFreqB: number;
  swayAmp: number;
  curveAmp: number;
  curveFreq: number;
  curvePhase: number;
  life: number;
  duration: number;
  tone: 'deepRose' | 'dustyPink' | 'softBlush';
  tiltBias: number;
  active: boolean;
  isBloomBurst: boolean;
  dissolvesToDust: boolean;
  dissolvedEmitted: boolean;
}


interface CenterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  duration: number;
  tone: 'rose' | 'blush' | 'lavender' | 'pearl';
  drag: number;
}

interface SectionRange {
  id: string;
  start: number;
  center: number;
  end: number;
}

const INTERACTIVE_BLOCKER =
  'a, button, input, textarea, select, label, [role="button"], [role="tab"], [data-interactive-card], [data-project-card], header, nav, [role="dialog"], form';

const SECTION_IDS = [
  'home',
  'about',
  'education',
  'skills',
  'experience',
  'services',
  'projects',
  'achievements',
  'testimonials',
  'contact',
] as const;

const OUTER_PETAL_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;
const INNER_PETAL_ANGLES = [22, 82, 142, 202, 262, 322] as const;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * clamp(t, 0, 1);
}

function smoothstep(t: number) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function easeInOutCubic(t: number) {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/** Frame-rate-independent exponential smoothing factor */
function dampFactor(rate: number, dtSec: number) {
  return 1 - Math.exp(-rate * dtSec);
}

function sectionBell(viewMidY: number, range: SectionRange | undefined, margin = 190): number {
  if (!range) return 0;
  const start = range.start - margin;
  const end = range.end + margin;
  if (viewMidY <= start || viewMidY >= end) return 0;
  if (viewMidY >= range.start && viewMidY <= range.end) {
    const normCenter =
      Math.abs(viewMidY - range.center) / Math.max(120, (range.end - range.start) * 0.5);
    return clamp(1 - normCenter * 0.2, 0.8, 1);
  }
  const edgeDist = viewMidY < range.start ? range.start - viewMidY : viewMidY - range.end;
  const t = clamp(1 - edgeDist / margin, 0, 1);
  return Math.pow(Math.sin(t * Math.PI * 0.5), 1.45) * 0.8;
}

function sectionProgress(viewMidY: number, range: SectionRange | undefined): number {
  if (!range) return 0;
  const span = Math.max(200, range.end - range.start);
  return clamp((viewMidY - range.start) / span, 0, 1);
}

/**
 * "THE ROYAL ENCHANTED UNIVERSE" — CINEMATIC 3D CRYSTAL ROSE SCENE
 * Unified Canvas 2D + Decoupled CSS 3D centerpiece architecture:
 * - Rich translucent deep rose-pink crystal rose with realistic facet refraction, internal ember glow & prismatic rim caustics
 * - Organic individually staggered breathing motion across 8 outer + 6 inner petals
 * - 9 desktop (5 mobile) weightless falling rose petals emerging visibly from the crystal with independent drift & flutter
 * - 3 desktop (2 mobile) translucent 3D-projected silk ribbons with rose-chrome crest highlights
 * - 7 desktop (4 mobile) tiny cut crystal fragments orbiting gracefully in depth around the rose
 * - Soft diagonal volumetric rays behind the crystal + sparse dust motes + breathing rose halo
 * - Section-driven Neural Network (Skills) & Counter-Rotating Aviation Radar (Projects)
 */
export function RoyalEnchantedUniverse() {
  const motionReduced = useReducedMotion();
  const { theme, lang } = usePreferences();
  const [mqlReduced, setMqlReduced] = useState(false);
  const reduced = !!motionReduced || mqlReduced;
  const isLight = theme === 'light';

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const triggerKeyboardRoseRef = useRef<(() => void) | null>(null);

  // Strictly separated transform hierarchy refs (zero conflicting overwrites)
  const flowerPosRef = useRef<HTMLDivElement>(null);
  const flowerScaleRef = useRef<HTMLDivElement>(null);
  const flowerMouseTiltRef = useRef<HTMLDivElement>(null);
  const flowerStageRef = useRef<HTMLDivElement>(null);
  const flowerAuraRef = useRef<HTMLDivElement>(null);
  const flowerInnerGlowRef = useRef<HTMLDivElement>(null);
  const flowerShimmerRef = useRef<HTMLDivElement>(null);
  const flowerCoreRef = useRef<HTMLDivElement>(null);
  const outerPetalRefs = useRef<Array<HTMLDivElement | null>>([]);
  const innerPetalRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Architectural side crystal prisms & chapter ambient overlays
  const aboutPortalRef = useRef<HTMLDivElement>(null);
  const portalLayerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const eduTimelineRef = useRef<HTMLDivElement>(null);
  const eduShardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const servicesRibbonsRef = useRef<HTMLDivElement>(null);
  const projectsGalleryRef = useRef<HTMLDivElement>(null);
  const achievementsArcRef = useRef<HTMLDivElement>(null);
  const milestoneCrystalRefs = useRef<Array<HTMLDivElement | null>>([]);
  const contactPathsRef = useRef<HTMLDivElement>(null);
  const shardRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setMqlReduced(reducedMql.matches);
    update();
    reducedMql.addEventListener('change', update);
    return () => reducedMql.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const cores = navigator.hardwareConcurrency ?? 4;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const isLowPower = cores <= 2 || !!conn?.saveData;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let isMobileViewport = width < 768;
    let compactMode = isMobileViewport || isLowPower;

    const setupSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobileViewport = width < 768;
      compactMode = isMobileViewport || isLowPower;
      dpr = Math.min(window.devicePixelRatio || 1, compactMode ? 1.25 : 1.75);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setupSize();

    // Measure document-space bounds via ResizeObserver (no RAF layout thrash)
    let sectionMap: Record<string, SectionRange> = {};
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    const measureSections = () => {
      const sy = window.scrollY;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const next: Record<string, SectionRange> = {};
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const top = r.top + sy;
        const bottom = r.bottom + sy;
        next[id] = {
          id,
          start: top,
          center: (top + bottom) * 0.5,
          end: bottom,
        };
      }
      sectionMap = next;
    };
    measureSections();

    let resizeObsTimeout: number | null = null;
    const scheduleMeasure = () => {
      if (resizeObsTimeout !== null) return;
      resizeObsTimeout = window.setTimeout(() => {
        resizeObsTimeout = null;
        measureSections();
      }, 150);
    };
    const bodyResizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleMeasure) : null;
    bodyResizeObserver?.observe(document.body);

    // 1) Sparse luminous floating dust particles (18 desktop, 8 compact)
    const dustCount = compactMode ? 8 : 18;
    const dustMotes: LuminousDust[] = Array.from({ length: dustCount }, (_, i) => {
      const depth = 0.38 + ((i * 41) % 62) / 100;
      const roll = i % 3;
      const tone: LuminousDust['tone'] =
        roll === 0 ? 'pearl' : roll === 1 ? 'blush' : 'rose';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.16 * depth,
        vy: (-0.04 - Math.random() * 0.1) * depth,
        depth,
        size: 1.8 + depth * 2.4,
        phase: Math.random() * Math.PI * 2,
        tone,
        gather: 0,
        cooldown: 0,
      };
    });

    // 2) Graceful orbital 3D translucent crystal gem fragments around the rose (7 desktop, 4 compact)
    const fragmentCount = compactMode ? 4 : 7;
    const fragTones: OrbitalCrystalFragment['tone'][] = ['deepRose', 'blush', 'pearl'];
    const crystalFragments: OrbitalCrystalFragment[] = Array.from(
      { length: fragmentCount },
      (_, i) => ({
        orbitRx: 156 + (i % 3) * 34 + ((i * 13) % 20),
        orbitRy: 80 + (i % 4) * 22,
        tilt: -0.52 + ((i * 0.42) % 1.2),
        inclination: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 3) * 0.16),
        angle: (i / fragmentCount) * Math.PI * 2,
        speed: (i % 2 === 0 ? 0.13 : -0.1) * (0.85 + (i % 3) * 0.14),
        rot: i * 1.15,
        rotVel: (i % 2 === 0 ? 1 : -1) * (0.2 + (i % 3) * 0.08),
        size: 6.4 + (i % 3) * 2.1,
        phase: i * 1.37,
        tone: fragTones[i % fragTones.length],
      })
    );

    // 3) Blooming Rose Petal Engine: ambient pool + bloom release burst petals
    const initialCrystalX = isMobileViewport ? width * 0.5 : width * 0.84;
    const initialCrystalY = isMobileViewport ? height * 0.44 : height * 0.27;
    const maxAmbientPetals = compactMode ? 6 : 13;
    const petalTones: RosePetal['tone'][] = ['deepRose', 'dustyPink', 'softBlush'];

    const spawnPetalFromCrystal = (
      p: RosePetal,
      cx: number,
      cy: number,
      initialLife = 0,
      isBloomWave = false,
      burstAngle?: number,
      burstTier: 'outer' | 'inner' = 'outer'
    ) => {
      const angle = burstAngle !== undefined ? burstAngle : Math.random() * Math.PI * 2;
      const radius = isBloomWave
        ? (burstTier === 'outer' ? 18 + Math.random() * 26 : 10 + Math.random() * 18)
        : 18 + Math.random() * 44;
      p.x = cx + Math.cos(angle) * radius;
      p.y = cy + Math.sin(angle) * radius;
      if (isBloomWave) {
        const baseSpeed =
          burstTier === 'outer'
            ? 1.55 + Math.random() * 1.15
            : 0.95 + Math.random() * 0.78;
        const speed = baseSpeed * (0.76 + p.depth * 0.44);
        const swirlDir = Math.random() > 0.5 ? 1 : -1;
        const swirlAmt = speed * (0.28 + Math.random() * 0.22) * swirlDir;
        p.vx = Math.cos(angle) * speed - Math.sin(angle) * swirlAmt;
        p.vy = Math.sin(angle) * speed * 0.86 + Math.cos(angle) * swirlAmt * 0.8 + 0.04;
        p.duration = burstTier === 'outer' ? 6.6 + Math.random() * 3.8 : 7.4 + Math.random() * 3.8;
        p.isBloomBurst = true;
      } else {
        const dirSign = cx > width * 0.5 ? -1 : 1;
        p.vx = dirSign * (0.16 + Math.random() * 0.24) * (0.6 + p.depth * 0.5);
        p.vy = (0.2 + Math.random() * 0.24) * (0.6 + p.depth * 0.5);
        p.duration = 13 + Math.random() * 8;
        p.isBloomBurst = false;
      }
      p.rot = isBloomWave ? angle + Math.PI * 0.5 + (Math.random() - 0.5) * 0.8 : Math.random() * Math.PI * 2;
      p.rotVel = (Math.random() - 0.5) * (isBloomWave ? 0.026 : 0.009);
      p.flutterPhase = Math.random() * Math.PI * 2;
      p.flutterSpeed = isBloomWave ? 1.5 + Math.random() * 1.0 : 0.72 + Math.random() * 0.65;
      p.swayPhaseA = Math.random() * Math.PI * 2;
      p.swayPhaseB = Math.random() * Math.PI * 2;
      p.swayFreqA = isBloomWave ? 0.62 + Math.random() * 0.4 : 0.44 + Math.random() * 0.34;
      p.swayFreqB = 0.24 + Math.random() * 0.2;
      p.swayAmp = (isBloomWave ? 0.32 + Math.random() * 0.36 : 0.24 + Math.random() * 0.32) * (0.65 + p.depth * 0.45);
      p.curveAmp = (0.18 + Math.random() * 0.28) * (Math.random() > 0.5 ? 1 : -1);
      p.curveFreq = 0.28 + Math.random() * 0.26;
      p.curvePhase = Math.random() * Math.PI * 2;
      p.life = initialLife;
      p.tiltBias = 0.24 + Math.random() * 0.22;
      p.active = true;
      p.dissolvesToDust = isBloomWave ? Math.random() < 0.54 : Math.random() < 0.36;
      p.dissolvedEmitted = false;
    };

    const petals: RosePetal[] = Array.from({ length: maxAmbientPetals }, (_, i) => {
      const depth = 0.42 + ((i * 43) % 58) / 100;
      const p: RosePetal = {
        x: initialCrystalX,
        y: initialCrystalY,
        vx: -0.22,
        vy: 0.26,
        depth,
        size: 8.6 + depth * 8.2,
        rot: (i * 2.39996) % (Math.PI * 2),
        rotVel: 0.004,
        flutterPhase: i * 1.47,
        flutterSpeed: 0.9,
        swayPhaseA: i * 2.1,
        swayPhaseB: i * 0.9,
        swayFreqA: 0.5,
        swayFreqB: 0.3,
        swayAmp: 0.28,
        curveAmp: 0.22,
        curveFreq: 0.35,
        curvePhase: i * 1.1,
        life: (i + 0.35) / maxAmbientPetals,
        duration: 15,
        tone: petalTones[i % petalTones.length],
        tiltBias: 0.28,
        active: i < (compactMode ? 4 : 6),
        isBloomBurst: false,
        dissolvesToDust: i % 3 === 0,
        dissolvedEmitted: false,
      };
      spawnPetalFromCrystal(p, initialCrystalX, initialCrystalY, (i + 0.35) / maxAmbientPetals);
      p.active = i < (compactMode ? 4 : 6);
      const elapsedSec = p.life * p.duration;
      p.x += p.vx * elapsedSec * 15 + Math.sin(p.swayPhaseA + elapsedSec * 0.3) * 18;
      p.y += p.vy * elapsedSec * 15;
      return p;
    });

    const bloomPetals: RosePetal[] = [];
    const centerParticles: CenterParticle[] = [];

    let targetScrollY = window.scrollY;
    let smoothScrollY = window.scrollY;
    let smoothScrollNorm = clamp(window.scrollY / maxScroll, 0, 1);

    let pointerX = width * 0.5;
    let pointerY = height * 0.4;
    let mouseNormX = 0;
    let mouseNormY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let pointerActive = false;
    let hidden = document.hidden;
    let rafId: number | null = null;
    let lastTime = performance.now();
    let clock = 0;

    // Interactive Living Rose close / bud-pause / bloom-burst state machine
    let isPressingRose = false;
    let roseLockedClosed = false;
    let pressStartedClosed = false;
    let pendingReopenAfterClose = false;
    let isHoveringRose = false;
    let pressHoldElapsed = 0;
    let budHoldTimer = 0;
    let secondaryBurstTimer = 0;
    let closeTimeline = 0;
    let budCompleteEmitted = false;
    let closeOuter = 0;
    let closeInner = 0;
    let bloomPulse = 0;
    let hoverGlow = 0;
    let lastCrystalX = initialCrystalX;
    let lastCrystalY = initialCrystalY;
    let lastRoseHitRadius = (isMobileViewport ? 118 : 156) * (isMobileViewport ? 0.68 : 1.02);
    let lastActiveChapter: string | null = null;
    let lastTransitionBurstClock = -10;

    // Smoothed chapter weights & flower coordinates for zero-jump section transitions
    let sHeroW = 1;
    let sAboutW = 0;
    let sEduW = 0;
    let sEduProg = 0;
    let sSkillsW = 0;
    let sSilkConnectW = 0;
    let sProjectsW = 0;
    let sAchievementsW = 0;
    let sAchievementsProg = 0;
    let sContactW = 0;
    let smoothFlowerX = isMobileViewport ? 50 : 84;
    let smoothFlowerY = isMobileViewport ? 44 : 27;
    let smoothFlowerScale = isMobileViewport ? 0.68 : 1.02;

    const palette = isLight
      ? {
          roseRgb: '194, 24, 91',
          blushRgb: '234, 128, 174',
          pearlRgb: '255, 226, 238',
          lavenderRgb: '127, 105, 216',
          chromeRgb: '165, 31, 89',
          silkAlpha: 0.22,
          glowAlpha: 0.28,
        }
      : {
          roseRgb: '214, 51, 132',
          blushRgb: '246, 168, 204',
          pearlRgb: '255, 238, 246',
          lavenderRgb: '196, 181, 253',
          chromeRgb: '240, 200, 218',
          silkAlpha: 0.24,
          glowAlpha: 0.3,
        };

    // Diagonal soft volumetric light rays passing behind the crystal rose
    const drawVolumetricCrystalRays = (cx: number, cy: number, scale: number) => {
      const rayConfigs = [
        { angle: -0.62, spread: 0.16, len: 430 * scale, op: isLight ? 0.11 : 0.12, phase: 0.2 },
        { angle: -0.34, spread: 0.22, len: 510 * scale, op: isLight ? 0.14 : 0.15, phase: 1.7 },
        { angle: -0.05, spread: 0.15, len: 400 * scale, op: isLight ? 0.095 : 0.1, phase: 3.1 },
      ];
      for (let i = 0; i < rayConfigs.length; i += 1) {
        const r = rayConfigs[i];
        const swayAng = r.angle + Math.sin(clock * 0.2 + r.phase) * 0.05 + smoothMouseX * 0.04;
        const breatheOp = r.op * (0.76 + 0.24 * Math.sin(clock * 0.38 + r.phase));
        const halfA = swayAng - r.spread;
        const halfB = swayAng + r.spread;
        const ex1 = cx + Math.cos(halfA) * r.len;
        const ey1 = cy + Math.sin(halfA) * r.len;
        const ex2 = cx + Math.cos(halfB) * r.len;
        const ey2 = cy + Math.sin(halfB) * r.len;
        const bx = cx - Math.cos(swayAng) * (r.len * 0.38);
        const by = cy - Math.sin(swayAng) * (r.len * 0.38);

        const grad = ctx.createLinearGradient(
          bx,
          by,
          cx + Math.cos(swayAng) * r.len,
          cy + Math.sin(swayAng) * r.len
        );
        grad.addColorStop(0, `rgba(${palette.pearlRgb}, 0)`);
        grad.addColorStop(0.26, `rgba(${palette.blushRgb}, ${breatheOp.toFixed(3)})`);
        grad.addColorStop(0.64, `rgba(${palette.roseRgb}, ${(breatheOp * 0.48).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${palette.roseRgb}, 0)`);

        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(ex1, ey1);
        ctx.lineTo(ex2, ey2);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }
    };

    const drawLiquidSilkRibbon = (
      baseYRatio: number,
      amp: number,
      freq: number,
      twistPhase: number,
      thickness: number,
      opacityBoost: number,
      parallaxFactor: number
    ) => {
      const yCenter =
        height * baseYRatio +
        smoothMouseY * 14 * parallaxFactor -
        (smoothScrollNorm - 0.5) * 60 * parallaxFactor;
      const segments = compactMode ? 12 : 22;
      const topPts: Array<{ x: number; y: number }> = [];
      const botPts: Array<{ x: number; y: number }> = [];

      for (let i = 0; i <= segments; i += 1) {
        const u = i / segments;
        const x = lerp(-width * 0.06, width * 1.06, u);
        const wave =
          Math.sin(u * Math.PI * freq + clock * 0.42 + twistPhase) * amp +
          Math.cos(u * Math.PI * (freq * 0.5) - clock * 0.26 + twistPhase) * (amp * 0.32);
        const pinch = 0.35 + 0.65 * Math.abs(Math.sin(u * Math.PI * 1.5 + clock * 0.32 + twistPhase));
        const halfW = thickness * pinch * (0.75 + opacityBoost * 0.24);
        const yMid = yCenter + wave + smoothMouseX * Math.sin(u * Math.PI) * 12 * parallaxFactor;
        topPts.push({ x, y: yMid - halfW });
        botPts.push({ x, y: yMid + halfW });
      }

      ctx.beginPath();
      ctx.moveTo(topPts[0].x, topPts[0].y);
      for (let i = 1; i < topPts.length; i += 1) {
        const prev = topPts[i - 1];
        const curr = topPts[i];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
      }
      ctx.lineTo(topPts[topPts.length - 1].x, topPts[topPts.length - 1].y);
      for (let i = botPts.length - 1; i >= 0; i -= 1) {
        const curr = botPts[i];
        const prev = botPts[Math.min(botPts.length - 1, i + 1)];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
      }
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, yCenter - amp - thickness, width, yCenter + amp + thickness);
      const bodyAlpha = palette.silkAlpha * (0.4 + opacityBoost * 0.32);
      grad.addColorStop(0, `rgba(${palette.roseRgb}, 0)`);
      grad.addColorStop(0.25, `rgba(${palette.roseRgb}, ${(bodyAlpha * 0.5).toFixed(3)})`);
      grad.addColorStop(0.52, `rgba(${palette.blushRgb}, ${(bodyAlpha * 0.72).toFixed(3)})`);
      grad.addColorStop(0.78, `rgba(${palette.pearlRgb}, ${(bodyAlpha * 0.4).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${palette.roseRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.fill();
    };

    const drawOrbitalCrystalFragment = (
      x: number,
      y: number,
      rot: number,
      s: number,
      depthAlpha: number,
      tone: OrbitalCrystalFragment['tone'],
      shimmerPhase: number
    ) => {
      const shimmer = 0.74 + 0.26 * Math.sin(shimmerPhase);
      const baseRgb = isLight
        ? tone === 'deepRose'
          ? '165, 31, 89'
          : tone === 'blush'
            ? '214, 51, 132'
            : '194, 24, 91'
        : tone === 'deepRose'
          ? '214, 51, 132'
          : tone === 'blush'
            ? '242, 132, 182'
            : '255, 214, 232';

      const alpha = clamp(depthAlpha * shimmer * (isLight ? 0.92 : 0.88), 0.24, 0.96);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);

      ctx.beginPath();
      ctx.moveTo(0, -s * 1.42);
      ctx.lineTo(s * 0.74, -s * 0.45);
      ctx.lineTo(s * 0.56, s * 0.94);
      ctx.lineTo(0, s * 1.4);
      ctx.lineTo(-s * 0.56, s * 0.94);
      ctx.lineTo(-s * 0.74, -s * 0.45);
      ctx.closePath();

      const gemGrad = ctx.createLinearGradient(-s * 0.6, -s * 1.2, s * 0.7, s * 1.2);
      gemGrad.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.64).toFixed(3)})`);
      gemGrad.addColorStop(0.42, `rgba(${baseRgb}, ${(alpha * 0.84).toFixed(3)})`);
      gemGrad.addColorStop(1, `rgba(${baseRgb}, ${(alpha * 0.98).toFixed(3)})`);
      ctx.fillStyle = gemGrad;
      ctx.fill();

      // Crown highlight facet
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.32);
      ctx.lineTo(s * 0.52, -s * 0.42);
      ctx.lineTo(0, s * 0.16);
      ctx.lineTo(-s * 0.52, -s * 0.42);
      ctx.closePath();
      ctx.fillStyle = `rgba(255, 236, 245, ${(alpha * 0.58).toFixed(3)})`;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -s * 1.42);
      ctx.lineTo(s * 0.74, -s * 0.45);
      ctx.lineTo(s * 0.56, s * 0.94);
      ctx.lineTo(0, s * 1.4);
      ctx.lineTo(-s * 0.56, s * 0.94);
      ctx.lineTo(-s * 0.74, -s * 0.45);
      ctx.closePath();
      ctx.strokeStyle = isLight
        ? `rgba(112, 13, 59, ${(alpha * 0.88).toFixed(3)})`
        : `rgba(255, 236, 245, ${(alpha * 0.82).toFixed(3)})`;
      ctx.lineWidth = 0.95;
      ctx.stroke();

      ctx.restore();
    };

    const drawRosePetal = (p: RosePetal, alpha: number) => {
      if (alpha <= 0.01) return;
      const flutter = Math.cos(p.flutterPhase);
      const scaleY = p.tiltBias + (1 - p.tiltBias) * Math.abs(flutter);
      const s = p.size;
      const crispness = clamp((p.depth - 0.34) / 0.66, 0, 1);

      let cBase = '';
      let cMid = '';
      let cTip = '';
      let cRim = '';

      if (isLight) {
        if (p.tone === 'deepRose') {
          cBase = '142, 20, 74';
          cMid = '194, 24, 91';
          cTip = '226, 72, 138';
          cRim = '255, 198, 224';
        } else if (p.tone === 'dustyPink') {
          cBase = '168, 48, 98';
          cMid = '214, 76, 136';
          cTip = '242, 146, 188';
          cRim = '255, 228, 240';
        } else {
          cBase = '196, 82, 132';
          cMid = '234, 134, 178';
          cTip = '255, 208, 228';
          cRim = '255, 246, 250';
        }
      } else {
        if (p.tone === 'deepRose') {
          cBase = '156, 28, 86';
          cMid = '214, 51, 132';
          cTip = '244, 130, 180';
          cRim = '255, 214, 232';
        } else if (p.tone === 'dustyPink') {
          cBase = '180, 62, 114';
          cMid = '226, 108, 160';
          cTip = '250, 178, 210';
          cRim = '255, 236, 244';
        } else {
          cBase = '204, 108, 150';
          cMid = '240, 164, 198';
          cTip = '255, 220, 236';
          cRim = '255, 248, 252';
        }
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, scaleY);

      if (crispness < 0.65) {
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.92, s * 1.12, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${cMid}, ${(alpha * (0.22 - crispness * 0.14)).toFixed(3)})`;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.moveTo(0, s * 0.92);
      ctx.bezierCurveTo(-s * 0.72, s * 0.54, -s * 0.96, -s * 0.34, -s * 0.38, -s * 0.84);
      ctx.bezierCurveTo(-s * 0.14, -s * 1.02, -s * 0.02, -s * 0.78, 0.04 * s, -s * 0.76);
      ctx.bezierCurveTo(s * 0.12, -s * 0.82, s * 0.36, -s * 1.0, s * 0.56, -s * 0.72);
      ctx.bezierCurveTo(s * 0.98, -s * 0.22, s * 0.68, s * 0.58, 0, s * 0.92);
      ctx.closePath();

      const grad = ctx.createRadialGradient(-s * 0.15, -s * 0.2, s * 0.08, 0, 0, s * 1.08);
      grad.addColorStop(0, `rgba(${cTip}, ${(alpha * 0.94).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(${cMid}, ${(alpha * 0.9).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${cBase}, ${(alpha * 0.96).toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fill();

      const edgeLight = 0.28 + 0.55 * Math.max(0, flutter);
      ctx.strokeStyle = `rgba(${cRim}, ${(alpha * edgeLight * (0.5 + crispness * 0.5)).toFixed(3)})`;
      ctx.lineWidth = 0.7 + crispness * 0.4;
      ctx.stroke();

      if (crispness > 0.52) {
        ctx.beginPath();
        ctx.moveTo(0, s * 0.78);
        ctx.quadraticCurveTo(-s * 0.08, 0, 0, -s * 0.58);
        ctx.strokeStyle = `rgba(${cRim}, ${(alpha * 0.28 * crispness).toFixed(3)})`;
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }

      ctx.restore();
    };

    const emitCenterSparks = (
      x: number,
      y: number,
      count: number,
      speedScale = 1,
      tones: CenterParticle['tone'][] = ['pearl', 'blush', 'lavender', 'rose']
    ) => {
      for (let i = 0; i < count; i += 1) {
        if (centerParticles.length >= (compactMode ? 24 : 48)) centerParticles.shift();
        const angle = (i / Math.max(1, count)) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
        const speed = (0.45 + Math.random() * 0.95) * speedScale;
        centerParticles.push({
          x: x + Math.cos(angle) * (4 + Math.random() * 10),
          y: y + Math.sin(angle) * (4 + Math.random() * 10),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.08,
          size: 2.1 + Math.random() * 2.6,
          life: 0,
          duration: 1.2 + Math.random() * 0.9,
          tone: tones[i % tones.length],
          drag: 1.4 + Math.random() * 0.8,
        });
      }
    };

    const emitBloomPetalRing = (count: number, tier: 'outer' | 'inner', angleOffset = 0) => {
      const maxBurstPool = compactMode ? 18 : 36;
      for (let i = 0; i < count; i += 1) {
        if (bloomPetals.length >= maxBurstPool) bloomPetals.shift();
        const depth = 0.48 + ((i * 37 + (tier === 'inner' ? 19 : 0)) % 52) / 100;
        const p: RosePetal = {
          x: lastCrystalX,
          y: lastCrystalY,
          vx: 0,
          vy: 0,
          depth,
          size: (tier === 'outer' ? 9.4 : 8.2) + depth * 9.0,
          rot: 0,
          rotVel: 0,
          flutterPhase: 0,
          flutterSpeed: 1.4,
          swayPhaseA: 0,
          swayPhaseB: 0,
          swayFreqA: 0.65,
          swayFreqB: 0.32,
          swayAmp: 0.36,
          curveAmp: 0.25,
          curveFreq: 0.4,
          curvePhase: i * 0.9,
          life: 0,
          duration: 7.5,
          tone: petalTones[(i + (tier === 'inner' ? 1 : 0)) % petalTones.length],
          tiltBias: 0.26,
          active: true,
          isBloomBurst: true,
          dissolvesToDust: i % 2 === 0,
          dissolvedEmitted: false,
        };
        const burstAngle =
          angleOffset + (i / Math.max(1, count)) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
        spawnPetalFromCrystal(p, lastCrystalX, lastCrystalY, 0, true, burstAngle, tier);
        bloomPetals.push(p);
      }
    };

    const triggerBloomRelease = () => {
      isPressingRose = false;
      roseLockedClosed = false;
      pressStartedClosed = false;
      pendingReopenAfterClose = false;
      budCompleteEmitted = false;
      budHoldTimer = 0;
      secondaryBurstTimer = 0.13;
      bloomPulse = 1.25;
      emitCenterSparks(
        lastCrystalX,
        lastCrystalY,
        compactMode ? 10 : 20,
        1.25,
        ['pearl', 'blush', 'lavender', 'rose']
      );
      emitBloomPetalRing(compactMode ? 9 : 16, 'outer', Math.random() * 0.4);
    };

    const beginRoseClose = () => {
      budCompleteEmitted = false;
      budHoldTimer = 0;
      secondaryBurstTimer = 0;
      emitCenterSparks(lastCrystalX, lastCrystalY, compactMode ? 5 : 9, 1.05, ['pearl', 'lavender', 'blush']);
    };

    triggerKeyboardRoseRef.current = () => {
      if (reduced) return;
      if (roseLockedClosed && closeTimeline >= 1) {
        triggerBloomRelease();
      } else {
        roseLockedClosed = true;
        pendingReopenAfterClose = true;
        beginRoseClose();
      }
    };

    const renderStaticReducedScene = () => {
      const fPosX = isMobileViewport ? 50 : 84;
      const fPosY = isMobileViewport ? 44 : 27;
      const fScale = isMobileViewport ? 0.68 : 1.02;
      const cx = (fPosX / 100) * width;
      const cy = (fPosY / 100) * height;

      if (flowerPosRef.current) {
        flowerPosRef.current.style.transform = `translate3d(calc(${fPosX}vw - 50%), calc(${fPosY}vh - 50%), 0)`;
      }
      if (flowerScaleRef.current) {
        flowerScaleRef.current.style.transform = `scale(${fScale})`;
      }

      ctx.clearRect(0, 0, width, height);
      const mainGlowR = (compactMode ? 300 : 560) * fScale;
      const gMain = ctx.createRadialGradient(cx, cy, 0, cx, cy, mainGlowR);
      gMain.addColorStop(0, `rgba(${palette.blushRgb}, 0.24)`);
      gMain.addColorStop(0.4, `rgba(${palette.roseRgb}, 0.14)`);
      gMain.addColorStop(1, `rgba(${palette.roseRgb}, 0)`);
      ctx.fillStyle = gMain;
      ctx.fillRect(0, 0, width, height);

      drawVolumetricCrystalRays(cx, cy, fScale);

      for (let i = 0; i < crystalFragments.length; i += 1) {
        const f = crystalFragments[i];
        const rx = f.orbitRx * fScale;
        const ry = f.orbitRy * fScale;
        const lx = Math.cos(f.angle) * rx;
        const ly = Math.sin(f.angle) * ry;
        const fx = cx + lx * Math.cos(f.tilt) - ly * Math.sin(f.tilt);
        const fy = cy + lx * Math.sin(f.tilt) + ly * Math.cos(f.tilt);
        drawOrbitalCrystalFragment(fx, fy, f.rot, f.size, 0.78, f.tone, f.phase);
      }
      for (let i = 0; i < petals.length; i += 1) {
        if (!petals[i].active) continue;
        drawRosePetal(petals[i], 0.78);
      }
    };

    if (reduced) {
      renderStaticReducedScene();
      const onReducedResize = () => {
        setupSize();
        renderStaticReducedScene();
      };
      window.addEventListener('resize', onReducedResize, { passive: true });
      return () => {
        triggerKeyboardRoseRef.current = null;
        if (resizeObsTimeout !== null) window.clearTimeout(resizeObsTimeout);
        bodyResizeObserver?.disconnect();
        window.removeEventListener('resize', onReducedResize);
      };
    }

    const onScroll = () => {
      targetScrollY = window.scrollY;
    };

    const isOverInteractiveUi = (target: EventTarget | null) =>
      target instanceof Element && !!target.closest(INTERACTIVE_BLOCKER);

    const onPointerDown = (e: PointerEvent) => {
      if (e.button > 0) return;
      if (isOverInteractiveUi(e.target)) return;
      const dist = Math.hypot(e.clientX - lastCrystalX, e.clientY - lastCrystalY);
      if (dist <= lastRoseHitRadius) {
        isPressingRose = true;
        pressHoldElapsed = 0;
        pressStartedClosed = roseLockedClosed;
        if (!pressStartedClosed) {
          beginRoseClose();
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        pointerX = e.clientX;
        pointerY = e.clientY;
        mouseNormX = (e.clientX / Math.max(1, width)) * 2 - 1;
        mouseNormY = (e.clientY / Math.max(1, height)) * 2 - 1;
        pointerActive = true;
      }

      const dist = Math.hypot(e.clientX - lastCrystalX, e.clientY - lastCrystalY);
      const insideRose = dist <= lastRoseHitRadius && !isOverInteractiveUi(e.target);
      isHoveringRose = insideRose;

      // If user is holding & drags off the rose after a long press, ensure closure completes before blooming
      if (isPressingRose && !pressStartedClosed && pressHoldElapsed >= 0.36 && dist > lastRoseHitRadius * 1.18) {
        isPressingRose = false;
        if (closeTimeline >= 1) {
          triggerBloomRelease();
        } else {
          roseLockedClosed = true;
          pendingReopenAfterClose = true;
        }
      }
    };

    const onPointerUpOrCancel = () => {
      if (!isPressingRose) return;
      isPressingRose = false;
      if (pressStartedClosed) {
        pressStartedClosed = false;
        if (closeTimeline >= 1) {
          triggerBloomRelease();
        } else {
          roseLockedClosed = true;
          pendingReopenAfterClose = true;
        }
        return;
      }
      // Click or press release: ensure 100% closure into the bud, then automatically bloom open with petal burst
      if (pressHoldElapsed >= 0.36 && closeTimeline >= 1) {
        triggerBloomRelease();
      } else {
        roseLockedClosed = true;
        pendingReopenAfterClose = true;
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
      isHoveringRose = false;
      mouseNormX = 0;
      mouseNormY = 0;
      if (isPressingRose) {
        onPointerUpOrCancel();
      }
    };

    const onResize = () => {
      setupSize();
      measureSections();
    };

    const dtFactor = (dtSec: number) => dtSec * 60;

    const frame = (now: number) => {
      rafId = null;
      if (hidden) return;

      const dt = Math.min(34, Math.max(1, now - lastTime));
      const dtSec = dt / 1000;
      lastTime = now;
      clock += dtSec;

      const scrollDamp = dampFactor(10.5, dtSec);
      const mouseDamp = dampFactor(4.6, dtSec);
      const weightDamp = dampFactor(5.6, dtSec);

      smoothScrollY += (targetScrollY - smoothScrollY) * scrollDamp;
      smoothScrollNorm = clamp(smoothScrollY / maxScroll, 0, 1);
      const viewMidY = smoothScrollY + height * 0.46;
      smoothMouseX += (mouseNormX - smoothMouseX) * mouseDamp;
      smoothMouseY += (mouseNormY - smoothMouseY) * mouseDamp;

      // Chapter influence weights smoothly damped
      const rawHeroW = sectionBell(viewMidY, sectionMap.home, 150);
      const rawAboutW = sectionBell(viewMidY, sectionMap.about, 170);
      const rawEduW = sectionBell(viewMidY, sectionMap.education, 170);
      const rawEduProg = sectionProgress(viewMidY, sectionMap.education);
      const rawSkillsW = sectionBell(viewMidY, sectionMap.skills, 200);
      const rawExpW = sectionBell(viewMidY, sectionMap.experience, 170);
      const rawServicesW = sectionBell(viewMidY, sectionMap.services, 190);
      const rawSilkConnectW = clamp(Math.max(rawExpW * 0.85, rawServicesW), 0, 1);
      const rawProjectsW = sectionBell(viewMidY, sectionMap.projects, 200);
      const rawAchievementsW = sectionBell(viewMidY, sectionMap.achievements, 190);
      const rawAchievementsProg = sectionProgress(viewMidY, sectionMap.achievements);
      const rawContactW = Math.max(
        sectionBell(viewMidY, sectionMap.contact, 200),
        clamp((smoothScrollNorm - 0.88) / 0.12, 0, 1)
      );

      sHeroW += (rawHeroW - sHeroW) * weightDamp;
      sAboutW += (rawAboutW - sAboutW) * weightDamp;
      sEduW += (rawEduW - sEduW) * weightDamp;
      sEduProg += (rawEduProg - sEduProg) * weightDamp;
      sSkillsW += (rawSkillsW - sSkillsW) * weightDamp;
      sSilkConnectW += (rawSilkConnectW - sSilkConnectW) * weightDamp;
      sProjectsW += (rawProjectsW - sProjectsW) * weightDamp;
      sAchievementsW += (rawAchievementsW - sAchievementsW) * weightDamp;
      sAchievementsProg += (rawAchievementsProg - sAchievementsProg) * weightDamp;
      sContactW += (rawContactW - sContactW) * weightDamp;

      const heroW = sHeroW;
      const aboutW = sAboutW;
      const eduW = sEduW;
      const eduProg = sEduProg;
      const skillsW = sSkillsW;
      const silkConnectW = sSilkConnectW;
      const projectsW = sProjectsW;
      const achievementsW = sAchievementsW;
      const achievementsProg = sAchievementsProg;
      const contactW = sContactW;

      // ------------------------------------------------------------------
      // 1. SMOOTH PERIMETER-FRAMED ROSE POSITION & SCALE
      // Keeps Crystal Rose clearly visible around open viewport areas without being hidden center-on behind cards
      // ------------------------------------------------------------------
      const targetPosX = isMobileViewport
        ? 50
        : 84 - aboutW * 68 - skillsW * 68 - projectsW * 68 + eduW * 2 + silkConnectW * 2 - contactW * 4 + smoothMouseX * 2.1;
      const targetPosY = isMobileViewport
        ? 44
        : 27 + aboutW * 16 + eduW * 14 + skillsW * 20 + silkConnectW * 18 + projectsW * 21 + contactW * 24 + smoothMouseY * 1.8;
      const flowerScaleBase = isMobileViewport ? 0.68 : 1.04;
      const targetScale =
        flowerScaleBase *
        (0.92 +
          heroW * 0.06 +
          aboutW * 0.1 +
          skillsW * 0.24 +
          projectsW * 0.18 +
          contactW * 0.22);

      const flowerDamp = dampFactor(5.8, dtSec);
      smoothFlowerX += (targetPosX - smoothFlowerX) * flowerDamp;
      smoothFlowerY += (targetPosY - smoothFlowerY) * flowerDamp;
      smoothFlowerScale += (targetScale - smoothFlowerScale) * flowerDamp;

      const fPosX = clamp(smoothFlowerX, isMobileViewport ? 35 : 11, isMobileViewport ? 65 : 89);
      const fPosY = clamp(smoothFlowerY, 20, 74);
      const flowerScale = smoothFlowerScale;
      const crystalScreenX = (fPosX / 100) * width;
      const crystalScreenY = (fPosY / 100) * height;

      // ------------------------------------------------------------------
      // 1B. LIVING ROSE CLOSING / BUD PAUSE / BLOOMING STATE + CHAPTER TRANSITION BURSTS
      // ------------------------------------------------------------------
      if (isPressingRose) {
        pressHoldElapsed += dtSec;
      }

      const wantsClosed = isPressingRose ? true : roseLockedClosed;
      const CLOSE_DURATION = 0.62;
      const BUD_PAUSE_DURATION = 0.14;
      const OPEN_DURATION = 0.76;

      if (wantsClosed) {
        closeTimeline = Math.min(1, closeTimeline + dtSec / CLOSE_DURATION);
        if (closeTimeline >= 1) {
          if (!budCompleteEmitted) {
            budCompleteEmitted = true;
            emitCenterSparks(
              crystalScreenX,
              crystalScreenY,
              compactMode ? 5 : 8,
              0.62,
              ['pearl', 'blush', 'lavender']
            );
          }
          if (pendingReopenAfterClose && !isPressingRose) {
            budHoldTimer += dtSec;
            if (budHoldTimer >= BUD_PAUSE_DURATION) {
              pendingReopenAfterClose = false;
              triggerBloomRelease();
            }
          }
        }
      } else {
        closeTimeline = Math.max(0, closeTimeline - dtSec / OPEN_DURATION);
        if (closeTimeline < 0.95) budCompleteEmitted = false;
      }

      if (secondaryBurstTimer > 0) {
        secondaryBurstTimer -= dtSec;
        if (secondaryBurstTimer <= 0) {
          secondaryBurstTimer = 0;
          emitBloomPetalRing(compactMode ? 5 : 10, 'inner', Math.PI / (compactMode ? 5 : 10) + 0.18);
          emitCenterSparks(
            crystalScreenX,
            crystalScreenY,
            compactMode ? 5 : 9,
            0.95,
            ['blush', 'pearl', 'rose']
          );
        }
      }

      closeInner = easeInOutCubic(clamp(closeTimeline / 0.78, 0, 1));
      closeOuter = easeInOutCubic(clamp((closeTimeline - 0.14) / 0.86, 0, 1));
      const budGlowProgress = smoothstep(clamp((closeTimeline - 0.72) / 0.28, 0, 1));
      bloomPulse = Math.max(0, bloomPulse - dtSec * 0.85);
      hoverGlow += ((isHoveringRose && !wantsClosed ? 1 : 0) - hoverGlow) * dampFactor(7, dtSec);

      // Detect chapter crossing bursts at key milestone transitions
      let currentChapter = 'home';
      const chapterCandidates: Array<[string, number]> = [
        ['home', heroW],
        ['about', aboutW],
        ['education', eduW],
        ['skills', skillsW],
        ['services', silkConnectW],
        ['projects', projectsW],
        ['achievements', achievementsW],
        ['contact', contactW],
      ];
      let maxW = 0.42;
      for (const [id, w] of chapterCandidates) {
        if (w > maxW) {
          maxW = w;
          currentChapter = id;
        }
      }
      if (lastActiveChapter === null) {
        lastActiveChapter = currentChapter;
      } else if (
        currentChapter !== lastActiveChapter &&
        clock > 1.4 &&
        clock - lastTransitionBurstClock >= 1.5
      ) {
        lastActiveChapter = currentChapter;
        lastTransitionBurstClock = clock;
        if (
          currentChapter === 'about' ||
          currentChapter === 'skills' ||
          currentChapter === 'projects' ||
          currentChapter === 'contact'
        ) {
          emitCenterSparks(
            crystalScreenX,
            crystalScreenY,
            compactMode ? 4 : 6,
            0.78,
            ['lavender', 'blush', 'pearl']
          );
        }
      }

      lastCrystalX = crystalScreenX;
      lastCrystalY = crystalScreenY;
      lastRoseHitRadius = (isMobileViewport ? 118 : 154) * clamp(flowerScale, 0.72, 1.32);

      // ------------------------------------------------------------------
      // 2. CANVAS ATMOSPHERE: VOLUMETRIC LIGHT, RAYS, 3D SILK, FRAGMENTS & PETALS
      // ------------------------------------------------------------------
      ctx.clearRect(0, 0, width, height);

      const closeGlowDim =
        1 - closeOuter * 0.18 + budGlowProgress * 0.22 + bloomPulse * 0.22 + hoverGlow * 0.1;
      const mainGlowR = (compactMode ? 310 : 580) * clamp(flowerScale, 0.72, 1.35);
      const gMain = ctx.createRadialGradient(crystalScreenX, crystalScreenY, 0, crystalScreenX, crystalScreenY, mainGlowR);
      const glowStrength =
        palette.glowAlpha * (0.86 + skillsW * 0.24 + contactW * 0.28) * closeGlowDim;
      gMain.addColorStop(0, `rgba(${palette.blushRgb}, ${(glowStrength * 0.78).toFixed(3)})`);
      gMain.addColorStop(0.38, `rgba(${palette.roseRgb}, ${(glowStrength * 0.44).toFixed(3)})`);
      gMain.addColorStop(0.75, `rgba(${palette.pearlRgb}, ${(glowStrength * 0.14).toFixed(3)})`);
      gMain.addColorStop(1, `rgba(${palette.roseRgb}, 0)`);
      ctx.fillStyle = gMain;
      ctx.fillRect(0, 0, width, height);

      // Final Contact luminous focal convergence halo
      if (contactW > 0.08) {
        const focalX = width * 0.5;
        const focalY = height * 0.56;
        const focalR = (compactMode ? 210 : 380) * (0.8 + contactW * 0.25);
        const gContact = ctx.createRadialGradient(focalX, focalY, 0, focalX, focalY, focalR);
        gContact.addColorStop(0, `rgba(${palette.lavenderRgb}, ${(contactW * 0.14).toFixed(3)})`);
        gContact.addColorStop(0.42, `rgba(${palette.blushRgb}, ${(contactW * 0.11).toFixed(3)})`);
        gContact.addColorStop(1, `rgba(${palette.roseRgb}, 0)`);
        ctx.fillStyle = gContact;
        ctx.fillRect(0, 0, width, height);
      }

      const secX = width * (0.18 + projectsW * 0.64 - smoothMouseX * 0.03);
      const secY = height * (0.72 - eduW * 0.2 - smoothMouseY * 0.03);
      const gSec = ctx.createRadialGradient(secX, secY, 0, secX, secY, compactMode ? 220 : 420);
      gSec.addColorStop(0, `rgba(${palette.pearlRgb}, ${(palette.glowAlpha * 0.45).toFixed(3)})`);
      gSec.addColorStop(0.5, `rgba(${palette.roseRgb}, ${(palette.glowAlpha * 0.26).toFixed(3)})`);
      gSec.addColorStop(1, `rgba(${palette.roseRgb}, 0)`);
      ctx.fillStyle = gSec;
      ctx.fillRect(0, 0, width, height);

      // Soft diagonal light rays behind the crystal rose
      drawVolumetricCrystalRays(crystalScreenX, crystalScreenY, flowerScale);

      // Ambient fluid horizontal silk across viewport
      drawLiquidSilkRibbon(0.28, 28 + silkConnectW * 14, 2.0, 0.2, 18, heroW + silkConnectW * 0.5, 0.6);
      if (!compactMode) {
        drawLiquidSilkRibbon(0.68, 34 + silkConnectW * 18, 2.3, 2.4, 22, silkConnectW + contactW * 0.65, 0.85);
      }

      // Sparse floating dust motes (+ Contact gentle convergence drift)
      for (let i = 0; i < dustMotes.length; i += 1) {
        const d = dustMotes[i];
        d.phase += 0.02 * dtFactor(dtSec);
        d.x += d.vx * dtFactor(dtSec);
        d.y += (d.vy - smoothScrollNorm * 0.03) * dtFactor(dtSec);

        if (contactW > 0.35) {
          const focalX = width * 0.5;
          const focalY = height * 0.56;
          const dxc = focalX - d.x;
          const dyc = focalY - d.y;
          const distC = Math.hypot(dxc, dyc);
          if (distC > 32 && distC < width * 0.45) {
            const pull = contactW * 0.08 * d.depth;
            d.x += (dxc / distC) * pull * dtFactor(dtSec);
            d.y += (dyc / distC) * pull * dtFactor(dtSec);
          }
        }

        if (d.cooldown > 0) d.cooldown = Math.max(0, d.cooldown - dtSec);

        if (pointerActive && !compactMode) {
          const dxm = pointerX - d.x;
          const dym = pointerY - d.y;
          const dist = Math.hypot(dxm, dym);
          if (dist < 150 && d.cooldown <= 0) {
            d.gather = Math.min(1, d.gather + dtSec * 1.5);
            if (dist > 26) {
              const pull = (1 - dist / 150) * 0.26 * d.depth;
              d.x += (dxm / dist) * pull * dtFactor(dtSec);
              d.y += (dym / dist) * pull * dtFactor(dtSec);
            } else {
              d.cooldown = 2.8;
              d.gather = 0;
              d.vx += (Math.random() - 0.5) * 0.45;
              d.vy -= 0.18;
            }
          } else {
            d.gather = Math.max(0, d.gather - dtSec * 1.2);
          }
        } else {
          d.gather = Math.max(0, d.gather - dtSec);
        }

        d.vx *= Math.exp(-0.48 * dtSec);
        if (Math.abs(d.vy) > 0.25) d.vy *= Math.exp(-0.9 * dtSec);

        if (d.x < -20) d.x = width + 20;
        if (d.x > width + 20) d.x = -20;
        if (d.y < -20) d.y = height + 20;
        if (d.y > height + 20) d.y = -20;

        const twinkle = 0.48 + 0.52 * Math.sin(d.phase) + d.gather * 0.24;
        const rgb =
          d.tone === 'pearl'
            ? palette.pearlRgb
            : d.tone === 'blush'
              ? palette.blushRgb
              : palette.roseRgb;
        const alpha = clamp((0.28 + d.depth * 0.42) * twinkle, 0.12, isLight ? 0.66 : 0.72);

        const gDot = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.size * 2.5);
        gDot.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`);
        gDot.addColorStop(0.5, `rgba(${rgb}, ${(alpha * 0.4).toFixed(3)})`);
        gDot.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = gDot;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3D orbital translucent crystal gem fragments circling the rose
      const focalFrag = 540;
      for (let i = 0; i < crystalFragments.length; i += 1) {
        const f = crystalFragments[i];
        f.angle += f.speed * dtSec;
        f.rot += f.rotVel * dtSec;
        f.phase += dtSec * 1.3;

        const rx = f.orbitRx * flowerScale;
        const ry = f.orbitRy * flowerScale;
        const lx = Math.cos(f.angle) * rx;
        const ly = Math.sin(f.angle) * ry;
        const lz = Math.sin(f.angle + f.inclination) * (rx * 0.42);
        const cosT = Math.cos(f.tilt);
        const sinT = Math.sin(f.tilt);
        const pScale = focalFrag / Math.max(220, focalFrag - lz);

        const fx = crystalScreenX + (lx * cosT - ly * sinT) * pScale;
        const fy = crystalScreenY + (lx * sinT + ly * cosT) * pScale;
        const depthAlpha = clamp(0.46 + (lz / Math.max(1, rx * 0.42)) * 0.36, 0.28, 0.95);

        drawOrbitalCrystalFragment(
          fx,
          fy,
          f.rot,
          f.size * pScale * clamp(flowerScale, 0.74, 1.18),
          depthAlpha,
          f.tone,
          f.phase
        );
      }

      // Dynamic scroll-progress petal density (controlled cap, mobile optimized)
      const targetActiveCount = compactMode
        ? Math.round(lerp(4, maxAmbientPetals, smoothScrollNorm * 0.8 + contactW * 0.2))
        : Math.round(
            lerp(
              6,
              maxAmbientPetals,
              clamp(smoothScrollNorm * 0.65 + (skillsW + projectsW + contactW) * 0.2, 0, 1)
            )
          );

      // Update & render ambient petals + bloom wave petals
      const updateAndDrawPetalList = (list: RosePetal[], removeOnEnd: boolean) => {
        for (let i = list.length - 1; i >= 0; i -= 1) {
          const p = list[i];
          if (!p.active) continue;

          p.life += dtSec / p.duration;
          const outOfBounds = p.y > height + 44 || p.x < -64 || p.x > width + 64;

          if (p.life >= 1 || outOfBounds) {
            if (removeOnEnd) {
              list.splice(i, 1);
              continue;
            }
            if (i < targetActiveCount) {
              spawnPetalFromCrystal(p, crystalScreenX, crystalScreenY, 0);
            } else {
              p.active = false;
              continue;
            }
          }

          // Some fading petals dissolve gracefully into tiny luminous particles
          if (p.dissolvesToDust && !p.dissolvedEmitted && p.life >= 0.74) {
            p.dissolvedEmitted = true;
            emitCenterSparks(p.x, p.y, compactMode ? 2 : 3, 0.42, ['pearl', 'blush']);
          }

          const sway =
            Math.sin(clock * p.swayFreqA + p.swayPhaseA) * p.swayAmp +
            Math.cos(clock * p.swayFreqB + p.swayPhaseB) * (p.swayAmp * 0.55);
          const curve = Math.sin(p.life * Math.PI * 2 * p.curveFreq + p.curvePhase) * p.curveAmp;

          // Subtle convergence steer toward luminous focal point during Contact section
          let convergeVx = 0;
          let convergeVy = 0;
          if (!p.isBloomBurst && contactW > 0.35) {
            const focalX = width * 0.5;
            const focalY = height * 0.56;
            const dx = focalX - p.x;
            const dy = focalY - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 34) {
              const pull = contactW * 0.14 * p.depth;
              convergeVx = (dx / dist) * pull;
              convergeVy = (dy / dist) * pull;
            }
          }

          if (p.isBloomBurst) {
            const dragRate = p.life < 0.25 ? 0.68 : 0.42;
            p.vx *= Math.exp(-dragRate * dtSec);
            p.vy = p.vy * Math.exp(-dragRate * dtSec) + 0.12 * dtSec;
          }

          p.x += (p.vx + sway * 0.52 + curve * 0.4 + convergeVx) * dtFactor(dtSec);
          p.y +=
            (p.vy -
              smoothScrollNorm * 0.02 +
              Math.sin(clock * 0.45 + p.swayPhaseB) * 0.05 +
              convergeVy) *
            dtFactor(dtSec);
          p.rot += p.rotVel * dtFactor(dtSec);
          p.flutterPhase += p.flutterSpeed * dtSec;

          const fadeIn = clamp(p.life / (p.isBloomBurst ? 0.06 : 0.16), 0, 1);
          const fadeOut = clamp((1 - p.life) / (p.dissolvesToDust ? 0.34 : 0.25), 0, 1);
          const depthOpacity = p.isBloomBurst ? 0.52 + p.depth * 0.44 : 0.38 + p.depth * 0.48;
          const alpha = fadeIn * fadeOut * depthOpacity * (isLight ? 0.98 : 0.94);
          drawRosePetal(p, alpha);
        }
      };

      // Reactivate dormant ambient slots if scroll density increases
      for (let i = 0; i < petals.length; i += 1) {
        if (i < targetActiveCount && !petals[i].active) {
          spawnPetalFromCrystal(petals[i], crystalScreenX, crystalScreenY, 0);
        }
      }

      updateAndDrawPetalList(petals, false);
      updateAndDrawPetalList(bloomPetals, true);

      // Update & render glowing center / dissolution / transition particles
      for (let i = centerParticles.length - 1; i >= 0; i -= 1) {
        const pt = centerParticles[i];
        pt.life += dtSec / pt.duration;
        if (pt.life >= 1) {
          centerParticles.splice(i, 1);
          continue;
        }
        pt.vx *= Math.exp(-pt.drag * dtSec);
        pt.vy *= Math.exp(-pt.drag * dtSec);
        pt.x += pt.vx * dtFactor(dtSec);
        pt.y += pt.vy * dtFactor(dtSec);

        const fade = Math.sin(pt.life * Math.PI);
        const rgb =
          pt.tone === 'pearl'
            ? palette.pearlRgb
            : pt.tone === 'lavender'
              ? palette.lavenderRgb
              : pt.tone === 'blush'
                ? palette.blushRgb
                : palette.roseRgb;
        const alpha = clamp(fade * 0.88, 0, 0.92);
        const r = pt.size * (0.75 + fade * 0.65);

        const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r * 2.4);
        grad.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.9).toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(${rgb}, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // ------------------------------------------------------------------
      // 3. SIGNATURE CENTERPIECE: THE EVOLVING 3D CRYSTAL ROSE
      // Decoupled transform hierarchy: Position -> Scale -> Mouse 3D Tilt -> Clockwise Spin -> Petal Hinges
      // ------------------------------------------------------------------
      const flowerOpacity = isLight
        ? clamp(0.92 + skillsW * 0.04 + contactW * 0.04, 0.88, 0.99)
        : clamp(0.84 + skillsW * 0.1 + contactW * 0.1 - heroW * 0.04, 0.78, 0.97);

      if (flowerPosRef.current) {
        flowerPosRef.current.style.transform = `translate3d(calc(${fPosX.toFixed(2)}vw - 50%), calc(${fPosY.toFixed(2)}vh - 50%), 0)`;
        flowerPosRef.current.style.opacity = flowerOpacity.toFixed(3);
      }

      if (flowerScaleRef.current) {
        const interactiveScale =
          flowerScale * (1 - closeOuter * 0.06 + bloomPulse * 0.06 + hoverGlow * 0.025);
        flowerScaleRef.current.style.transform = `scale(${interactiveScale.toFixed(3)})`;
      }

      if (flowerMouseTiltRef.current) {
        const tiltX = 18 - skillsW * 11 - projectsW * 13 - contactW * 8 + smoothMouseY * -8.5;
        const tiltY = -9 + smoothMouseX * 12.5 + Math.sin(clock * 0.3) * 5;
        flowerMouseTiltRef.current.style.transform = `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      }

      // Clockwise slow rotation (+clock)
      if (flowerStageRef.current) {
        const spinZ = clock * 3.6 + smoothScrollNorm * 88 - closeOuter * 10 + bloomPulse * 8;
        flowerStageRef.current.style.transform = `rotateZ(${spinZ.toFixed(2)}deg)`;
      }

      // Individual staggered organic petal folding FORWARD (+Z toward camera) into a completely closed crystal bud
      // In CSS 3D (petal extends along -Y from base 50% 100%): z_tip = -L * sin(rotateX),
      // so negative rotateX beyond -90deg folds petal tips FORWARD and INWARD across the bud apex.
      const baseBreath = Math.sin(clock * 0.56) * 5.4;
      const sectionExpansion = skillsW * 16 + projectsW * 13 + contactW * 20;
      const openOuterAperture = clamp(48 + baseBreath - sectionExpansion * 0.72 - bloomPulse * 14, 10, 62);
      const openOuterSpread = 1 + skillsW * 0.32 + projectsW * 0.18 + contactW * 0.24 + bloomPulse * 0.18;

      for (let i = 0; i < OUTER_PETAL_ANGLES.length; i += 1) {
        const el = outerPetalRefs.current[i];
        if (!el) continue;
        const pPhase = clock * 0.58 + i * 0.78;
        const staggerStart = 0.14 + (i / OUTER_PETAL_ANGLES.length) * 0.14;
        const petalClose = easeInOutCubic(clamp((closeTimeline - staggerStart) / 0.72, 0, 1));
        const waveMod = 1 - petalClose;
        const isInnerOuterLayer = i % 2 === 0;
        const targetTilt = isInnerOuterLayer ? -100.3 : -100.5;
        const targetRadialY = isInnerOuterLayer ? -21.0 : -22.5;
        const targetZ = isInnerOuterLayer ? 6.5 : 4.5;
        const tilt =
          lerp(openOuterAperture, targetTilt, petalClose) +
          (Math.sin(pPhase) * 3.6 + Math.cos(clock * 0.34 - i * 0.5) * 1.4) * waveMod;
        const zDepth = lerp(Math.sin(pPhase + 0.6) * 4.5, targetZ, petalClose);
        const featherY = Math.cos(pPhase) * 3.4 * waveMod + petalClose * 7.5;
        const yRadial =
          lerp(-21 * openOuterSpread, targetRadialY, petalClose) -
          Math.sin(pPhase) * 2.4 * waveMod;
        const pScale = 1 - petalClose * (isInnerOuterLayer ? 0.08 : 0.07) + bloomPulse * 0.04 * waveMod;
        el.style.transform = `translate3d(0, ${yRadial.toFixed(1)}px, ${zDepth.toFixed(1)}px) rotateX(${tilt.toFixed(2)}deg) rotateY(${featherY.toFixed(2)}deg) scale(${pScale.toFixed(3)})`;
      }

      const openInnerAperture = clamp(32 + baseBreath * 0.72 - sectionExpansion * 0.5 - bloomPulse * 11, 8, 48);
      const openInnerSpread = 1 + (openOuterSpread - 1) * 0.85;
      for (let i = 0; i < INNER_PETAL_ANGLES.length; i += 1) {
        const el = innerPetalRefs.current[i];
        if (!el) continue;
        const pPhase = clock * 0.64 + i * 1.04 + 0.8;
        const staggerStart = (i / INNER_PETAL_ANGLES.length) * 0.12;
        const petalClose = easeInOutCubic(clamp((closeTimeline - staggerStart) / 0.68, 0, 1));
        const waveMod = 1 - petalClose;
        const isDeepInnerLayer = i % 2 === 0;
        const targetTilt = isDeepInnerLayer ? -100.0 : -100.4;
        const targetRadialY = isDeepInnerLayer ? -13.5 : -14.5;
        const targetZ = isDeepInnerLayer ? 7.5 : 6.0;
        const tilt = lerp(openInnerAperture, targetTilt, petalClose) + Math.sin(pPhase) * 2.9 * waveMod;
        const zDepth = lerp(11 + Math.cos(pPhase) * 3.6, targetZ, petalClose);
        const featherY = Math.sin(pPhase) * 2.8 * waveMod - petalClose * 8.5;
        const yRadial =
          lerp(-14.5 * openInnerSpread, targetRadialY, petalClose) -
          Math.sin(pPhase) * 1.6 * waveMod;
        const pScale = 1 - petalClose * 0.12 + bloomPulse * 0.045 * waveMod;
        el.style.transform = `translate3d(0, ${yRadial.toFixed(1)}px, ${zDepth.toFixed(1)}px) rotateX(${tilt.toFixed(2)}deg) rotateY(${featherY.toFixed(2)}deg) scale(${pScale.toFixed(3)})`;
      }

      // Counter-rotating jewel heart (tucks inside closed bud)
      if (flowerCoreRef.current) {
        const coreScale =
          (0.96 + Math.sin(clock * 1.25) * 0.08 + contactW * 0.18 + skillsW * 0.14) *
          (1 - closeInner * 0.34 + bloomPulse * 0.18);
        const coreZ = 30 - closeInner * 18 + bloomPulse * 5;
        flowerCoreRef.current.style.opacity = clamp(1 - closeInner * 0.54 + bloomPulse * 0.16, 0.4, 1).toFixed(2);
        flowerCoreRef.current.style.transform = `translateZ(${coreZ.toFixed(1)}px) scale(${coreScale.toFixed(3)}) rotateZ(${(-clock * 14).toFixed(1)}deg)`;
      }

      // Breathing ambient rose halo & subtle luminous glow as the rose reaches full bud closure or blooms open
      if (flowerAuraRef.current) {
        const auraOp = clamp(
          (0.5 + Math.sin(clock * 0.42) * 0.08 + skillsW * 0.2 + contactW * 0.24) *
            (1 - closeOuter * 0.16 + budGlowProgress * 0.28 + bloomPulse * 0.28 + hoverGlow * 0.12),
          0.3,
          0.98
        );
        const auraScale =
          (0.98 + Math.sin(clock * 0.42) * 0.045) *
          (1 - closeOuter * 0.15 + budGlowProgress * 0.07 + bloomPulse * 0.18);
        flowerAuraRef.current.style.opacity = auraOp.toFixed(2);
        flowerAuraRef.current.style.transform = `scale(${auraScale.toFixed(3)})`;
      }
      if (flowerInnerGlowRef.current) {
        const innerGlowOp = clamp(
          (0.66 + Math.sin(clock * 0.58 + 0.9) * 0.16 + contactW * 0.18) *
            (1 - closeInner * 0.32 + budGlowProgress * 0.36 + bloomPulse * 0.34 + hoverGlow * 0.1),
          0.28,
          1
        );
        const innerGlowScale =
          (0.96 + Math.sin(clock * 0.52) * 0.07) *
          (1 - closeInner * 0.2 + budGlowProgress * 0.12 + bloomPulse * 0.22);
        const innerGlowZ = 16 + budGlowProgress * 22 + bloomPulse * 8;
        flowerInnerGlowRef.current.style.opacity = innerGlowOp.toFixed(2);
        flowerInnerGlowRef.current.style.transform = `translateZ(${innerGlowZ.toFixed(1)}px) scale(${innerGlowScale.toFixed(3)})`;
      }
      if (flowerShimmerRef.current) {
        const shimmerAngle = (clock * 10) % 360;
        const shimmerOp =
          (0.36 + 0.18 * Math.sin(clock * 0.48)) *
          (1 - closeOuter * 0.28 + budGlowProgress * 0.24 + bloomPulse * 0.28);
        const shimmerZ = 34 - closeInner * 18 + budGlowProgress * 12;
        flowerShimmerRef.current.style.opacity = clamp(shimmerOp, 0.18, 0.85).toFixed(2);
        flowerShimmerRef.current.style.transform = `translateZ(${shimmerZ.toFixed(1)}px) rotate(${shimmerAngle.toFixed(1)}deg)`;
      }

      // ------------------------------------------------------------------
      // 4. SECTION ARCHITECTURAL OVERLAYS & RESTRAINED SIDE CRYSTAL PRISMS
      // ------------------------------------------------------------------
      if (aboutPortalRef.current) {
        aboutPortalRef.current.style.opacity = (aboutW * 0.85).toFixed(2);
        if (aboutW > 0.02) {
          aboutPortalRef.current.style.transform = `translate3d(${(smoothMouseX * -12).toFixed(1)}px, ${(smoothMouseY * -8).toFixed(1)}px, 0) scale(${(0.86 + aboutW * 0.2).toFixed(3)})`;
          for (let i = 0; i < 3; i += 1) {
            const layer = portalLayerRefs.current[i];
            if (!layer) continue;
            const rot = clock * (i % 2 === 0 ? 4.2 : -5.2) + aboutW * (i + 1) * 16;
            const z = i * 28 * aboutW;
            layer.style.transform = `translateZ(${z.toFixed(1)}px) rotateZ(${rot.toFixed(1)}deg) scale(${(1 - i * 0.16 + aboutW * 0.08).toFixed(3)})`;
          }
        }
      }

      if (eduTimelineRef.current) {
        eduTimelineRef.current.style.opacity = eduW.toFixed(2);
        if (eduW > 0.02) {
          for (let i = 0; i < 4; i += 1) {
            const shard = eduShardRefs.current[i];
            if (!shard) continue;
            const lit = clamp(eduProg * 4.2 - i * 0.72, isLight ? 0.56 : 0.22, 1);
            const driftY = Math.sin(clock * 1.0 + i * 1.2) * 4.5;
            shard.style.opacity = lit.toFixed(2);
            shard.style.transform = `translate3d(0, ${driftY.toFixed(1)}px, ${(lit * 22).toFixed(1)}px) scale(${(0.86 + lit * 0.2).toFixed(2)}) rotateY(${(smoothMouseX * 10).toFixed(1)}deg)`;
          }
        }
      }

      if (servicesRibbonsRef.current) {
        servicesRibbonsRef.current.style.opacity = clamp(silkConnectW * 0.82, 0, 0.82).toFixed(2);
        if (silkConnectW > 0.02) {
          servicesRibbonsRef.current.style.transform = `translate3d(${(smoothMouseX * 9).toFixed(1)}px, ${((0.5 - silkConnectW) * 16).toFixed(1)}px, 0)`;
        }
      }

      if (projectsGalleryRef.current) {
        projectsGalleryRef.current.style.opacity = clamp(projectsW * 0.82, 0, 0.82).toFixed(2);
        if (projectsW > 0.02) {
          projectsGalleryRef.current.style.transform = `translate3d(${(smoothMouseX * -10).toFixed(1)}px, ${(smoothMouseY * -8).toFixed(1)}px, 0)`;
        }
      }

      if (achievementsArcRef.current) {
        achievementsArcRef.current.style.opacity = achievementsW.toFixed(2);
        if (achievementsW > 0.02) {
          for (let i = 0; i < 4; i += 1) {
            const mEl = milestoneCrystalRefs.current[i];
            if (!mEl) continue;
            const lit = clamp(achievementsProg * 3.8 - i * 0.65, isLight ? 0.56 : 0.24, 1);
            const bob = Math.sin(clock * 1.1 + i) * 4.5;
            mEl.style.opacity = lit.toFixed(2);
            mEl.style.transform = `translate3d(0, ${bob.toFixed(1)}px, 0) scale(${(0.86 + lit * 0.22).toFixed(2)})`;
          }
        }
      }

      if (contactPathsRef.current) {
        contactPathsRef.current.style.opacity = clamp(contactW * 0.92, 0, 0.92).toFixed(2);
        if (contactW > 0.02) {
          contactPathsRef.current.style.transform = `translate3d(0, ${((1 - contactW) * 24).toFixed(1)}px, 0)`;
        }
      }

      const shardConfigs = [
        { mx: 15, my: -12, scrollY: -95, rotBase: -18, freq: 0.56 },
        { mx: -18, my: 14, scrollY: 82, rotBase: 24, freq: 0.44 },
        { mx: 12, my: 14, scrollY: -70, rotBase: -28, freq: 0.5 },
        { mx: -14, my: -10, scrollY: 92, rotBase: 14, freq: 0.4 },
      ];
      for (let i = 0; i < shardConfigs.length; i += 1) {
        const el = shardRefs.current[i];
        if (!el) continue;
        const cfg = shardConfigs[i];
        const fy = Math.sin(clock * cfg.freq + i * 1.7) * 9;
        const rotZ = cfg.rotBase + Math.sin(clock * 0.34 + i) * 5 + smoothScrollNorm * (i % 2 === 0 ? 18 : -18);
        const rotY = smoothMouseX * 12 + Math.cos(clock * 0.42 + i) * 8;
        const tx = smoothMouseX * cfg.mx;
        const ty = smoothMouseY * cfg.my + fy + (smoothScrollNorm - 0.5) * cfg.scrollY;
        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateZ(${rotZ.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg)`;
      }

      rafId = window.requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden && rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUpOrCancel, { passive: true });
    window.addEventListener('pointercancel', onPointerUpOrCancel, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      triggerKeyboardRoseRef.current = null;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (resizeObsTimeout !== null) window.clearTimeout(resizeObsTimeout);
      bodyResizeObserver?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUpOrCancel);
      window.removeEventListener('pointercancel', onPointerUpOrCancel);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reduced, isLight]);

  return (
    <div
      aria-hidden={reduced ? 'true' : undefined}
      className="pointer-events-none fixed inset-0 z-[2] overflow-hidden select-none"
    >
      {!reduced && (
        <button
          type="button"
          onClick={() => triggerKeyboardRoseRef.current?.()}
          aria-label={
            lang === 'ar'
              ? 'تفاعل مع الوردة الكريستالية: إغلاق وتفتّح البتلات'
              : 'Interact with the Living Crystal Rose: close and bloom petals'
          }
          className="sr-only pointer-events-auto focus:not-sr-only focus:fixed focus:top-20 focus:end-4 focus:z-[75] focus:rounded-full focus:border focus:border-[var(--accent-secondary)] focus:bg-[var(--bg-card)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--text-primary)] focus:shadow-[0_12px_28px_-8px_var(--accent-glow)] focus:outline-none"
        >
          {lang === 'ar' ? 'تفتّح الوردة الكريستالية' : 'Bloom Crystal Rose'}
        </button>
      )}
      {/* Shared SVG Luxury Crystal, Iridescent Refraction & Rose-Chrome Gradients */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          {/* Deep Rose-Pink Translucent Gemstone Body — rich jewel presence in BOTH Light and Dark Modes */}
          <linearGradient id="reu-petal-glass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#FF9ECA' : '#FFC2DE'} stopOpacity={isLight ? '0.94' : '0.84'} />
            <stop offset="28%" stopColor={isLight ? '#D63384' : '#E04892'} stopOpacity={isLight ? '0.88' : '0.74'} />
            <stop offset="62%" stopColor={isLight ? '#C2185B' : '#B8266B'} stopOpacity={isLight ? '0.92' : '0.78'} />
            <stop offset="88%" stopColor={isLight ? '#A51F59' : '#941B54'} stopOpacity={isLight ? '0.95' : '0.84'} />
            <stop offset="100%" stopColor={isLight ? '#D63384' : '#E87BB0'} stopOpacity={isLight ? '0.92' : '0.82'} />
          </linearGradient>

          {/* Iridescent Facet Highlight A (Dusty Rose -> Pearl Champagne) */}
          <linearGradient id="reu-petal-irid-a" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isLight ? '0.68' : '0.56'} />
            <stop offset="35%" stopColor={isLight ? '#FFB8D9' : '#FFB5D8'} stopOpacity={isLight ? '0.48' : '0.44'} />
            <stop offset="72%" stopColor={isLight ? '#E879B8' : '#D95F9E'} stopOpacity={isLight ? '0.28' : '0.3'} />
            <stop offset="100%" stopColor={isLight ? '#A51F59' : '#8C1D52'} stopOpacity="0.14" />
          </linearGradient>

          {/* Iridescent Facet Highlight B (Warm Rose-Blush Internal Refraction) */}
          <linearGradient id="reu-petal-prism" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#FFC6E0' : '#FFE0EF'} stopOpacity={isLight ? '0.86' : '0.72'} />
            <stop offset="38%" stopColor={isLight ? '#EC4899' : '#EC58A4'} stopOpacity={isLight ? '0.8' : '0.58'} />
            <stop offset="75%" stopColor={isLight ? '#D63384' : '#C2185B'} stopOpacity={isLight ? '0.84' : '0.62'} />
            <stop offset="100%" stopColor={isLight ? '#A51F59' : '#8A174B'} stopOpacity={isLight ? '0.9' : '0.68'} />
          </linearGradient>

          <linearGradient id="reu-petal-refract" x1="0%" y1="15%" x2="100%" y2="85%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isLight ? '0.58' : '0.52'} />
            <stop offset="48%" stopColor={isLight ? '#FF94C2' : '#FF9ECA'} stopOpacity={isLight ? '0.28' : '0.32'} />
            <stop offset="100%" stopColor={isLight ? '#A51F59' : '#941B54'} stopOpacity="0.08" />
          </linearGradient>

          <linearGradient id="reu-rose-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#FF85B8' : '#FFF4F8'} />
            <stop offset="30%" stopColor={isLight ? '#D63384' : '#F6A8CC'} />
            <stop offset="68%" stopColor={isLight ? '#A51F59' : '#C84480'} />
            <stop offset="100%" stopColor={isLight ? '#700D3B' : '#7C1A48'} />
          </linearGradient>

          <linearGradient id="reu-quartz-crystal" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#FF85BC' : '#FFBCD9'} stopOpacity={isLight ? '0.94' : '0.84'} />
            <stop offset="28%" stopColor={isLight ? '#D63384' : '#E04892'} stopOpacity={isLight ? '0.9' : '0.72'} />
            <stop offset="58%" stopColor={isLight ? '#C2185B' : '#B52267'} stopOpacity={isLight ? '0.92' : '0.78'} />
            <stop offset="86%" stopColor={isLight ? '#A51F59' : '#F4ACC8'} stopOpacity={isLight ? '0.94' : '0.84'} />
            <stop offset="100%" stopColor={isLight ? '#7D1442' : '#FCE0EC'} stopOpacity={isLight ? '0.94' : '0.86'} />
          </linearGradient>

          <linearGradient id="reu-silk-ribbon" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isLight ? '#B8728A' : '#A96F82'} stopOpacity="0" />
            <stop offset="25%" stopColor={isLight ? '#D63384' : '#F09DC2'} stopOpacity={isLight ? '0.52' : '0.54'} />
            <stop offset="50%" stopColor={isLight ? '#FFB8D9' : '#FFF2F7'} stopOpacity={isLight ? '0.68' : '0.72'} />
            <stop offset="75%" stopColor={isLight ? '#A51F59' : '#C2467C'} stopOpacity={isLight ? '0.52' : '0.54'} />
            <stop offset="100%" stopColor={isLight ? '#D63384' : '#D8AAB8'} stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Deep Atmospheric Mesh Anchors */}
      <div aria-hidden="true" className="absolute -top-40 -left-32 h-[440px] w-[440px] rounded-full bg-[var(--mesh-a)] blur-3xl opacity-65 dark:opacity-50" />
      <div aria-hidden="true" className="absolute top-[30%] -right-36 h-[420px] w-[420px] rounded-full bg-[var(--mesh-b)] blur-3xl opacity-60 dark:opacity-45" />

      {/* Dynamic Canvas Layer (Always mounted — renders static composition when reduced-motion is enabled) */}
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />

      {/* 3D Sculptural Architecture Stage */}
      <div
        aria-hidden="true"
        style={{ perspective: '1500px', transformStyle: 'preserve-3d' }}
        className="pointer-events-none absolute inset-0"
      >
        {/* RESTRAINED SIDE FACETED ROSE-QUARTZ CRYSTAL PRISMS */}
        {[
          'top-[13%] right-[11%] h-14 w-10 hidden md:block',
          'top-[44%] left-[4%] h-16 w-12 hidden lg:block',
          'bottom-[22%] right-[10%] h-14 w-10 hidden md:block',
          'bottom-[38%] left-[8%] h-11 w-8 hidden sm:block',
        ].map((posClass, idx) => (
          <div
            key={idx}
            ref={(el) => {
              shardRefs.current[idx] = el;
            }}
            style={{ transformStyle: 'preserve-3d' }}
            className={`absolute will-change-transform ${posClass}`}
          >
            <svg
              viewBox="0 0 64 96"
              fill="none"
              className={`h-full w-full overflow-visible ${
                isLight
                  ? 'opacity-95 drop-shadow-[0_10px_18px_rgba(165,31,89,0.28)]'
                  : 'opacity-85 drop-shadow-[0_8px_18px_rgba(214,51,132,0.34)]'
              }`}
            >
              <polygon
                points="32,4 54,28 48,76 32,92 16,76 10,28"
                fill="url(#reu-quartz-crystal)"
                stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
                strokeWidth={isLight ? '1.75' : '1.25'}
                strokeLinejoin="round"
              />
              <polygon points="32,4 54,28 32,52 10,28" fill="url(#reu-petal-prism)" />
              <polygon points="32,4 32,52 10,28" fill="url(#reu-petal-irid-a)" />
              <polygon
                points="32,52 54,28 48,76 32,92"
                fill={isLight ? 'rgba(112,13,59,0.34)' : 'rgba(104,16,58,0.34)'}
              />
              <polygon
                points="32,16 44,44 32,76 20,44"
                fill={isLight ? 'rgba(236,72,153,0.44)' : 'rgba(244,114,182,0.36)'}
                stroke="#FFC2DC"
                strokeOpacity="0.88"
                strokeWidth="0.85"
              />
              <polygon points="24,18 32,10 30,26 19,26" fill="#FFFFFF" fillOpacity="0.68" />
              <line
                x1="32"
                y1="4"
                x2="32"
                y2="92"
                stroke={isLight ? '#FFD1E6' : '#FFF6F9'}
                strokeOpacity={isLight ? '0.92' : '0.72'}
                strokeWidth={isLight ? '1.1' : '0.85'}
              />
            </svg>
          </div>
        ))}

        {/* CHAPTER OVERLAY: ABOUT — 3D TRANSLUCENT CRYSTAL PORTAL */}
        <div
          ref={aboutPortalRef}
          style={{ opacity: 0, transformStyle: 'preserve-3d' }}
          className="absolute top-[22%] left-1/2 hidden h-[340px] w-[340px] -translate-x-1/2 items-center justify-center will-change-transform md:flex lg:h-[400px] lg:w-[400px]"
        >
          {[0, 1, 2].map((layerIdx) => (
            <div
              key={layerIdx}
              ref={(el) => {
                portalLayerRefs.current[layerIdx] = el;
              }}
              style={{ transformStyle: 'preserve-3d' }}
              className="absolute inset-0 will-change-transform"
            >
              <svg
                viewBox="0 0 320 320"
                fill="none"
                className={`h-full w-full overflow-visible ${
                  isLight ? 'drop-shadow-[0_8px_18px_rgba(165,31,89,0.2)]' : ''
                }`}
              >
                <polygon
                  points="160,16 284,88 284,232 160,304 36,232 36,88"
                  fill={
                    layerIdx === 2
                      ? isLight
                        ? 'rgba(214,51,132,0.16)'
                        : 'rgba(216,170,184,0.06)'
                      : isLight
                        ? 'rgba(165,31,89,0.1)'
                        : 'none'
                  }
                  stroke={isLight ? (layerIdx === 0 ? '#A51F59' : '#D63384') : 'url(#reu-rose-gold)'}
                  strokeOpacity={(isLight ? 0.85 : 0.48) - layerIdx * 0.1}
                  strokeWidth={(isLight ? 2 : 1.3) - layerIdx * 0.24}
                />
                <circle
                  cx="160"
                  cy="160"
                  r={116 - layerIdx * 18}
                  stroke={isLight ? '#A51F59' : '#F5EEF0'}
                  strokeOpacity={isLight ? '0.58' : '0.24'}
                  strokeWidth={isLight ? '1.3' : '0.95'}
                  strokeDasharray="4 8"
                />
              </svg>
            </div>
          ))}
        </div>

        {/* CHAPTER OVERLAY: EDUCATION — CRYSTAL TIMELINE ALIGNMENT */}
        <div
          ref={eduTimelineRef}
          style={{ opacity: 0, transformStyle: 'preserve-3d' }}
          className="absolute top-[18%] right-[7%] hidden h-[64vh] w-16 flex-col items-center justify-between will-change-transform lg:flex"
        >
          <div
            className={`absolute inset-y-4 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-transparent ${
              isLight ? 'via-[#A51F59]/80' : 'via-[#F6A8CC]/55'
            }`}
          />
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              ref={(el) => {
                eduShardRefs.current[idx] = el;
              }}
              className="relative z-10 h-11 w-7 will-change-transform"
            >
              <svg
                viewBox="0 0 40 60"
                fill="none"
                className={`h-full w-full overflow-visible ${
                  isLight ? 'drop-shadow-[0_6px_14px_rgba(165,31,89,0.28)]' : 'drop-shadow-[0_6px_14px_rgba(214,51,132,0.3)]'
                }`}
              >
                <polygon
                  points="20,2 36,24 20,58 4,24"
                  fill="url(#reu-quartz-crystal)"
                  stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
                  strokeWidth={isLight ? '1.7' : '1.2'}
                  strokeLinejoin="round"
                />
                <polygon points="20,2 36,24 20,28 4,24" fill="rgba(255,158,202,0.52)" />
                <polygon points="20,28 36,24 20,58" fill="rgba(112,13,59,0.38)" />
                <polygon points="15,15 20,7 19,20 12,21" fill="#FFFFFF" fillOpacity="0.68" />
                <circle
                  cx="20"
                  cy="24"
                  r="3"
                  fill="#FFF8FA"
                  stroke="#A51F59"
                  strokeWidth="0.9"
                />
              </svg>
            </div>
          ))}
        </div>

        {/* CHAPTER OVERLAY: TRAINING & SERVICES — LIQUID SILK PATHS */}
        <div
          ref={servicesRibbonsRef}
          style={{ opacity: 0 }}
          className="absolute inset-x-0 top-[14%] h-[72vh] will-change-transform"
        >
          <svg viewBox="0 0 1200 600" fill="none" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M -40 160 C 260 60, 440 340, 740 210 C 950 120, 1080 280, 1240 180"
              stroke="url(#reu-silk-ribbon)"
              strokeWidth={isLight ? '2' : '2.2'}
            />
            <path
              d="M -40 420 C 220 510, 520 260, 790 390 C 980 480, 1110 310, 1240 380"
              stroke="url(#reu-silk-ribbon)"
              strokeWidth={isLight ? '1.6' : '1.7'}
            />
          </svg>
        </div>

        {/* CHAPTER OVERLAY: PROJECTS — HOLOGRAPHIC INTELLIGENCE GALLERY */}
        <div
          ref={projectsGalleryRef}
          style={{ opacity: 0 }}
          className="absolute inset-0 hidden items-center justify-center will-change-transform md:flex"
        >
          <svg viewBox="0 0 1200 720" fill="none" className="h-full w-full max-w-6xl opacity-70">
            <circle
              cx="600"
              cy="360"
              r="245"
              stroke={isLight ? '#C47D95' : '#D8AAB8'}
              strokeOpacity={isLight ? '0.34' : '0.22'}
              strokeWidth={isLight ? '1.1' : '0.95'}
              strokeDasharray="6 10"
            />
            <circle
              cx="600"
              cy="360"
              r="320"
              stroke={isLight ? '#D498AD' : '#A96F82'}
              strokeOpacity={isLight ? '0.26' : '0.16'}
              strokeWidth={isLight ? '1' : '0.9'}
              strokeDasharray="2 8"
            />
            <path
              d="M 110 520 Q 420 210 600 360 T 1090 190"
              stroke="url(#reu-silk-ribbon)"
              strokeWidth={isLight ? '1.6' : '1.4'}
              strokeDasharray="6 6"
            />
          </svg>
        </div>

        {/* CHAPTER OVERLAY: ACHIEVEMENTS — CRYSTAL MILESTONES ARC */}
        <div
          ref={achievementsArcRef}
          style={{ opacity: 0 }}
          className="absolute inset-x-0 bottom-[14%] mx-auto hidden max-w-5xl items-end justify-around px-12 will-change-transform md:flex"
        >
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              ref={(el) => {
                milestoneCrystalRefs.current[idx] = el;
              }}
              style={{ marginBottom: `${idx === 1 || idx === 2 ? 32 : 0}px` }}
              className="h-14 w-10 will-change-transform"
            >
              <svg
                viewBox="0 0 48 68"
                fill="none"
                className={`h-full w-full overflow-visible ${
                  isLight ? 'drop-shadow-[0_8px_16px_rgba(165,31,89,0.26)]' : 'drop-shadow-[0_8px_16px_rgba(214,51,132,0.3)]'
                }`}
              >
                <polygon
                  points="24,2 44,26 36,64 24,66 12,64 4,26"
                  fill="url(#reu-quartz-crystal)"
                  stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
                  strokeWidth={isLight ? '1.7' : '1.2'}
                  strokeLinejoin="round"
                />
                <polygon points="24,2 44,26 24,28 4,26" fill="rgba(255,158,202,0.5)" />
                <polygon points="24,28 44,26 36,64 24,66" fill="rgba(112,13,59,0.36)" />
                <polygon
                  points="24,10 34,26 24,48 14,26"
                  fill="#FF85B8"
                  fillOpacity={isLight ? '0.76' : '0.58'}
                  stroke="#FFD1E6"
                  strokeOpacity="0.9"
                  strokeWidth="0.85"
                />
              </svg>
            </div>
          ))}
        </div>

        {/* CHAPTER OVERLAY: CONTACT — APPROACH PATHS */}
        <div
          ref={contactPathsRef}
          style={{ opacity: 0 }}
          className="absolute inset-x-0 bottom-0 h-[56vh] will-change-transform"
        >
          <svg viewBox="0 0 1200 440" fill="none" preserveAspectRatio="none" className="h-full w-full">
            <path d="M 180 440 Q 420 260 600 180" stroke="url(#reu-silk-ribbon)" strokeWidth="2" />
            <path d="M 1020 440 Q 780 260 600 180" stroke="url(#reu-silk-ribbon)" strokeWidth="2" />
          </svg>
        </div>

        {/* ------------------------------------------------------------ */}
        {/* SIGNATURE CENTERPIECE: THE EVOLVING 3D CRYSTAL ROSE           */}
        {/* ------------------------------------------------------------ */}
        <div
          ref={flowerPosRef}
          style={{
            transform: 'translate3d(calc(84vw - 50%), calc(27vh - 50%), 0)',
            opacity: isLight ? 0.96 : 0.88,
            transformStyle: 'preserve-3d',
          }}
          className="fixed top-0 left-0 h-[310px] w-[310px] will-change-transform sm:h-[370px] sm:w-[370px]"
        >
          <div
            ref={flowerScaleRef}
            style={{
              transform: 'scale(1)',
              perspective: '1200px',
              transformStyle: 'preserve-3d',
            }}
            className="relative flex h-full w-full items-center justify-center will-change-transform"
          >
            {/* Soft Slowly Breathing Ambient Rose Halo */}
            <div
              ref={flowerAuraRef}
              style={{
                background: isLight
                  ? 'radial-gradient(circle, rgba(214,51,132,0.28) 0%, rgba(194,24,91,0.14) 38%, rgba(165,31,89,0.04) 62%, transparent 76%)'
                  : 'radial-gradient(circle, rgba(230,72,148,0.3) 0%, rgba(194,24,91,0.16) 40%, rgba(148,27,84,0.06) 64%, transparent 78%)',
              }}
              className="absolute inset-0 rounded-full blur-2xl will-change-transform"
            />

            {/* Shared 3D Mouse Interaction Tilt Space */}
            <div
              ref={flowerMouseTiltRef}
              style={{
                transformStyle: 'preserve-3d',
                transform: 'rotateX(16deg) rotateY(-9deg)',
              }}
              className="relative flex h-full w-full items-center justify-center will-change-transform"
            >

              {/* Slow Clockwise Spinning 3D Crystal Rose Corolla (8 Outer + 6 Inner Petals) */}
              <div
                ref={flowerStageRef}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative flex h-full w-full items-center justify-center will-change-transform"
              >
                {/* 8 Sculpted Outer Crystal Petals */}
                {OUTER_PETAL_ANGLES.map((deg, idx) => (
                  <div
                    key={`outer-${deg}`}
                    style={{
                      bottom: '50%',
                      left: '50%',
                      marginLeft: '-36px',
                      transformOrigin: '50% 100%',
                      transformStyle: 'preserve-3d',
                      transform: `rotateZ(${deg}deg)`,
                    }}
                    className="absolute h-[128px] w-[72px]"
                  >
                    <div
                      ref={(el) => {
                        outerPetalRefs.current[idx] = el;
                      }}
                      style={{
                        transformOrigin: '50% 100%',
                        transformStyle: 'preserve-3d',
                        transform: 'translate3d(0, -21px, 0px) rotateX(46deg)',
                      }}
                      className="flex h-full w-full items-center justify-center will-change-transform"
                    >
                      <svg
                        viewBox="0 0 80 140"
                        fill="none"
                        className={`h-full w-full overflow-visible ${
                          isLight
                            ? 'drop-shadow-[0_8px_16px_rgba(165,31,89,0.28)]'
                            : 'drop-shadow-[0_8px_18px_rgba(214,51,132,0.32)]'
                        }`}
                      >
                        <path
                          d="M40 4 C58 28, 74 64, 62 104 C54 126, 45 134, 40 136 C35 134, 26 126, 18 104 C6 64, 22 28, 40 4 Z"
                          fill="url(#reu-petal-glass)"
                          stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
                          strokeWidth={isLight ? '1.85' : '1.45'}
                          strokeLinejoin="round"
                        />
                        {/* Internal caustic refraction contour */}
                        <path
                          d="M40 10 C55 31, 69 63, 58 100 C51 120, 44 127, 40 129 C36 127, 29 120, 22 100 C11 63, 25 31, 40 10 Z"
                          fill="none"
                          stroke={isLight ? 'rgba(255,222,238,0.72)' : 'rgba(255,244,248,0.58)'}
                          strokeWidth="0.9"
                        />
                        {/* Opposing iridescent left/right crystal plane cuts */}
                        <path
                          d="M40 6 C26 30, 14 62, 22 96 L40 66 Z"
                          fill={isLight ? 'url(#reu-petal-irid-a)' : 'url(#reu-petal-irid-a)'}
                        />
                        <path
                          d="M40 66 L58 96 C66 64, 54 32, 40 6 Z"
                          fill={isLight ? 'rgba(112,13,59,0.32)' : 'rgba(104, 16, 58, 0.34)'}
                        />
                        {/* Faceted prism central ridge & secondary iridescent bevel */}
                        <polygon
                          points="40,12 56,64 40,126 24,64"
                          fill="url(#reu-petal-prism)"
                          stroke={isLight ? 'rgba(255,222,238,0.92)' : 'rgba(255,240,246,0.74)'}
                          strokeWidth={isLight ? '1' : '0.85'}
                        />
                        <polygon
                          points="40,22 49,64 40,104 31,64"
                          fill="url(#reu-petal-irid-a)"
                          fillOpacity={isLight ? '0.66' : '0.52'}
                        />
                        <polygon
                          points="33,24 40,14 39,42 29,48"
                          fill="#FFFFFF"
                          fillOpacity={isLight ? '0.7' : '0.46'}
                        />
                        <line
                          x1="40"
                          y1="8"
                          x2="40"
                          y2="132"
                          stroke={isLight ? '#FFE8F2' : '#FFF9FB'}
                          strokeOpacity={isLight ? '0.96' : '0.84'}
                          strokeWidth={isLight ? '1.2' : '0.95'}
                        />
                      </svg>
                    </div>
                  </div>
                ))}

                {/* 6 Inner Pearlescent Chalice Petals */}
                {INNER_PETAL_ANGLES.map((deg, idx) => (
                  <div
                    key={`inner-${deg}`}
                    style={{
                      bottom: '50%',
                      left: '50%',
                      marginLeft: '-26px',
                      transformOrigin: '50% 100%',
                      transformStyle: 'preserve-3d',
                      transform: `rotateZ(${deg}deg)`,
                    }}
                    className="absolute h-[92px] w-[52px]"
                  >
                    <div
                      ref={(el) => {
                        innerPetalRefs.current[idx] = el;
                      }}
                      style={{
                        transformOrigin: '50% 100%',
                        transformStyle: 'preserve-3d',
                        transform: 'translate3d(0, -14.5px, 11px) rotateX(34deg)',
                      }}
                      className="flex h-full w-full items-center justify-center will-change-transform"
                    >
                      <svg
                        viewBox="0 0 60 100"
                        fill="none"
                        className={`h-full w-full overflow-visible ${
                          isLight
                            ? 'drop-shadow-[0_6px_14px_rgba(165,31,89,0.26)]'
                            : 'drop-shadow-[0_6px_14px_rgba(214,51,132,0.28)]'
                        }`}
                      >
                        <path
                          d="M30 4 C44 24, 54 52, 44 80 C38 92, 33 96, 30 98 C27 96, 22 92, 16 80 C6 52, 16 24, 30 4 Z"
                          fill="url(#reu-quartz-crystal)"
                          stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
                          strokeWidth={isLight ? '1.75' : '1.3'}
                        />
                        <path
                          d="M30 6 C18 26, 12 48, 18 76 L30 48 Z"
                          fill="url(#reu-petal-irid-a)"
                        />
                        <path
                          d="M30 48 L42 76 C48 48, 42 26, 30 6 Z"
                          fill={isLight ? 'rgba(112,13,59,0.32)' : 'rgba(104,16,58,0.3)'}
                        />
                        <polygon
                          points="30,10 41,48 30,86 19,48"
                          fill="url(#reu-petal-prism)"
                          stroke={isLight ? 'rgba(255,214,232,0.92)' : 'rgba(255,240,246,0.68)'}
                          strokeWidth={isLight ? '0.95' : '0.8'}
                        />
                        <polygon
                          points="24,20 30,11 29,34 22,38"
                          fill="#FFFFFF"
                          fillOpacity={isLight ? '0.68' : '0.42'}
                        />
                        <line
                          x1="30"
                          y1="8"
                          x2="30"
                          y2="94"
                          stroke={isLight ? '#FFE4F0' : '#FFF7FA'}
                          strokeOpacity={isLight ? '0.94' : '0.82'}
                          strokeWidth={isLight ? '1.05' : '0.88'}
                        />
                      </svg>
                    </div>
                  </div>
                ))}
              </div>

              {/* Subtle Soft Internal Rose Illumination Ember */}
              <div
                ref={flowerInnerGlowRef}
                style={{
                  transform: 'translateZ(18px)',
                  background: isLight
                    ? 'radial-gradient(circle, rgba(255,148,196,0.58) 0%, rgba(214,51,132,0.28) 52%, transparent 74%)'
                    : 'radial-gradient(circle, rgba(255,168,210,0.52) 0%, rgba(214,51,132,0.26) 54%, transparent 76%)',
                }}
                className="pointer-events-none absolute h-28 w-28 rounded-full blur-lg will-change-transform"
              />

              {/* Moving Iridescent Specular Shimmer Across Core Facets */}
              <div
                ref={flowerShimmerRef}
                style={{
                  transform: 'translateZ(34px)',
                  background: isLight
                    ? 'conic-gradient(from 0deg, transparent 0deg, rgba(255,236,245,0.38) 28deg, transparent 64deg, transparent 180deg, rgba(255,255,255,0.28) 205deg, transparent 245deg)'
                    : 'conic-gradient(from 0deg, transparent 0deg, rgba(255,244,248,0.36) 28deg, transparent 64deg, transparent 180deg, rgba(255,214,232,0.24) 205deg, transparent 245deg)',
                }}
                className="pointer-events-none absolute h-32 w-32 rounded-full blur-sm will-change-transform"
              />

              {/* Counter-Rotating Multi-Facet Luminous Rose-Quartz Jewel Core */}
              <div
                ref={flowerCoreRef}
                style={{ transform: 'translateZ(30px)' }}
                className="pointer-events-none absolute flex h-14 w-14 items-center justify-center will-change-transform"
              >
                <svg
                  viewBox="0 0 64 64"
                  fill="none"
                  className={`h-full w-full overflow-visible ${
                    isLight
                      ? 'drop-shadow-[0_6px_16px_rgba(165,31,89,0.36)]'
                      : 'drop-shadow-[0_6px_18px_rgba(230,72,148,0.42)]'
                  }`}
                >
                  <circle
                    cx="32"
                    cy="32"
                    r="24"
                    fill={isLight ? 'rgba(214,51,132,0.3)' : 'rgba(230,72,148,0.34)'}
                  />
                  <polygon
                    points="32,6 51,24 44,50 20,50 13,24"
                    fill="url(#reu-quartz-crystal)"
                    stroke={isLight ? '#700D3B' : '#FFF7FA'}
                    strokeWidth={isLight ? '1.85' : '1.35'}
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="32,6 51,24 44,50 32,32"
                    fill="rgba(104,16,58,0.34)"
                  />
                  <polygon
                    points="32,13 43,32 32,49 21,32"
                    fill={isLight ? '#FF94C4' : '#FFD4E8'}
                    fillOpacity="0.9"
                    stroke="#FFFFFF"
                    strokeOpacity="0.88"
                    strokeWidth="1"
                  />
                  {/* Crisp 4-point specular glint star inside jewel */}
                  <path
                    d="M32 21 L34.2 29.8 L43 32 L34.2 34.2 L32 43 L29.8 34.2 L21 32 L29.8 29.8 Z"
                    fill="#FFFFFF"
                    fillOpacity="0.96"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
