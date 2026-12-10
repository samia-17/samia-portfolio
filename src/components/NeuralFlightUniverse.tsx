import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { usePreferences } from '../context/PreferencesContext';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number; // 0.35 (far) .. 1.0 (near)
  radius: number;
  tone: 'rose' | 'blush' | 'pearl';
  phase: number;
}

interface PulseTrajectory {
  yRatio: number;
  amp: number;
  speed: number;
  progress: number;
  direction: 1 | -1;
}

interface RadarWave {
  xRatio: number;
  yRatio: number;
  phase: number;
  maxRadius: number;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function NeuralFlightUniverse() {
  const reduced = useReducedMotion();
  const { theme } = usePreferences();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reduced || typeof window === 'undefined') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const cores = navigator.hardwareConcurrency ?? 4;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const isLowPower = cores <= 2 || !!conn?.saveData;
    const isLight = theme === 'light';

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let compactMode = width < 768 || isLowPower;

    const setupSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, compactMode ? 1.25 : 1.75);
      compactMode = width < 768 || isLowPower;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setupSize();

    const particleCount = compactMode ? 24 : 54;
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => {
      const depth = 0.35 + ((i * 37) % 65) / 100;
      const toneRoll = i % 7;
      const tone: Particle['tone'] =
        toneRoll === 0 ? 'pearl' : toneRoll % 2 === 0 ? 'blush' : 'rose';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22 * depth,
        vy: (Math.random() - 0.5) * 0.18 * depth - 0.04 * depth,
        depth,
        radius: (0.9 + depth * 1.45) * (tone === 'pearl' ? 0.92 : 1),
        tone,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const trajectories: PulseTrajectory[] = compactMode
      ? [{ yRatio: 0.36, amp: 44, speed: 0.0014, progress: 0.25, direction: 1 }]
      : [
          { yRatio: 0.24, amp: 52, speed: 0.0014, progress: 0.15, direction: 1 },
          { yRatio: 0.56, amp: 64, speed: 0.0011, progress: 0.58, direction: -1 },
          { yRatio: 0.82, amp: 42, speed: 0.0013, progress: 0.82, direction: 1 },
        ];

    const radarWaves: RadarWave[] = compactMode
      ? [{ xRatio: 0.82, yRatio: 0.3, phase: 0, maxRadius: 150 }]
      : [
          { xRatio: 0.84, yRatio: 0.26, phase: 0.1, maxRadius: 210 },
          { xRatio: 0.16, yRatio: 0.72, phase: 0.55, maxRadius: 185 },
        ];

    let pointerX = width * 0.5;
    let pointerY = height * 0.35;
    let pointerActive = false;
    let scrollNorm = 0;
    let smoothScroll = 0;
    let hidden = document.hidden;
    let rafId: number | null = null;
    let lastTime = performance.now();

    const updateScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollNorm = clamp(window.scrollY / maxScroll, 0, 1);
    };
    updateScroll();

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onResize = () => {
      setupSize();
      updateScroll();
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden && rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      }
    };

    const palette = isLight
      ? {
          rose: '146, 91, 109',
          blush: '131, 78, 96',
          pearl: '90, 56, 70',
          linkAlpha: 0.15,
          glowAlpha: 0.11,
          particleAlphaScale: 0.65,
        }
      : {
          rose: '169, 111, 130',
          blush: '216, 170, 184',
          pearl: '245, 238, 240',
          linkAlpha: 0.24,
          glowAlpha: 0.16,
          particleAlphaScale: 1,
        };

    const frame = (now: number) => {
      rafId = null;
      if (hidden) return;

      const dt = Math.min(38, Math.max(8, now - lastTime));
      const dtFactor = dt / 16.67;
      lastTime = now;

      smoothScroll += (scrollNorm - smoothScroll) * 0.08;

      ctx.clearRect(0, 0, width, height);

      // Scroll-reactive atmospheric zone weights (0..1 per milestone stage)
      const neuralBoost = Math.exp(-Math.pow((smoothScroll - 0.42) / 0.24, 2)); // strongest around Skills/Experience
      const radarBoost = Math.exp(-Math.pow((smoothScroll - 0.66) / 0.24, 2)); // strongest around Services/Projects
      const finaleGlow = clamp((smoothScroll - 0.78) / 0.22, 0, 1); // warmest around Contact

      // 1. Subtle volumetric ambient focal clouds drifting with scroll
      const orb1X = width * (0.18 + Math.sin(smoothScroll * Math.PI) * 0.14);
      const orb1Y = height * (0.22 + smoothScroll * 0.26);
      const g1 = ctx.createRadialGradient(orb1X, orb1Y, 0, orb1X, orb1Y, compactMode ? 220 : 340);
      g1.addColorStop(0, `rgba(${palette.rose}, ${(palette.glowAlpha * (0.75 + neuralBoost * 0.35)).toFixed(3)})`);
      g1.addColorStop(1, `rgba(${palette.rose}, 0)`);
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const orb2X = width * (0.82 - finaleGlow * 0.32);
      const orb2Y = height * (0.72 - smoothScroll * 0.18 + finaleGlow * 0.24);
      const g2 = ctx.createRadialGradient(orb2X, orb2Y, 0, orb2X, orb2Y, compactMode ? 240 : 380);
      g2.addColorStop(0, `rgba(${palette.blush}, ${(palette.glowAlpha * (0.65 + finaleGlow * 0.5)).toFixed(3)})`);
      g2.addColorStop(1, `rgba(${palette.blush}, 0)`);
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // 2. Holographic ambient radar pulse rings (subtle & low opacity)
      for (const rw of radarWaves) {
        rw.phase = (rw.phase + 0.0022 * dtFactor) % 1;
        const cx = width * rw.xRatio;
        const cy = height * (rw.yRatio + (0.5 - smoothScroll) * 0.12);
        const radius = 24 + rw.phase * rw.maxRadius;
        const alpha = (1 - rw.phase) * (isLight ? 0.08 : 0.11) * (0.65 + radarBoost * 0.55);
        if (alpha > 0.01) {
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${palette.blush}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // 3. Curved subtle background flight/data trajectories + travelling light pulses
      for (let tIdx = 0; tIdx < trajectories.length; tIdx += 1) {
        const tr = trajectories[tIdx];
        tr.progress = (tr.progress + tr.speed * dtFactor) % 1;
        const baseY = height * tr.yRatio + (smoothScroll - 0.5) * -90 * (tIdx % 2 === 0 ? 1 : -0.7);
        const startX = -width * 0.08;
        const endX = width * 1.08;
        const ctrlX = width * 0.5;
        const ctrlY = baseY + (tIdx % 2 === 0 ? -tr.amp : tr.amp);

        ctx.beginPath();
        ctx.moveTo(startX, baseY + 24);
        ctx.quadraticCurveTo(ctrlX, ctrlY, endX, baseY - 24);
        ctx.strokeStyle = `rgba(${palette.rose}, ${(isLight ? 0.075 : 0.11).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 8]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Travelling luminous pulse node along bezier
        const u = tr.direction === 1 ? tr.progress : 1 - tr.progress;
        const inv = 1 - u;
        const px = inv * inv * startX + 2 * inv * u * ctrlX + u * u * endX;
        const py = inv * inv * (baseY + 24) + 2 * inv * u * ctrlY + u * u * (baseY - 24);
        const pulseGlow = ctx.createRadialGradient(px, py, 0, px, py, 16);
        pulseGlow.addColorStop(0, `rgba(${palette.pearl}, ${isLight ? '0.45' : '0.72'})`);
        pulseGlow.addColorStop(0.45, `rgba(${palette.blush}, ${isLight ? '0.18' : '0.32'})`);
        pulseGlow.addColorStop(1, `rgba(${palette.rose}, 0)`);
        ctx.fillStyle = pulseGlow;
        ctx.beginPath();
        ctx.arc(px, py, 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Multi-depth particles + dynamic temporary neural links
      const linkRadius = compactMode ? 95 : 132 + neuralBoost * 24;
      const linkRadiusSq = linkRadius * linkRadius;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.phase += 0.025 * dtFactor;
        p.x += p.vx * dtFactor;
        p.y += (p.vy - smoothScroll * 0.03) * dtFactor;

        if (pointerActive && !compactMode) {
          const dxm = p.x - pointerX;
          const dym = p.y - pointerY;
          const distSq = dxm * dxm + dym * dym;
          if (distSq > 4 && distSq < 19000) {
            const force = (1 - Math.sqrt(distSq) / 138) * 0.18 * p.depth;
            p.x += (dxm / Math.sqrt(distSq)) * force * dtFactor;
            p.y += (dym / Math.sqrt(distSq)) * force * dtFactor;
          }
        }

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        const twinkle = 0.65 + 0.35 * Math.sin(p.phase);
        const rgb =
          p.tone === 'pearl' ? palette.pearl : p.tone === 'blush' ? palette.blush : palette.rose;
        const alpha = (0.28 + p.depth * 0.44) * twinkle * palette.particleAlphaScale;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Connect nearby particles sparsely (max 2 links per particle to stay ultra-clean)
      ctx.lineWidth = 0.75;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        let links = 0;
        for (let j = i + 1; j < particles.length; j += 1) {
          if (links >= 2) break;
          const b = particles[j];
          if (Math.abs(a.depth - b.depth) > 0.36) continue;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkRadiusSq) {
            const strength = 1 - Math.sqrt(d2) / linkRadius;
            const alpha =
              strength * palette.linkAlpha * (0.85 + neuralBoost * 0.45) * Math.min(a.depth, b.depth);
            if (alpha > 0.015) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = `rgba(${palette.blush}, ${alpha.toFixed(3)})`;
              ctx.stroke();
              links += 1;
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reduced, theme]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[2] overflow-hidden">
      <div className="absolute -top-44 -left-36 h-[420px] w-[420px] rounded-full bg-[var(--mesh-a)] blur-3xl opacity-50" />
      <div className="absolute top-[28%] -right-36 h-[380px] w-[380px] rounded-full bg-[var(--mesh-b)] blur-3xl opacity-40" />
      {!reduced && <canvas ref={canvasRef} className="block h-full w-full" />}
    </div>
  );
}
