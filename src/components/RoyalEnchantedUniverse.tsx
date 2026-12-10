import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { usePreferences } from '../context/PreferencesContext';

interface CrystalDust {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number; // 0.35 (far) .. 1.0 (near)
  size: number;
  rot: number;
  rotVel: number;
  phase: number;
  tone: 'rose' | 'blush' | 'pearl';
  gather: number; // 0..1 brief cursor gather state
  cooldown: number; // prevents permanent sticking around cursor
}

interface LightButterflyWisp {
  active: boolean;
  progress: number;
  duration: number;
  cooldown: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  endX: number;
  endY: number;
  scale: number;
  flapPhase: number;
}

interface SectionRange {
  id: string;
  start: number;
  center: number;
  end: number;
}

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
const NEURAL_SPOKES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * clamp(t, 0, 1);
}

function sectionBell(viewMidY: number, range: SectionRange | undefined, margin = 180): number {
  if (!range) return 0;
  const start = range.start - margin;
  const end = range.end + margin;
  if (viewMidY <= start || viewMidY >= end) return 0;
  if (viewMidY >= range.start && viewMidY <= range.end) {
    // High plateau across the entire section height, peaking smoothly near center
    const normCenter = Math.abs(viewMidY - range.center) / Math.max(120, (range.end - range.start) * 0.5);
    return clamp(1 - normCenter * 0.22, 0.78, 1);
  }
  const edgeDist = viewMidY < range.start ? range.start - viewMidY : viewMidY - range.end;
  const t = clamp(1 - edgeDist / margin, 0, 1);
  return Math.pow(Math.sin(t * Math.PI * 0.5), 1.4) * 0.78;
}

function sectionProgress(viewMidY: number, range: SectionRange | undefined): number {
  if (!range) return 0;
  const span = Math.max(200, range.end - range.start);
  return clamp((viewMidY - range.start) / span, 0, 1);
}

/**
 * "THE ROYAL ENCHANTED UNIVERSE"
 * Architectural feminine luxury 3D digital universe combining:
 * - Volumetric charcoal & rose-quartz lighting + flowing pearlescent liquid silk ribbons
 * - Floating refractive glass spheres, transparent rose-quartz crystal sculptures & fragments
 * - Signature Evolving 3D Crystal Flower transforming across Hero, About, Education, Skills,
 *   Training/Services, Projects, Achievements, and Contact
 * - Brief crystal-dust cursor gathering/dispersal & occasional ultra-delicate light butterflies
 *
 * Strictly non-interactive (`pointer-events-none`) below `<main>` so native scrolling, text
 * legibility, portrait clarity, and all UI controls stay completely unobstructed.
 */
export function RoyalEnchantedUniverse() {
  const motionReduced = useReducedMotion();
  const { theme } = usePreferences();
  const [mqlReduced, setMqlReduced] = useState(false);
  const reduced = !!motionReduced || mqlReduced;
  const isLight = theme === 'light';

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage3DRef = useRef<HTMLDivElement>(null);

  // Signature Crystal Flower refs
  const flowerPosRef = useRef<HTMLDivElement>(null);
  const flowerStageRef = useRef<HTMLDivElement>(null);
  const flowerAuraRef = useRef<HTMLDivElement>(null);
  const flowerRingARef = useRef<HTMLDivElement>(null);
  const flowerRingBRef = useRef<HTMLDivElement>(null);
  const flowerCoreRef = useRef<HTMLDivElement>(null);
  const flowerNeuralRef = useRef<SVGSVGElement>(null);
  const flowerRadarRef = useRef<SVGSVGElement>(null);
  const outerPetalRefs = useRef<Array<HTMLDivElement | null>>([]);
  const innerPetalRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Section-linked 3D scene layers
  const aboutPortalRef = useRef<HTMLDivElement>(null);
  const portalLayerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const eduTimelineRef = useRef<HTMLDivElement>(null);
  const eduShardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const servicesRibbonsRef = useRef<HTMLDivElement>(null);
  const projectsGalleryRef = useRef<HTMLDivElement>(null);
  const achievementsArcRef = useRef<HTMLDivElement>(null);
  const milestoneCrystalRefs = useRef<Array<HTMLDivElement | null>>([]);
  const contactPathsRef = useRef<HTMLDivElement>(null);

  // Floating 3D glass spheres & rose-quartz crystal sculptures
  const sphereRefs = useRef<Array<HTMLDivElement | null>>([]);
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
    if (reduced || typeof window === 'undefined') return;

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

    // Measure actual document-space [top, bottom] for every section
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

    // Multi-depth micro-crystal fragments (faceted prisms, never circles/snow/leaves)
    const dustCount = compactMode ? 14 : 36;
    const crystals: CrystalDust[] = Array.from({ length: dustCount }, (_, i) => {
      const depth = 0.36 + ((i * 29) % 64) / 100;
      const roll = i % 5;
      const tone: CrystalDust['tone'] =
        roll === 0 ? 'pearl' : roll % 2 === 0 ? 'blush' : 'rose';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.2 * depth,
        vy: (-0.06 - Math.random() * 0.14) * depth,
        depth,
        size: (2.2 + depth * 2.8) * (tone === 'pearl' ? 0.9 : 1.05),
        rot: Math.random() * Math.PI * 2,
        rotVel: (Math.random() - 0.5) * 0.015,
        phase: Math.random() * Math.PI * 2,
        tone,
        gather: 0,
        cooldown: 0,
      };
    });

    // 2 occasional ultra-delicate light-based mini butterfly wisps (disabled on compact devices)
    const wisps: LightButterflyWisp[] = compactMode
      ? []
      : [
          {
            active: false,
            progress: 0,
            duration: 9.5,
            cooldown: 2.2,
            startX: width * 0.12,
            startY: height * 0.72,
            ctrlX: width * 0.48,
            ctrlY: height * 0.24,
            endX: width * 0.9,
            endY: height * 0.35,
            scale: 0.95,
            flapPhase: 0,
          },
          {
            active: false,
            progress: 0,
            duration: 11,
            cooldown: 7.5,
            startX: width * 0.88,
            startY: height * 0.68,
            ctrlX: width * 0.54,
            ctrlY: height * 0.28,
            endX: width * 0.1,
            endY: height * 0.3,
            scale: 0.78,
            flapPhase: 1.8,
          },
        ];

    const resetWisp = (w: LightButterflyWisp, idx: number) => {
      const leftToRight = idx % 2 === 0;
      w.active = true;
      w.progress = 0;
      w.duration = 9 + Math.random() * 4;
      w.startX = leftToRight ? -30 : width + 30;
      w.startY = height * (0.35 + Math.random() * 0.45);
      w.ctrlX = width * (0.35 + Math.random() * 0.3);
      w.ctrlY = height * (0.14 + Math.random() * 0.28);
      w.endX = leftToRight ? width + 30 : -30;
      w.endY = height * (0.2 + Math.random() * 0.42);
      w.scale = 0.76 + Math.random() * 0.28;
    };

    let targetScrollY = window.scrollY;
    let smoothScrollY = window.scrollY;
    let smoothScrollNorm = clamp(window.scrollY / maxScroll, 0, 1);

    let pointerX = width * 0.5;
    let pointerY = height * 0.4;
    let mouseNormX = 0; // -1..1
    let mouseNormY = 0; // -1..1
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let pointerActive = false;
    let hidden = document.hidden;
    let rafId: number | null = null;
    let lastTime = performance.now();
    let clock = 0;

    const onScroll = () => {
      targetScrollY = window.scrollY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      mouseNormX = (e.clientX / Math.max(1, width)) * 2 - 1;
      mouseNormY = (e.clientY / Math.max(1, height)) * 2 - 1;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
      mouseNormX = 0;
      mouseNormY = 0;
    };

    const onResize = () => {
      setupSize();
      measureSections();
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden && rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      }
    };

    // Periodically refresh section heights (lazy images, tabs switching in Skills/Projects)
    let measureCounter = 0;

    const palette = isLight
      ? {
          roseRgb: '196, 124, 150',
          blushRgb: '230, 178, 198',
          pearlRgb: '240, 208, 196',
          chromeRgb: '168, 102, 126',
          silkAlpha: 0.28,
          glowAlpha: 0.25,
          particleScale: 0.92,
        }
      : {
          roseRgb: '169, 111, 130',
          blushRgb: '222, 174, 190',
          pearlRgb: '248, 236, 232',
          chromeRgb: '238, 202, 214',
          silkAlpha: 0.34,
          glowAlpha: 0.3,
          particleScale: 1.05,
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
        smoothMouseY * 18 * parallaxFactor -
        (smoothScrollNorm - 0.5) * 70 * parallaxFactor;
      const segments = compactMode ? 12 : 22;
      const topPts: Array<{ x: number; y: number }> = [];
      const botPts: Array<{ x: number; y: number }> = [];

      for (let i = 0; i <= segments; i += 1) {
        const u = i / segments;
        const x = lerp(-width * 0.06, width * 1.06, u);
        const wave =
          Math.sin(u * Math.PI * freq + clock * 0.55 + twistPhase) * amp +
          Math.cos(u * Math.PI * (freq * 0.5) - clock * 0.35 + twistPhase) * (amp * 0.35);
        const pinch = 0.35 + 0.65 * Math.abs(Math.sin(u * Math.PI * 1.5 + clock * 0.4 + twistPhase));
        const halfW = thickness * pinch * (0.8 + opacityBoost * 0.28);
        const yMid = yCenter + wave + smoothMouseX * Math.sin(u * Math.PI) * 14 * parallaxFactor;
        topPts.push({ x, y: yMid - halfW });
        botPts.push({ x, y: yMid + halfW });
      }

      // Pearlescent translucent liquid silk body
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
      const bodyAlpha = palette.silkAlpha * (0.62 + opacityBoost * 0.45);
      grad.addColorStop(0, `rgba(${palette.roseRgb}, 0)`);
      grad.addColorStop(0.2, `rgba(${palette.roseRgb}, ${(bodyAlpha * 0.55).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(${palette.blushRgb}, ${(bodyAlpha * 0.78).toFixed(3)})`);
      grad.addColorStop(0.75, `rgba(${palette.pearlRgb}, ${(bodyAlpha * 0.42).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${palette.roseRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.fill();

      // Metallic rose-chrome silk rim highlight along upper fold
      ctx.beginPath();
      ctx.moveTo(topPts[0].x, topPts[0].y);
      for (let i = 1; i < topPts.length; i += 1) {
        const prev = topPts[i - 1];
        const curr = topPts[i];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
      }
      const edgeGrad = ctx.createLinearGradient(0, 0, width, 0);
      const edgeAlpha = clamp(
        (isLight ? 0.22 : 0.16) + opacityBoost * (isLight ? 0.24 : 0.24),
        0,
        isLight ? 0.52 : 0.46
      );
      edgeGrad.addColorStop(0, `rgba(${palette.chromeRgb}, 0)`);
      edgeGrad.addColorStop(0.32, `rgba(${palette.chromeRgb}, ${edgeAlpha.toFixed(3)})`);
      edgeGrad.addColorStop(0.55, `rgba(${palette.pearlRgb}, ${(edgeAlpha * 1.15).toFixed(3)})`);
      edgeGrad.addColorStop(0.82, `rgba(${palette.roseRgb}, ${(edgeAlpha * 0.85).toFixed(3)})`);
      edgeGrad.addColorStop(1, `rgba(${palette.chromeRgb}, 0)`);
      ctx.strokeStyle = edgeGrad;
      ctx.lineWidth = isLight ? 1.25 : 1.1;
      ctx.stroke();
    };

    const drawLightButterfly = (x: number, y: number, headingRad: number, scale: number, flap: number, alpha: number) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(headingRad + Math.PI * 0.5);
      ctx.scale(scale, scale);

      const wingSpan = 11 * (0.45 + 0.55 * Math.abs(Math.sin(flap)));
      ctx.lineWidth = isLight ? 1.2 : 1.05;
      ctx.strokeStyle = isLight
        ? `rgba(154, 86, 110, ${(alpha * 0.78).toFixed(3)})`
        : `rgba(${palette.pearlRgb}, ${(alpha * 0.85).toFixed(3)})`;
      ctx.fillStyle = isLight
        ? `rgba(232, 180, 200, ${(alpha * 0.45).toFixed(3)})`
        : `rgba(${palette.blushRgb}, ${(alpha * 0.24).toFixed(3)})`;

      // Left delicate light-wing pair
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.bezierCurveTo(-wingSpan * 1.05, -10, -wingSpan * 1.15, 2, -2, 3);
      ctx.bezierCurveTo(-wingSpan * 0.72, 6, -wingSpan * 0.55, 11, 0, 5);
      // Right delicate light-wing pair
      ctx.moveTo(0, -2);
      ctx.bezierCurveTo(wingSpan * 1.05, -10, wingSpan * 1.15, 2, 2, 3);
      ctx.bezierCurveTo(wingSpan * 0.72, 6, wingSpan * 0.55, 11, 0, 5);
      ctx.fill();
      ctx.stroke();

      // Tiny luminous core pearl
      ctx.beginPath();
      ctx.arc(0, 1, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = isLight
        ? `rgba(154, 86, 110, ${(alpha * 0.9).toFixed(3)})`
        : `rgba(${palette.pearlRgb}, ${alpha.toFixed(3)})`;
      ctx.fill();
      ctx.restore();
    };

    const frame = (now: number) => {
      rafId = null;
      if (hidden) return;

      const dt = Math.min(34, Math.max(1, now - lastTime));
      const dtSec = dt / 1000;
      const dtNorm = dt / 16.67;
      lastTime = now;
      clock += dtSec;

      measureCounter += 1;
      if (measureCounter % 45 === 0) {
        measureSections();
      }

      smoothScrollY += (targetScrollY - smoothScrollY) * 0.2;
      smoothScrollNorm = clamp(smoothScrollY / maxScroll, 0, 1);
      const viewMidY = smoothScrollY + height * 0.46;
      smoothMouseX += (mouseNormX - smoothMouseX) * 0.08;
      smoothMouseY += (mouseNormY - smoothMouseY) * 0.08;

      // Chapter influence weights (0..1) evaluated at viewport vertical midpoint
      const heroW = sectionBell(viewMidY, sectionMap.home, 140);
      const aboutW = sectionBell(viewMidY, sectionMap.about, 160);
      const eduW = sectionBell(viewMidY, sectionMap.education, 160);
      const eduProg = sectionProgress(viewMidY, sectionMap.education);
      const skillsW = sectionBell(viewMidY, sectionMap.skills, 180);
      const expW = sectionBell(viewMidY, sectionMap.experience, 160);
      const servicesW = sectionBell(viewMidY, sectionMap.services, 180);
      const silkConnectW = clamp(Math.max(expW * 0.85, servicesW), 0, 1);
      const projectsW = sectionBell(viewMidY, sectionMap.projects, 180);
      const achievementsW = sectionBell(viewMidY, sectionMap.achievements, 180);
      const achievementsProg = sectionProgress(viewMidY, sectionMap.achievements);
      const contactW = Math.max(
        sectionBell(viewMidY, sectionMap.contact, 200),
        clamp((smoothScrollNorm - 0.88) / 0.12, 0, 1)
      );

      // ------------------------------------------------------------------
      // 1. CANVAS LAYER: Volumetric Lighting, Liquid Silk, Crystal Dust, Light Wisps
      // ------------------------------------------------------------------
      ctx.clearRect(0, 0, width, height);

      // Soft volumetric atmospheric focal lighting (multi-layered silk aurora)
      const focalX =
        width *
        clamp(0.74 - aboutW * 0.22 - skillsW * 0.24 - contactW * 0.24 + smoothMouseX * 0.06, 0.2, 0.85);
      const focalY =
        height * clamp(0.34 + skillsW * 0.14 + contactW * 0.08 + smoothMouseY * 0.05, 0.2, 0.72);

      const mainGlowR = compactMode ? 290 : 540;
      const gMain = ctx.createRadialGradient(focalX, focalY, 0, focalX, focalY, mainGlowR);
      const glowStrength = palette.glowAlpha * (0.9 + skillsW * 0.35 + contactW * 0.42);
      gMain.addColorStop(0, `rgba(${palette.blushRgb}, ${(glowStrength * 0.88).toFixed(3)})`);
      gMain.addColorStop(0.38, `rgba(${palette.roseRgb}, ${(glowStrength * 0.48).toFixed(3)})`);
      gMain.addColorStop(0.72, `rgba(${palette.pearlRgb}, ${(glowStrength * 0.16).toFixed(3)})`);
      gMain.addColorStop(1, `rgba(${palette.roseRgb}, 0)`);
      ctx.fillStyle = gMain;
      ctx.fillRect(0, 0, width, height);

      const secX = width * (0.16 + projectsW * 0.22 - smoothMouseX * 0.03);
      const secY = height * (0.72 - eduW * 0.22 - smoothMouseY * 0.03);
      const gSec = ctx.createRadialGradient(secX, secY, 0, secX, secY, compactMode ? 240 : 440);
      gSec.addColorStop(0, `rgba(${palette.pearlRgb}, ${(palette.glowAlpha * 0.58).toFixed(3)})`);
      gSec.addColorStop(0.45, `rgba(${palette.roseRgb}, ${(palette.glowAlpha * 0.36).toFixed(3)})`);
      gSec.addColorStop(1, `rgba(${palette.roseRgb}, 0)`);
      ctx.fillStyle = gSec;
      ctx.fillRect(0, 0, width, height);

      // Flowing liquid silk ribbons in pearlescent pink & rose chrome
      drawLiquidSilkRibbon(0.24, 34 + silkConnectW * 16, 2.2, 0.2, 22, heroW + silkConnectW * 0.6, 0.7);
      if (!compactMode) {
        drawLiquidSilkRibbon(
          0.54,
          42 + silkConnectW * 22,
          2.6,
          2.1,
          28,
          silkConnectW + contactW * 0.75,
          1.0
        );
        drawLiquidSilkRibbon(0.81, 30 + contactW * 18, 1.9, 4.0, 18, contactW + achievementsW * 0.5, 0.6);
      }

      // Projects Chapter: subtle canvas radar azimuth arcs & aviation guide vectors
      if (projectsW > 0.04) {
        const px = width * 0.5;
        const py = height * 0.48;
        ctx.save();
        ctx.strokeStyle = isLight
          ? `rgba(166, 98, 122, ${(projectsW * 0.24).toFixed(3)})`
          : `rgba(${palette.blushRgb}, ${(projectsW * 0.16).toFixed(3)})`;
        ctx.lineWidth = isLight ? 1.15 : 1;
        const sweepAngle = clock * 0.35;
        const rBase = compactMode ? 140 : 250;
        ctx.beginPath();
        ctx.arc(px, py, rBase, sweepAngle, sweepAngle + 1.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px, py, rBase * 1.35, -sweepAngle * 0.7, -sweepAngle * 0.7 + 0.9);
        ctx.stroke();
        ctx.restore();
      }

      // Micro-crystal dust fragments with gentle cursor gathering & dispersal
      for (let i = 0; i < crystals.length; i += 1) {
        const c = crystals[i];
        c.phase += 0.022 * dtFactor(dtSec);
        c.rot += c.rotVel * dtFactor(dtSec);
        c.x += c.vx * dtFactor(dtSec);
        c.y += (c.vy - smoothScrollNorm * 0.04) * dtFactor(dtSec);

        if (c.cooldown > 0) c.cooldown = Math.max(0, c.cooldown - dtSec);

        if (pointerActive && !compactMode) {
          const dxm = pointerX - c.x;
          const dym = pointerY - c.y;
          const dist = Math.hypot(dxm, dym);
          if (dist < 165 && c.cooldown <= 0) {
            c.gather = Math.min(1, c.gather + dtSec * 1.8);
            if (dist > 28) {
              // Brief spiral gather toward the Royal Crystal Butterfly cursor
              const pull = (1 - dist / 165) * 0.36 * c.depth;
              const tx = -dym / Math.max(1, dist);
              const ty = dxm / Math.max(1, dist);
              c.x += ((dxm / dist) * pull + tx * pull * 0.55) * dtFactor(dtSec);
              c.y += ((dym / dist) * pull + ty * pull * 0.55) * dtFactor(dtSec);
            } else {
              // Briefly reaches cursor halo -> disperse gracefully outward
              c.cooldown = 2.6;
              c.gather = 0;
              c.vx += (Math.random() - 0.5) * 0.65;
              c.vy -= 0.25;
            }
          } else {
            c.gather = Math.max(0, c.gather - dtSec * 1.4);
            if (dist < 110 && c.cooldown > 0) {
              // Soft dispersal push
              const push = (1 - dist / 110) * 0.22;
              c.x -= (dxm / Math.max(1, dist)) * push * dtFactor(dtSec);
              c.y -= (dym / Math.max(1, dist)) * push * dtFactor(dtSec);
            }
          }
        } else {
          c.gather = Math.max(0, c.gather - dtSec);
        }

        // Damp velocities back toward serene ambient drift
        c.vx *= 0.992;
        if (Math.abs(c.vy) > 0.32) c.vy *= 0.985;

        if (c.x < -24) c.x = width + 24;
        if (c.x > width + 24) c.x = -24;
        if (c.y < -24) c.y = height + 24;
        if (c.y > height + 24) c.y = -24;

        const twinkle = 0.58 + 0.42 * Math.sin(c.phase) + c.gather * 0.28;
        const rgb = isLight
          ? c.tone === 'pearl'
            ? '165, 31, 89'
            : c.tone === 'blush'
              ? '214, 51, 132'
              : '194, 24, 91'
          : c.tone === 'pearl'
            ? palette.pearlRgb
            : c.tone === 'blush'
              ? palette.blushRgb
              : palette.roseRgb;
        const alpha = isLight
          ? clamp((0.62 + c.depth * 0.34) * twinkle, 0.56, 0.96)
          : clamp((0.26 + c.depth * 0.44) * twinkle * palette.particleScale, 0, 0.88);

        // Draw crisp tiny faceted diamond crystal prism + occasional 4-point star glint
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.beginPath();
        ctx.moveTo(0, -c.size);
        ctx.lineTo(c.size * 0.68, 0);
        ctx.lineTo(0, c.size);
        ctx.lineTo(-c.size * 0.68, 0);
        ctx.closePath();
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
        if (isLight) {
          // Defined deep-rose gemstone bevel + brighter pink reflective facet + glossy highlight
          ctx.strokeStyle = `rgba(112, 13, 59, ${(alpha * 0.92).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, -c.size * 0.88);
          ctx.lineTo(c.size * 0.46, -c.size * 0.04);
          ctx.lineTo(0, c.size * 0.08);
          ctx.lineTo(-c.size * 0.46, -c.size * 0.04);
          ctx.closePath();
          ctx.fillStyle = `rgba(255, 133, 184, ${(alpha * 0.78).toFixed(3)})`;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(0, -c.size * 0.76);
          ctx.lineTo(-c.size * 0.24, -c.size * 0.16);
          ctx.lineTo(0, -c.size * 0.22);
          ctx.closePath();
          ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.72).toFixed(3)})`;
          ctx.fill();
        }
        if (c.tone === 'pearl' && twinkle > 0.92 && !compactMode) {
          const ray = c.size * 2.1;
          ctx.beginPath();
          ctx.moveTo(-ray, 0);
          ctx.lineTo(ray, 0);
          ctx.moveTo(0, -ray);
          ctx.lineTo(0, ray);
          ctx.strokeStyle = isLight
            ? `rgba(214, 51, 132, ${(alpha * 0.78).toFixed(3)})`
            : `rgba(${palette.pearlRgb}, ${(alpha * 0.7).toFixed(3)})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Occasional delicate light-based butterfly wisps
      for (let i = 0; i < wisps.length; i += 1) {
        const w = wisps[i];
        if (!w.active) {
          w.cooldown -= dtSec;
          if (w.cooldown <= 0) {
            resetWisp(w, i);
          }
          continue;
        }
        w.progress += dtSec / w.duration;
        w.flapPhase += dtSec * 6.5;
        if (w.progress >= 1) {
          w.active = false;
          w.cooldown = 6 + Math.random() * 6;
          continue;
        }
        const u = w.progress;
        const inv = 1 - u;
        const bx = inv * inv * w.startX + 2 * inv * u * w.ctrlX + u * u * w.endX;
        const by = inv * inv * w.startY + 2 * inv * u * w.ctrlY + u * u * w.endY;
        const dx = 2 * inv * (w.ctrlX - w.startX) + 2 * u * (w.endX - w.ctrlX);
        const dy = 2 * inv * (w.ctrlY - w.startY) + 2 * u * (w.endY - w.ctrlY);
        const heading = Math.atan2(dy, dx);
        const fade = Math.sin(u * Math.PI);
        drawLightButterfly(bx, by, heading, w.scale, w.flapPhase, fade * (isLight ? 0.58 : 0.55));
      }

      // ------------------------------------------------------------------
      // 2. SIGNATURE CENTERPIECE: EVOLVING 3D CRYSTAL FLOWER
      // ------------------------------------------------------------------
      // Interpolate flower viewport coordinates cleanly across the 8 portfolio stages
      // Never overlaps hero text/portrait negatively — stays framed harmoniously behind/beside content
      const fPosX = isMobileViewport
        ? 50
        : 85 - aboutW * 32 - skillsW * 34 - projectsW * 8 - contactW * 34 + smoothMouseX * 2.2;
      const fPosY = isMobileViewport
        ? 46
        : 24 + aboutW * 24 + skillsW * 24 + silkConnectW * 12 + projectsW * 22 + contactW * 28 + smoothMouseY * 2;

      const flowerScaleBase = isMobileViewport ? 0.68 : 1;
      const flowerScale =
        flowerScaleBase *
        (0.86 +
          heroW * 0.04 +
          aboutW * 0.14 +
          skillsW * 0.36 +
          projectsW * 0.16 +
          contactW * 0.38);
      const flowerOpacity = isLight
        ? clamp(0.86 + skillsW * 0.08 + contactW * 0.08 - heroW * 0.02 - eduW * 0.02, 0.84, 0.98)
        : clamp(0.68 + skillsW * 0.24 + contactW * 0.24 - heroW * 0.18 - eduW * 0.18, 0.42, 0.92);

      if (flowerPosRef.current) {
        flowerPosRef.current.style.transform = `translate3d(calc(${fPosX.toFixed(2)}vw - 50%), calc(${fPosY.toFixed(2)}vh - 50%), 0) scale(${flowerScale.toFixed(3)})`;
        flowerPosRef.current.style.opacity = flowerOpacity.toFixed(3);
      }

      if (flowerStageRef.current) {
        const tiltX = 18 - skillsW * 12 - projectsW * 14 - contactW * 8 + smoothMouseY * -8;
        const tiltY = -10 + smoothMouseX * 12 + Math.sin(clock * 0.35) * 6;
        const spinZ = clock * 4.2 + smoothScrollNorm * 95;
        flowerStageRef.current.style.transform = `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) rotateZ(${spinZ.toFixed(2)}deg)`;
      }

      // Slow organic opening/closing breath + scroll-driven bloom aperture
      const breath = Math.sin(clock * 0.72) * 5.5;
      const bloomAperture = clamp(
        52 + breath - skillsW * 20 - projectsW * 16 - contactW * 28,
        12,
        66
      );
      const petalSpread = 1 + skillsW * 0.35 + contactW * 0.25;

      for (let i = 0; i < OUTER_PETAL_ANGLES.length; i += 1) {
        const el = outerPetalRefs.current[i];
        if (!el) continue;
        const ang = OUTER_PETAL_ANGLES[i];
        const perPetalBreath = Math.sin(clock * 0.72 + i * 0.45) * 2.5;
        const tilt = bloomAperture + perPetalBreath;
        el.style.transform = `rotateZ(${ang}deg) translateY(${(-20 * petalSpread).toFixed(1)}px) rotateX(${tilt.toFixed(2)}deg)`;
      }

      const innerTilt = Math.max(10, bloomAperture * 0.74 + 14);
      for (let i = 0; i < INNER_PETAL_ANGLES.length; i += 1) {
        const el = innerPetalRefs.current[i];
        if (!el) continue;
        const ang = INNER_PETAL_ANGLES[i];
        el.style.transform = `rotateZ(${ang}deg) translateY(${(-14 * petalSpread).toFixed(1)}px) rotateX(${innerTilt.toFixed(2)}deg) translateZ(10px)`;
      }

      if (flowerRingARef.current) {
        flowerRingARef.current.style.transform = `rotateX(70deg) rotateY(14deg) rotateZ(${(clock * 14).toFixed(1)}deg)`;
      }
      if (flowerRingBRef.current) {
        flowerRingBRef.current.style.transform = `rotateX(64deg) rotateY(-22deg) rotateZ(${(-clock * 10).toFixed(1)}deg)`;
      }
      if (flowerCoreRef.current) {
        const coreScale = 0.94 + Math.sin(clock * 1.4) * 0.08 + contactW * 0.22 + skillsW * 0.14;
        flowerCoreRef.current.style.transform = `translateZ(30px) scale(${coreScale.toFixed(3)}) rotateZ(${(clock * 18).toFixed(1)}deg)`;
      }
      if (flowerAuraRef.current) {
        const auraOp = clamp(0.45 + skillsW * 0.3 + contactW * 0.45, 0.3, 0.95);
        flowerAuraRef.current.style.opacity = auraOp.toFixed(2);
      }

      // Metamorphosis 1: Skills -> Giant Crystal Flower transforms into Neural Network
      if (flowerNeuralRef.current) {
        flowerNeuralRef.current.style.opacity = clamp(skillsW * 1.15, 0, 0.95).toFixed(2);
      }

      // Metamorphosis 2: Projects -> Holographic Intelligence Gallery Radar Rings
      if (flowerRadarRef.current) {
        flowerRadarRef.current.style.opacity = clamp(projectsW * 1.15, 0, 0.95).toFixed(2);
        flowerRadarRef.current.style.transform = `rotate(${(-clock * 8).toFixed(1)}deg)`;
      }

      // ------------------------------------------------------------------
      // 3. CHAPTER-SPECIFIC 3D TRANSFORMATIONS
      // ------------------------------------------------------------------

      // ABOUT: Layered 3D transparent crystal portal opening
      if (aboutPortalRef.current) {
        aboutPortalRef.current.style.opacity = aboutW.toFixed(2);
        if (aboutW > 0.02) {
          aboutPortalRef.current.style.transform = `translate3d(${(smoothMouseX * -14).toFixed(1)}px, ${(smoothMouseY * -10).toFixed(1)}px, 0) scale(${(0.84 + aboutW * 0.24).toFixed(3)})`;
          for (let i = 0; i < 3; i += 1) {
            const layer = portalLayerRefs.current[i];
            if (!layer) continue;
            const rot = clock * (i % 2 === 0 ? 5 : -6) + aboutW * (i + 1) * 18;
            const z = i * 32 * aboutW;
            layer.style.transform = `translateZ(${z.toFixed(1)}px) rotateZ(${rot.toFixed(1)}deg) scale(${(1 - i * 0.16 + aboutW * 0.08).toFixed(3)})`;
          }
        }
      }

      // EDUCATION: Illuminated vertical crystal timeline fragments
      if (eduTimelineRef.current) {
        eduTimelineRef.current.style.opacity = eduW.toFixed(2);
        if (eduW > 0.02) {
          for (let i = 0; i < 4; i += 1) {
            const shard = eduShardRefs.current[i];
            if (!shard) continue;
            const lit = clamp(eduProg * 4.2 - i * 0.72, isLight ? 0.56 : 0.18, 1);
            const driftY = Math.sin(clock * 1.1 + i * 1.2) * 5;
            shard.style.opacity = lit.toFixed(2);
            shard.style.transform = `translate3d(0, ${driftY.toFixed(1)}px, ${(lit * 24).toFixed(1)}px) scale(${(0.86 + lit * 0.22).toFixed(2)}) rotateY(${(smoothMouseX * 12).toFixed(1)}deg)`;
          }
        }
      }

      // TRAINING & SERVICES: Connected silk path energy overlay
      if (servicesRibbonsRef.current) {
        servicesRibbonsRef.current.style.opacity = clamp(silkConnectW * 0.92, 0, 0.92).toFixed(2);
        if (silkConnectW > 0.02) {
          servicesRibbonsRef.current.style.transform = `translate3d(${(smoothMouseX * 10).toFixed(1)}px, ${((0.5 - silkConnectW) * 18).toFixed(1)}px, 0)`;
        }
      }

      // PROJECTS: Holographic gallery flight rings & technical geometry
      if (projectsGalleryRef.current) {
        projectsGalleryRef.current.style.opacity = clamp(projectsW * 0.92, 0, 0.92).toFixed(2);
        if (projectsW > 0.02) {
          projectsGalleryRef.current.style.transform = `translate3d(${(smoothMouseX * -12).toFixed(1)}px, ${(smoothMouseY * -10).toFixed(1)}px, 0)`;
        }
      }

      // ACHIEVEMENTS: Progressive illumination of 4 crystal milestone jewels
      if (achievementsArcRef.current) {
        achievementsArcRef.current.style.opacity = achievementsW.toFixed(2);
        if (achievementsW > 0.02) {
          for (let i = 0; i < 4; i += 1) {
            const mEl = milestoneCrystalRefs.current[i];
            if (!mEl) continue;
            const lit = clamp(achievementsProg * 3.8 - i * 0.65, isLight ? 0.56 : 0.22, 1);
            const bob = Math.sin(clock * 1.2 + i) * 5;
            mEl.style.opacity = lit.toFixed(2);
            mEl.style.transform = `translate3d(0, ${bob.toFixed(1)}px, 0) scale(${(0.85 + lit * 0.25).toFixed(2)})`;
          }
        }
      }

      // CONTACT: Illuminated approach paths leading toward Contact cards
      if (contactPathsRef.current) {
        contactPathsRef.current.style.opacity = clamp(contactW * 1.05, 0, 0.96).toFixed(2);
        if (contactW > 0.02) {
          contactPathsRef.current.style.transform = `translate3d(0, ${((1 - contactW) * 26).toFixed(1)}px, 0)`;
        }
      }

      // ------------------------------------------------------------------
      // 4. FLOATING REFRACTIVE GLASS SPHERES & ROSE-QUARTZ CRYSTAL SHARDS
      // ------------------------------------------------------------------
      const sphereConfigs = [
        { baseX: 11, baseY: 22, mx: -24, my: -18, scrollY: -95, freq: 0.55 },
        { baseX: 88, baseY: 66, mx: 28, my: 22, scrollY: 85, freq: 0.45 },
        { baseX: 18, baseY: 78, mx: -16, my: 14, scrollY: -65, freq: 0.62 },
      ];
      for (let i = 0; i < sphereConfigs.length; i += 1) {
        const el = sphereRefs.current[i];
        if (!el) continue;
        const cfg = sphereConfigs[i];
        const floatY = Math.sin(clock * cfg.freq + i * 2.1) * 10;
        const floatX = Math.cos(clock * cfg.freq * 0.7 + i) * 7;
        const tx = smoothMouseX * cfg.mx + floatX;
        const ty = smoothMouseY * cfg.my + floatY + (smoothScrollNorm - 0.5) * cfg.scrollY;
        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
      }

      const shardConfigs = [
        { mx: 18, my: -14, scrollY: -120, rotBase: -18, freq: 0.68 },
        { mx: -22, my: 16, scrollY: 95, rotBase: 24, freq: 0.52 },
        { mx: 14, my: 18, scrollY: -80, rotBase: -32, freq: 0.6 },
        { mx: -16, my: -12, scrollY: 110, rotBase: 14, freq: 0.48 },
      ];
      for (let i = 0; i < shardConfigs.length; i += 1) {
        const el = shardRefs.current[i];
        if (!el) continue;
        const cfg = shardConfigs[i];
        const fy = Math.sin(clock * cfg.freq + i * 1.7) * 11;
        const rotZ = cfg.rotBase + Math.sin(clock * 0.4 + i) * 6 + smoothScrollNorm * (i % 2 === 0 ? 22 : -22);
        const rotY = smoothMouseX * 14 + Math.cos(clock * 0.5 + i) * 10;
        const tx = smoothMouseX * cfg.mx;
        const ty = smoothMouseY * cfg.my + fy + (smoothScrollNorm - 0.5) * cfg.scrollY;
        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateZ(${rotZ.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg)`;
      }

      rafId = window.requestAnimationFrame(frame);
    };

    const dtFactor = (dtSec: number) => dtSec * 60;

    rafId = window.requestAnimationFrame(frame);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reduced, isLight]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] overflow-hidden select-none"
    >
      {/* Shared SVG Luxury Materials: Rose Gold, Pearlescent Glass, Rose-Quartz Refraction */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <linearGradient id="reu-petal-glass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#FF85B8' : '#FFFFFF'} stopOpacity={isLight ? '0.9' : '0.46'} />
            <stop offset="24%" stopColor={isLight ? '#D63384' : '#F5D7E3'} stopOpacity={isLight ? '0.88' : '0.26'} />
            <stop offset="58%" stopColor={isLight ? '#B82266' : '#A96F82'} stopOpacity={isLight ? '0.9' : '0.18'} />
            <stop offset="84%" stopColor={isLight ? '#A51F59' : '#D8AAB8'} stopOpacity={isLight ? '0.94' : '0.36'} />
            <stop offset="100%" stopColor={isLight ? '#D63384' : '#D8AAB8'} stopOpacity={isLight ? '0.9' : '0.36'} />
          </linearGradient>

          <linearGradient id="reu-petal-prism" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#FFA6CD' : '#FFFFFF'} stopOpacity={isLight ? '0.84' : '0.52'} />
            <stop offset="36%" stopColor={isLight ? '#EC4899' : '#D8AAB8'} stopOpacity={isLight ? '0.78' : '0.2'} />
            <stop offset="72%" stopColor={isLight ? '#D63384' : '#A96F82'} stopOpacity={isLight ? '0.82' : '0.18'} />
            <stop offset="100%" stopColor={isLight ? '#A51F59' : '#6D4152'} stopOpacity={isLight ? '0.88' : '0.14'} />
          </linearGradient>

          <linearGradient id="reu-rose-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#FF85B8' : '#FFF8FA'} />
            <stop offset="28%" stopColor={isLight ? '#D63384' : '#E6BAC9'} />
            <stop offset="66%" stopColor={isLight ? '#A51F59' : '#A96F82'} />
            <stop offset="100%" stopColor={isLight ? '#700D3B' : '#6C3E4F'} />
          </linearGradient>

          <linearGradient id="reu-quartz-crystal" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#FF7EB6' : '#FFF9FB'} stopOpacity={isLight ? '0.92' : '0.65'} />
            <stop offset="26%" stopColor={isLight ? '#D63384' : '#D8AAB8'} stopOpacity={isLight ? '0.9' : '0.28'} />
            <stop offset="58%" stopColor={isLight ? '#B82266' : '#A96F82'} stopOpacity={isLight ? '0.92' : '0.22'} />
            <stop offset="84%" stopColor={isLight ? '#A51F59' : '#F5EEF0'} stopOpacity={isLight ? '0.94' : '0.48'} />
            <stop offset="100%" stopColor={isLight ? '#7D1442' : '#F5EEF0'} stopOpacity={isLight ? '0.92' : '0.48'} />
          </linearGradient>

          <radialGradient id="reu-glass-sphere" cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isLight ? '0.94' : '0.55'} />
            <stop offset="26%" stopColor={isLight ? '#FF85B8' : '#F4D8E2'} stopOpacity={isLight ? '0.84' : '0.22'} />
            <stop offset="58%" stopColor={isLight ? '#D63384' : '#A96F82'} stopOpacity={isLight ? '0.8' : '0.1'} />
            <stop offset="86%" stopColor={isLight ? '#A51F59' : '#D8AAB8'} stopOpacity={isLight ? '0.9' : '0.34'} />
            <stop offset="100%" stopColor={isLight ? '#7D1442' : '#FFF8FB'} stopOpacity={isLight ? '0.92' : '0.48'} />
          </radialGradient>

          <linearGradient id="reu-silk-ribbon" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isLight ? '#B8728A' : '#A96F82'} stopOpacity="0" />
            <stop offset="25%" stopColor={isLight ? '#C87F98' : '#D8AAB8'} stopOpacity={isLight ? '0.58' : '0.55'} />
            <stop offset="50%" stopColor={isLight ? '#E2B6A6' : '#F5EEF0'} stopOpacity={isLight ? '0.68' : '0.72'} />
            <stop offset="75%" stopColor={isLight ? '#A86079' : '#A96F82'} stopOpacity={isLight ? '0.58' : '0.55'} />
            <stop offset="100%" stopColor={isLight ? '#C87F98' : '#D8AAB8'} stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Deep Atmospheric Mesh Anchors */}
      <div className="absolute -top-40 -left-32 h-[440px] w-[440px] rounded-full bg-[var(--mesh-a)] blur-3xl opacity-70 dark:opacity-55" />
      <div className="absolute top-[30%] -right-36 h-[420px] w-[420px] rounded-full bg-[var(--mesh-b)] blur-3xl opacity-65 dark:opacity-45" />

      {/* Dynamic Canvas Layer: Volumetric Lighting, Liquid Silk, Crystal Dust & Light Wisps */}
      {!reduced && <canvas ref={canvasRef} className="block h-full w-full" />}

      {/* 3D Sculptural Architecture Stage */}
      <div
        ref={stage3DRef}
        style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
        className="pointer-events-none absolute inset-0"
      >
        {/* ------------------------------------------------------------ */}
        {/* FLOATING REFRACTIVE GLASS SPHERES                            */}
        {/* ------------------------------------------------------------ */}
        {/* Sphere 1 — Top-left medium refractive orb with tilted ring */}
        <div
          ref={(el) => {
            sphereRefs.current[0] = el;
          }}
          className="absolute top-[16%] left-[6%] hidden h-24 w-24 will-change-transform md:block lg:h-28 lg:w-28"
        >
          <svg
            viewBox="0 0 140 140"
            fill="none"
            className={`h-full w-full overflow-visible ${
              isLight ? 'opacity-95 drop-shadow-[0_10px_18px_rgba(165,31,89,0.26)]' : 'opacity-72'
            }`}
          >
            <circle
              cx="70"
              cy="70"
              r="46"
              fill="url(#reu-glass-sphere)"
              stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
              strokeWidth={isLight ? '1.65' : '1'}
            />
            <ellipse
              cx="53"
              cy="47"
              rx="13"
              ry="7"
              transform="rotate(-32 53 47)"
              fill="#FFFFFF"
              fillOpacity={isLight ? '0.88' : '0.52'}
            />
            <path
              d="M 42 96 A 38 38 0 0 0 100 94"
              stroke={isLight ? '#FF9EC7' : '#F5D7E3'}
              strokeOpacity={isLight ? '0.9' : '0.55'}
              strokeWidth={isLight ? '1.9' : '1.6'}
              strokeLinecap="round"
            />
            <ellipse
              cx="70"
              cy="70"
              rx="62"
              ry="16"
              transform="rotate(-24 70 70)"
              stroke={isLight ? '#A51F59' : 'url(#reu-rose-gold)'}
              strokeOpacity={isLight ? '0.88' : '0.58'}
              strokeWidth={isLight ? '1.45' : '0.9'}
            />
          </svg>
        </div>

        {/* Sphere 2 — Right mid-deep floating crystal sphere */}
        <div
          ref={(el) => {
            sphereRefs.current[1] = el;
          }}
          className="absolute top-[60%] right-[5%] hidden h-20 w-20 will-change-transform sm:block lg:h-24 lg:w-24"
        >
          <svg
            viewBox="0 0 120 120"
            fill="none"
            className={`h-full w-full overflow-visible ${
              isLight ? 'opacity-95 drop-shadow-[0_8px_16px_rgba(165,31,89,0.24)]' : 'opacity-68'
            }`}
          >
            <circle
              cx="60"
              cy="60"
              r="42"
              fill="url(#reu-glass-sphere)"
              stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
              strokeWidth={isLight ? '1.6' : '0.95'}
            />
            <ellipse
              cx="45"
              cy="40"
              rx="11"
              ry="6"
              transform="rotate(-30 45 40)"
              fill="#FFFFFF"
              fillOpacity={isLight ? '0.86' : '0.48'}
            />
            <circle cx="74" cy="78" r="14" fill={isLight ? 'rgba(255,133,184,0.48)' : 'rgba(216,170,184,0.16)'} />
          </svg>
        </div>

        {/* Sphere 3 — Lower-left pearlescent micro-sphere */}
        <div
          ref={(el) => {
            sphereRefs.current[2] = el;
          }}
          className="absolute bottom-[14%] left-[12%] hidden h-14 w-14 will-change-transform lg:block"
        >
          <svg
            viewBox="0 0 80 80"
            fill="none"
            className={`h-full w-full overflow-visible ${
              isLight ? 'opacity-95 drop-shadow-[0_6px_14px_rgba(165,31,89,0.24)]' : 'opacity-68'
            }`}
          >
            <circle
              cx="40"
              cy="40"
              r="30"
              fill="url(#reu-glass-sphere)"
              stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
              strokeWidth={isLight ? '1.55' : '0.85'}
            />
            <ellipse
              cx="29"
              cy="27"
              rx="8"
              ry="4.5"
              transform="rotate(-28 29 27)"
              fill="#FFFFFF"
              fillOpacity={isLight ? '0.88' : '0.55'}
            />
          </svg>
        </div>

        {/* ------------------------------------------------------------ */}
        {/* TRANSPARENT ROSE-QUARTZ CRYSTAL SCULPTURES & FRAGMENTS       */}
        {/* ------------------------------------------------------------ */}
        {[
          'top-[12%] right-[12%] h-16 w-12 hidden md:block',
          'top-[42%] left-[4%] h-20 w-14 hidden lg:block',
          'bottom-[22%] right-[11%] h-16 w-12 hidden md:block',
          'bottom-[38%] left-[9%] h-12 w-9 hidden sm:block',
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
                isLight ? 'opacity-98 drop-shadow-[0_10px_18px_rgba(165,31,89,0.28)]' : 'opacity-68'
              }`}
            >
              <polygon
                points="32,4 54,28 48,76 32,92 16,76 10,28"
                fill="url(#reu-quartz-crystal)"
                stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
                strokeWidth={isLight ? '1.8' : '1'}
                strokeLinejoin="round"
              />
              <polygon points="32,4 54,28 32,52 10,28" fill="url(#reu-petal-prism)" />
              {isLight && (
                <>
                  {/* Faceted gemstone cuts, deep berry shadow & brighter pink reflective facets */}
                  <polygon points="32,4 32,52 10,28" fill="rgba(255,138,190,0.52)" />
                  <polygon points="32,52 54,28 48,76 32,92" fill="rgba(112,13,59,0.38)" />
                  <polygon
                    points="32,16 44,44 32,76 20,44"
                    fill="rgba(236,72,153,0.46)"
                    stroke="#FFC2DC"
                    strokeOpacity="0.92"
                    strokeWidth="0.9"
                  />
                  <polygon points="24,18 32,10 30,26 19,26" fill="#FFFFFF" fillOpacity="0.72" />
                </>
              )}
              <line
                x1="32"
                y1="4"
                x2="32"
                y2="92"
                stroke={isLight ? '#FFD1E6' : '#FFF6F9'}
                strokeOpacity={isLight ? '0.94' : '0.55'}
                strokeWidth={isLight ? '1.15' : '0.7'}
              />
              <line
                x1="10"
                y1="28"
                x2="54"
                y2="28"
                stroke={isLight ? '#700D3B' : '#FFF6F9'}
                strokeOpacity={isLight ? '0.72' : '0.4'}
                strokeWidth={isLight ? '1.05' : '0.65'}
              />
            </svg>
          </div>
        ))}

        {/* ------------------------------------------------------------ */}
        {/* CHAPTER OVERLAY: ABOUT — OPENING 3D CRYSTAL PORTAL           */}
        {/* ------------------------------------------------------------ */}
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
                  isLight ? 'drop-shadow-[0_8px_18px_rgba(165,31,89,0.22)]' : ''
                }`}
              >
                <polygon
                  points="160,16 284,88 284,232 160,304 36,232 36,88"
                  fill={
                    layerIdx === 2
                      ? isLight
                        ? 'rgba(214,51,132,0.2)'
                        : 'rgba(216,170,184,0.06)'
                      : isLight
                        ? 'rgba(165,31,89,0.12)'
                        : 'none'
                  }
                  stroke={isLight ? (layerIdx === 0 ? '#A51F59' : '#D63384') : 'url(#reu-rose-gold)'}
                  strokeOpacity={(isLight ? 0.88 : 0.48) - layerIdx * 0.1}
                  strokeWidth={(isLight ? 2.1 : 1.3) - layerIdx * 0.24}
                />
                {isLight && layerIdx === 0 && (
                  <polygon
                    points="160,34 268,96 268,224 160,286 52,224 52,96"
                    stroke="#FF85B8"
                    strokeOpacity="0.68"
                    strokeWidth="1"
                  />
                )}
                <circle
                  cx="160"
                  cy="160"
                  r={116 - layerIdx * 18}
                  stroke={isLight ? '#A51F59' : '#F5EEF0'}
                  strokeOpacity={isLight ? '0.62' : '0.22'}
                  strokeWidth={isLight ? '1.35' : '1'}
                  strokeDasharray="4 8"
                />
              </svg>
            </div>
          ))}
        </div>

        {/* ------------------------------------------------------------ */}
        {/* CHAPTER OVERLAY: EDUCATION — CRYSTAL TIMELINE ALIGNMENT      */}
        {/* ------------------------------------------------------------ */}
        <div
          ref={eduTimelineRef}
          style={{ opacity: 0, transformStyle: 'preserve-3d' }}
          className="absolute top-[18%] right-[7%] hidden h-[64vh] w-16 flex-col items-center justify-between will-change-transform lg:flex"
        >
          <div
            className={`absolute inset-y-4 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-transparent ${
              isLight ? 'via-[#A51F59]/80' : 'via-[#D8AAB8]/55'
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
                  isLight ? 'drop-shadow-[0_6px_14px_rgba(165,31,89,0.28)]' : ''
                }`}
              >
                <polygon
                  points="20,2 36,24 20,58 4,24"
                  fill="url(#reu-quartz-crystal)"
                  stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
                  strokeWidth={isLight ? '1.7' : '1'}
                  strokeLinejoin="round"
                />
                {isLight && (
                  <>
                    <polygon points="20,2 36,24 20,28 4,24" fill="rgba(255,138,190,0.58)" />
                    <polygon points="20,28 36,24 20,58" fill="rgba(112,13,59,0.4)" />
                    <polygon points="20,10 28,24 20,44 12,24" fill="#FF85B8" fillOpacity="0.62" />
                    <polygon points="15,15 20,7 19,20 12,21" fill="#FFFFFF" fillOpacity="0.72" />
                    <line x1="20" y1="2" x2="20" y2="58" stroke="#FFD1E6" strokeOpacity="0.92" strokeWidth="1" />
                    <line x1="4" y1="24" x2="36" y2="24" stroke="#700D3B" strokeOpacity="0.68" strokeWidth="0.9" />
                  </>
                )}
                <circle
                  cx="20"
                  cy="24"
                  r="3"
                  fill="#FFF8FA"
                  stroke={isLight ? '#A51F59' : 'none'}
                  strokeWidth={isLight ? '1' : '0'}
                />
              </svg>
            </div>
          ))}
        </div>

        {/* ------------------------------------------------------------ */}
        {/* CHAPTER OVERLAY: TRAINING & SERVICES — LIQUID SILK PATHS     */}
        {/* ------------------------------------------------------------ */}
        <div
          ref={servicesRibbonsRef}
          style={{ opacity: 0 }}
          className="absolute inset-x-0 top-[14%] h-[72vh] will-change-transform"
        >
          <svg viewBox="0 0 1200 600" fill="none" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M -40 160 C 260 60, 440 340, 740 210 C 950 120, 1080 280, 1240 180"
              stroke="url(#reu-silk-ribbon)"
              strokeWidth={isLight ? '2.2' : '2.4'}
            />
            <path
              d="M -40 420 C 220 510, 520 260, 790 390 C 980 480, 1110 310, 1240 380"
              stroke="url(#reu-silk-ribbon)"
              strokeWidth={isLight ? '1.8' : '1.8'}
            />
            {[
              [280, 178],
              [560, 260],
              [790, 390],
              [980, 210],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="7.5"
                  fill={isLight ? 'rgba(243,204,217,0.38)' : 'rgba(216,170,184,0.18)'}
                  stroke={isLight ? '#B8728A' : '#D8AAB8'}
                  strokeWidth={isLight ? '1.1' : '1'}
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r="2.4"
                  fill={isLight ? '#FFFFFF' : '#FFF7FA'}
                  stroke={isLight ? '#B8728A' : 'none'}
                  strokeWidth={isLight ? '0.6' : '0'}
                />
              </g>
            ))}
          </svg>
        </div>

        {/* ------------------------------------------------------------ */}
        {/* CHAPTER OVERLAY: PROJECTS — HOLOGRAPHIC INTELLIGENCE GALLERY */}
        {/* ------------------------------------------------------------ */}
        <div
          ref={projectsGalleryRef}
          style={{ opacity: 0 }}
          className="absolute inset-0 hidden items-center justify-center will-change-transform md:flex"
        >
          <svg
            viewBox="0 0 1200 720"
            fill="none"
            className="h-full w-full max-w-6xl opacity-75"
          >
            <circle
              cx="600"
              cy="360"
              r="245"
              stroke={isLight ? '#C47D95' : '#D8AAB8'}
              strokeOpacity={isLight ? '0.35' : '0.24'}
              strokeWidth={isLight ? '1.15' : '1'}
              strokeDasharray="6 10"
            />
            <circle
              cx="600"
              cy="360"
              r="320"
              stroke={isLight ? '#D498AD' : '#A96F82'}
              strokeOpacity={isLight ? '0.28' : '0.18'}
              strokeWidth={isLight ? '1.05' : '1'}
              strokeDasharray="2 8"
            />
            <path
              d="M 110 520 Q 420 210 600 360 T 1090 190"
              stroke="url(#reu-silk-ribbon)"
              strokeWidth={isLight ? '1.7' : '1.5'}
              strokeDasharray="6 6"
            />
            <path
              d="M 130 220 Q 480 490 600 360 T 1070 490"
              stroke={isLight ? '#C47D95' : '#A96F82'}
              strokeOpacity={isLight ? '0.38' : '0.32'}
              strokeWidth={isLight ? '1.2' : '1.2'}
            />
          </svg>
        </div>

        {/* ------------------------------------------------------------ */}
        {/* CHAPTER OVERLAY: ACHIEVEMENTS — CRYSTAL MILESTONES ARC       */}
        {/* ------------------------------------------------------------ */}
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
                  isLight ? 'drop-shadow-[0_8px_16px_rgba(165,31,89,0.28)]' : ''
                }`}
              >
                <polygon
                  points="24,2 44,26 36,64 24,66 12,64 4,26"
                  fill="url(#reu-quartz-crystal)"
                  stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
                  strokeWidth={isLight ? '1.75' : '1.15'}
                  strokeLinejoin="round"
                />
                {isLight && (
                  <>
                    <polygon points="24,2 44,26 24,28 4,26" fill="rgba(255,138,190,0.52)" />
                    <polygon points="24,28 44,26 36,64 24,66" fill="rgba(112,13,59,0.38)" />
                  </>
                )}
                <polygon
                  points="24,10 34,26 24,48 14,26"
                  fill={isLight ? '#FF85B8' : '#FFF7FA'}
                  fillOpacity={isLight ? '0.78' : '0.45'}
                  stroke={isLight ? '#FFD1E6' : 'none'}
                  strokeOpacity="0.92"
                  strokeWidth="0.85"
                />
                {isLight && (
                  <>
                    <polygon points="18,16 24,8 22,22 14,23" fill="#FFFFFF" fillOpacity="0.68" />
                    <line x1="24" y1="2" x2="24" y2="66" stroke="#FFD1E6" strokeOpacity="0.9" strokeWidth="1" />
                  </>
                )}
              </svg>
            </div>
          ))}
        </div>

        {/* ------------------------------------------------------------ */}
        {/* CHAPTER OVERLAY: CONTACT — FINAL ILLUMINATED PATHS           */}
        {/* ------------------------------------------------------------ */}
        <div
          ref={contactPathsRef}
          style={{ opacity: 0 }}
          className="absolute inset-x-0 bottom-0 h-[56vh] will-change-transform"
        >
          <svg viewBox="0 0 1200 440" fill="none" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M 180 440 Q 420 260 600 180"
              stroke="url(#reu-silk-ribbon)"
              strokeWidth={isLight ? '2.1' : '2.2'}
            />
            <path
              d="M 1020 440 Q 780 260 600 180"
              stroke="url(#reu-silk-ribbon)"
              strokeWidth={isLight ? '2.1' : '2.2'}
            />
            <path
              d="M 340 440 Q 500 300 600 180 M 860 440 Q 700 300 600 180"
              stroke={isLight ? '#B8728A' : '#D8AAB8'}
              strokeOpacity={isLight ? '0.45' : '0.34'}
              strokeWidth={isLight ? '1.25' : '1.2'}
              strokeDasharray="5 7"
            />
          </svg>
        </div>

        {/* ------------------------------------------------------------ */}
        {/* SIGNATURE CENTERPIECE: THE EVOLVING 3D CRYSTAL FLOWER        */}
        {/* ------------------------------------------------------------ */}
        <div
          ref={flowerPosRef}
          style={{
            transform: 'translate3d(calc(78vw - 50%), calc(32vh - 50%), 0) scale(0.95)',
            opacity: reduced ? (isLight ? 0.94 : 0.72) : isLight ? 0.94 : 0.72,
            transformStyle: 'preserve-3d',
          }}
          className="fixed top-0 left-0 h-[270px] w-[270px] will-change-transform sm:h-[310px] sm:w-[310px]"
        >
          {/* Ambient Pearlescent Glow Behind Crystal Flower */}
          <div
            ref={flowerAuraRef}
            style={{
              background: isLight
                ? 'radial-gradient(circle, rgba(214,51,132,0.16) 0%, rgba(165,31,89,0.06) 46%, transparent 72%)'
                : 'radial-gradient(circle, rgba(245,238,240,0.22) 0%, rgba(216,170,184,0.18) 38%, rgba(169,111,130,0.08) 65%, transparent 78%)',
            }}
            className="absolute inset-4 rounded-full blur-2xl"
          />

          {/* Neural Network Metamorphosis Layer (Peaks in #skills) */}
          <svg
            ref={flowerNeuralRef}
            viewBox="0 0 320 320"
            fill="none"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            {NEURAL_SPOKES.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = 160 + Math.cos(rad) * 32;
              const y1 = 160 + Math.sin(rad) * 32;
              const x2 = 160 + Math.cos(rad) * 144;
              const y2 = 160 + Math.sin(rad) * 144;
              const nextRad = ((deg + 45) * Math.PI) / 180;
              const nx = 160 + Math.cos(nextRad) * 144;
              const ny = 160 + Math.sin(nextRad) * 144;
              return (
                <g key={idx}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isLight ? '#A51F59' : '#D8AAB8'}
                    strokeOpacity={isLight ? '0.58' : '0.65'}
                    strokeWidth={isLight ? '1.2' : '1.15'}
                  />
                  <line
                    x1={x2}
                    y1={y2}
                    x2={nx}
                    y2={ny}
                    stroke={isLight ? '#D63384' : '#A96F82'}
                    strokeOpacity={isLight ? '0.48' : '0.45'}
                    strokeWidth="1.05"
                    strokeDasharray="3 5"
                  />
                  <circle
                    cx={x2}
                    cy={y2}
                    r="4.2"
                    fill={isLight ? '#FF85B8' : '#F5EEF0'}
                    stroke={isLight ? '#A51F59' : '#A96F82'}
                    strokeWidth="1.2"
                  />
                </g>
              );
            })}
            <circle
              cx="160"
              cy="160"
              r="88"
              stroke={isLight ? '#A51F59' : '#D8AAB8'}
              strokeOpacity={isLight ? '0.46' : '0.42'}
              strokeDasharray="4 6"
            />
          </svg>

          {/* Holographic Aviation Radar Overlay (Peaks in #projects) */}
          <svg
            ref={flowerRadarRef}
            viewBox="0 0 320 320"
            fill="none"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible will-change-transform"
          >
            <circle
              cx="160"
              cy="160"
              r="146"
              stroke={isLight ? '#A51F59' : '#D8AAB8'}
              strokeOpacity={isLight ? '0.52' : '0.55'}
              strokeWidth="1.2"
              strokeDasharray="6 8"
            />
            <circle
              cx="160"
              cy="160"
              r="112"
              stroke={isLight ? '#D63384' : '#A96F82'}
              strokeOpacity={isLight ? '0.48' : '0.45'}
              strokeWidth="1.1"
            />
            <line
              x1="12"
              y1="160"
              x2="308"
              y2="160"
              stroke={isLight ? '#A51F59' : '#D8AAB8'}
              strokeOpacity={isLight ? '0.32' : '0.28'}
              strokeWidth="0.9"
            />
            <line
              x1="160"
              y1="12"
              x2="160"
              y2="308"
              stroke={isLight ? '#A51F59' : '#D8AAB8'}
              strokeOpacity={isLight ? '0.32' : '0.28'}
              strokeWidth="0.9"
            />
            <path d="M 160 14 L 164 26 L 156 26 Z" fill={isLight ? '#A51F59' : '#F5EEF0'} fillOpacity="0.82" />
          </svg>

          {/* Real CSS 3D Flower Container */}
          <div
            ref={flowerStageRef}
            style={{
              transformStyle: 'preserve-3d',
              transform: 'rotateX(16deg) rotateY(-10deg)',
            }}
            className="relative flex h-full w-full items-center justify-center will-change-transform"
          >
            {/* Outer Orbital Metallic Ring A */}
            <div
              ref={flowerRingARef}
              style={{
                transformStyle: 'preserve-3d',
                transform: 'rotateX(70deg) rotateY(14deg)',
              }}
              className={`pointer-events-none absolute h-[240px] w-[240px] rounded-full will-change-transform ${
                isLight
                  ? 'border border-[#A51F59]/80 shadow-[0_0_12px_rgba(165,31,89,0.22)]'
                  : 'border border-[#D8AAB8]/55 shadow-[0_0_16px_rgba(216,170,184,0.28)]'
              }`}
            />

            {/* Outer Orbital Metallic Ring B */}
            <div
              ref={flowerRingBRef}
              style={{
                transformStyle: 'preserve-3d',
                transform: 'rotateX(64deg) rotateY(-22deg)',
              }}
              className={`pointer-events-none absolute h-[210px] w-[210px] rounded-full border-dashed will-change-transform ${
                isLight
                  ? 'border border-[#D63384]/75'
                  : 'border border-[#F5EEF0]/45'
              }`}
            />

            {/* 8 Large Outer Sculpted Crystal Petals */}
            {OUTER_PETAL_ANGLES.map((deg, idx) => (
              <div
                key={`outer-${deg}`}
                ref={(el) => {
                  outerPetalRefs.current[idx] = el;
                }}
                style={{
                  bottom: '50%',
                  left: '50%',
                  marginLeft: '-31px',
                  transformOrigin: '50% 100%',
                  transformStyle: 'preserve-3d',
                  transform: `rotateZ(${deg}deg) translateY(-20px) rotateX(46deg)`,
                }}
                className="absolute flex h-[112px] w-[62px] items-center justify-center will-change-transform"
              >
                <svg
                  viewBox="0 0 80 140"
                  fill="none"
                  className={`h-full w-full overflow-visible ${
                    isLight ? 'drop-shadow-[0_6px_14px_rgba(165,31,89,0.26)]' : ''
                  }`}
                >
                  <path
                    d="M40 4 C58 28, 74 64, 62 104 C54 126, 45 134, 40 136 C35 134, 26 126, 18 104 C6 64, 22 28, 40 4 Z"
                    fill="url(#reu-petal-glass)"
                    stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
                    strokeWidth={isLight ? '1.9' : '1.25'}
                    strokeLinejoin="round"
                  />
                  {isLight && (
                    <>
                      {/* Brighter pink illuminated left facet & deep berry-rose right shadow cut */}
                      <path
                        d="M40 6 C26 30, 14 62, 22 96 L40 66 Z"
                        fill="rgba(255,138,190,0.46)"
                      />
                      <path
                        d="M40 66 L58 96 C66 64, 54 32, 40 6 Z"
                        fill="rgba(112,13,59,0.34)"
                      />
                    </>
                  )}
                  {/* Central crystal ridge facet */}
                  <polygon
                    points="40,12 56,64 40,126 24,64"
                    fill="url(#reu-petal-prism)"
                    stroke={isLight ? 'rgba(255,214,232,0.92)' : 'rgba(255,247,250,0.45)'}
                    strokeWidth={isLight ? '1' : '0.6'}
                  />
                  {isLight && (
                    <polygon points="33,24 40,14 39,42 29,48" fill="#FFFFFF" fillOpacity="0.62" />
                  )}
                  <line
                    x1="40"
                    y1="8"
                    x2="40"
                    y2="132"
                    stroke={isLight ? '#FFE4F0' : '#FFF9FB'}
                    strokeOpacity={isLight ? '0.94' : '0.62'}
                    strokeWidth={isLight ? '1.2' : '0.8'}
                  />
                </svg>
              </div>
            ))}

            {/* 6 Inner Pearlescent Chalice Petals */}
            {INNER_PETAL_ANGLES.map((deg, idx) => (
              <div
                key={`inner-${deg}`}
                ref={(el) => {
                  innerPetalRefs.current[idx] = el;
                }}
                style={{
                  bottom: '50%',
                  left: '50%',
                  marginLeft: '-23px',
                  transformOrigin: '50% 100%',
                  transformStyle: 'preserve-3d',
                  transform: `rotateZ(${deg}deg) translateY(-14px) rotateX(38deg) translateZ(10px)`,
                }}
                className="absolute flex h-[80px] w-[46px] items-center justify-center will-change-transform"
              >
                <svg
                  viewBox="0 0 60 100"
                  fill="none"
                  className={`h-full w-full overflow-visible ${
                    isLight ? 'drop-shadow-[0_4px_12px_rgba(165,31,89,0.24)]' : ''
                  }`}
                >
                  <path
                    d="M30 4 C44 24, 54 52, 44 80 C38 92, 33 96, 30 98 C27 96, 22 92, 16 80 C6 52, 16 24, 30 4 Z"
                    fill="url(#reu-quartz-crystal)"
                    stroke={isLight ? '#700D3B' : 'url(#reu-rose-gold)'}
                    strokeWidth={isLight ? '1.75' : '1.15'}
                  />
                  {isLight && (
                    <>
                      <path d="M30 6 C18 26, 12 48, 18 76 L30 48 Z" fill="rgba(255,138,190,0.44)" />
                      <path d="M30 48 L42 76 C48 48, 42 26, 30 6 Z" fill="rgba(112,13,59,0.34)" />
                      <polygon
                        points="30,10 41,48 30,86 19,48"
                        fill="url(#reu-petal-prism)"
                        stroke="rgba(255,214,232,0.9)"
                        strokeWidth="0.9"
                      />
                      <polygon points="24,20 30,11 29,34 22,38" fill="#FFFFFF" fillOpacity="0.6" />
                    </>
                  )}
                  <line
                    x1="30"
                    y1="8"
                    x2="30"
                    y2="94"
                    stroke={isLight ? '#FFE4F0' : '#FFF7FA'}
                    strokeOpacity={isLight ? '0.94' : '0.65'}
                    strokeWidth={isLight ? '1.05' : '0.7'}
                  />
                </svg>
              </div>
            ))}

            {/* Glowing Luminous Rose-Quartz Jewel Core */}
            <div
              ref={flowerCoreRef}
              style={{ transform: 'translateZ(30px)' }}
              className="relative flex h-12 w-12 items-center justify-center will-change-transform"
            >
              <svg
                viewBox="0 0 64 64"
                fill="none"
                className={`h-full w-full overflow-visible ${
                  isLight ? 'drop-shadow-[0_6px_14px_rgba(165,31,89,0.34)]' : ''
                }`}
              >
                <circle cx="32" cy="32" r="22" fill={isLight ? 'rgba(214,51,132,0.28)' : 'rgba(216,170,184,0.34)'} />
                <polygon
                  points="32,8 49,24 44,48 20,48 15,24"
                  fill="url(#reu-quartz-crystal)"
                  stroke={isLight ? '#700D3B' : '#FFF7FA'}
                  strokeWidth={isLight ? '1.85' : '1.2'}
                  strokeLinejoin="round"
                />
                {isLight && (
                  <polygon points="32,8 49,24 44,48 32,32" fill="rgba(112,13,59,0.34)" />
                )}
                <polygon
                  points="32,16 41,32 32,46 23,32"
                  fill={isLight ? '#FF85B8' : '#FFE6F0'}
                  fillOpacity={isLight ? '0.86' : '0.78'}
                  stroke={isLight ? '#FFFFFF' : 'none'}
                  strokeWidth="0.95"
                />
                <circle cx="30" cy="24" r="2.8" fill="#FFFFFF" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
