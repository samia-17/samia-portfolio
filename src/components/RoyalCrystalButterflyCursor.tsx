import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { usePreferences } from '../context/PreferencesContext';

const BUTTON_LINK_SELECTOR = 'a, button, [role="button"], [role="tab"], summary';
const TEXT_INPUT_SELECTOR = 'input, textarea, select';
const PROJECT_CARD_SELECTOR = '[data-project-card="true"]';

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  rot: number;
  tone: 'pearl' | 'rose' | 'chrome';
}

/**
 * "THE ROYAL CRYSTAL BUTTERFLY"
 * Signature luxury 3D SVG/CSS cursor combining translucent faceted crystal wings,
 * rose-gold & rose-chrome metallic edging, a luminous rotating central pink gemstone,
 * dual angled metallic orbital rings at distinct angular velocities, and pooled
 * short-lived crystal micro-sparkles.
 *
 * - Strictly `pointer-events: none` so native clicks, focus, and selection never block.
 * - Precision faceted crystal apex sits directly at (curX, curY) while the sculpted
 *   3D butterfly glides slightly below-right so it never obscures hovered text/buttons.
 * - Automatically disabled on touch devices, small viewports (<768px), and reduced motion.
 */
export function RoyalCrystalButterflyCursor() {
  const { theme } = usePreferences();
  const isLight = theme === 'light';
  const motionReduced = useReducedMotion();
  const [mqlReduced, setMqlReduced] = useState(false);
  const reduced = !!motionReduced || mqlReduced;
  const [enabled, setEnabled] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const leftWingRef = useRef<HTMLDivElement>(null);
  const rightWingRef = useRef<HTMLDivElement>(null);
  const gemGroupRef = useRef<SVGGElement>(null);
  const gemCoreGlowRef = useRef<SVGCircleElement>(null);
  const ringARef = useRef<SVGGElement>(null);
  const ringBRef = useRef<SVGGElement>(null);
  const silhouetteGemRef = useRef<HTMLDivElement>(null);
  const apexRef = useRef<HTMLDivElement>(null);
  const particleRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const coarseOnlyMql = window.matchMedia('(pointer: coarse) and (hover: none)');
      const touchNoHoverMql = window.matchMedia(
        '(any-pointer: coarse) and (hover: none) and (pointer: coarse)'
      );
      const reducedMql = window.matchMedia('(prefers-reduced-motion: reduce)');

      const update = () => {
        const isTouchOnly = coarseOnlyMql.matches || touchNoHoverMql.matches;
        const isReduced = reducedMql.matches || !!motionReduced;
        setMqlReduced(reducedMql.matches);
        setEnabled(!isTouchOnly && !isReduced && window.innerWidth >= 768);
      };

      update();
      coarseOnlyMql.addEventListener('change', update);
      touchNoHoverMql.addEventListener('change', update);
      reducedMql.addEventListener('change', update);
      window.addEventListener('resize', update, { passive: true });
      return () => {
        coarseOnlyMql.removeEventListener('change', update);
        touchNoHoverMql.removeEventListener('change', update);
        reducedMql.removeEventListener('change', update);
        window.removeEventListener('resize', update);
      };
    } catch {
      setEnabled(false);
    }
  }, [motionReduced]);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-royal-cursor');
      return;
    }

    let targetX = -140;
    let targetY = -140;
    let curX = -140;
    let curY = -140;
    let velX = 0;
    let velY = 0;
    let tiltX = 0;
    let tiltY = 0;
    let tiltZ = 0;

    let interactiveHoverTarget = 0; // buttons & links
    let interactiveHoverCur = 0;
    let projectHoverTarget = 0; // project cards
    let projectHoverCur = 0;
    let textInputTarget = 0;
    let textInputCur = 0;
    let clickMorphCur = 0; // 1 on click flash -> smoothly decays to 0
    let inside = false;
    let tabHidden = document.hidden;
    let rafId: number | null = null;
    let lastTime = performance.now();
    let clock = 0;
    let lastTrailDistX = -140;
    let lastTrailDistY = -140;
    let lastProjectSparkTime = 0;
    let lastHoveredProjectCard: Element | null = null;

    // Pooled GPU particle array (fixed size, zero allocation during frames)
    const POOL_SIZE = 12;
    const particles: SparkleParticle[] = Array.from({ length: POOL_SIZE }, () => ({
      x: -200,
      y: -200,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 4,
      rot: 0,
      tone: 'pearl',
    }));
    let poolCursor = 0;

    const spawnParticle = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      maxLife: number,
      size: number,
      tone: SparkleParticle['tone']
    ) => {
      const slot = particles[poolCursor];
      poolCursor = (poolCursor + 1) % POOL_SIZE;
      slot.x = x;
      slot.y = y;
      slot.vx = vx;
      slot.vy = vy;
      slot.life = maxLife;
      slot.maxLife = maxLife;
      slot.size = size;
      slot.rot = Math.random() * 180;
      slot.tone = tone;
    };

    const setVisibility = (show: boolean) => {
      inside = show;
      if (rootRef.current) {
        rootRef.current.style.opacity = show ? '1' : '0';
      }
      if (!show) {
        for (let i = 0; i < POOL_SIZE; i += 1) {
          const el = particleRefs.current[i];
          if (el) el.style.opacity = '0';
        }
      }
      if (show) {
        document.documentElement.classList.add('has-royal-cursor');
      } else {
        document.documentElement.classList.remove('has-royal-cursor');
      }
    };

    const tick = (now: number) => {
      rafId = null;
      if (!inside || tabHidden) return;

      const dt = Math.min(34, Math.max(0.5, now - lastTime));
      const dtSec = dt / 1000;
      const dtNorm = dt / 16.67;
      lastTime = now;
      clock += dtSec;

      const dx = targetX - curX;
      const dy = targetY - curY;

      // Smooth pointer tracking
      curX += dx * 0.44;
      curY += dy * 0.44;

      velX = velX * 0.72 + dx * 0.28;
      velY = velY * 0.72 + dy * 0.28;
      const speed = Math.hypot(velX, velY);

      const tTiltY = Math.max(-18, Math.min(18, velX * 1.15));
      const tTiltX = Math.max(-14, Math.min(14, -velY * 0.9));
      const tTiltZ = Math.max(-15, Math.min(15, velX * 0.95));

      tiltX += (tTiltX - tiltX) * 0.22;
      tiltY += (tTiltY - tiltY) * 0.22;
      tiltZ += (tTiltZ - tiltZ) * 0.24;

      interactiveHoverCur += (interactiveHoverTarget - interactiveHoverCur) * 0.2;
      projectHoverCur += (projectHoverTarget - projectHoverCur) * 0.18;
      textInputCur += (textInputTarget - textInputCur) * 0.22;
      clickMorphCur = Math.max(0, clickMorphCur - dtSec * 3.8);

      // Anchor apex cleanly at exact mouse (curX, curY)
      if (rootRef.current) {
        rootRef.current.style.transform = `translate3d(${(curX - 5).toFixed(2)}px, ${(curY - 5).toFixed(2)}px, 0)`;
      }

      // Subtle living floating motion on the butterfly stage (away from pointer apex)
      const floatY = Math.sin(clock * 2.3) * 1.9;
      const floatX = Math.cos(clock * 1.6) * 1.1;
      if (floatRef.current) {
        const hoverOffset = interactiveHoverCur * 3.2;
        const inputFade = 1 - textInputCur * 0.48;
        floatRef.current.style.transform = `translate3d(${(12 + floatX + hoverOffset).toFixed(2)}px, ${(11 + floatY + hoverOffset).toFixed(2)}px, 0)`;
        floatRef.current.style.opacity = inputFade.toFixed(2);
      }

      // Dynamic 3D tilt, interactive enlargement, and brief gemstone morph on click
      if (stageRef.current) {
        const hoverScale = 1 + interactiveHoverCur * 0.15 + projectHoverCur * 0.06;
        const clickFoldScale = 1 - clickMorphCur * 0.18;
        const totalScale = hoverScale * clickFoldScale;
        const wingGhostOpacity = 1 - clickMorphCur * 0.88;
        stageRef.current.style.transform = `scale(${totalScale.toFixed(3)}) rotateX(${(-8 + tiltX).toFixed(2)}deg) rotateY(${(tiltY - 6).toFixed(2)}deg) rotateZ(${(-16 + tiltZ + interactiveHoverCur * 5).toFixed(2)}deg)`;
        stageRef.current.style.opacity = wingGhostOpacity.toFixed(2);
      }

      // Realistic wing flap: gentle organic beat at rest/glide, opens wide & poised on buttons
      const flapFreq = 4.4 + Math.min(3.5, speed * 0.22);
      const baseFlap = Math.sin(clock * flapFreq);
      const flapAmp = (24 + Math.min(12, speed * 0.6)) * (1 - interactiveHoverCur * 0.68);
      const openBias = interactiveHoverCur * 10;
      const wingAngle = Math.max(-8, Math.min(46, openBias + (baseFlap * 0.5 + 0.5) * flapAmp));

      if (leftWingRef.current) {
        leftWingRef.current.style.transform = `rotateY(${wingAngle.toFixed(2)}deg) translateZ(1px)`;
      }
      if (rightWingRef.current) {
        rightWingRef.current.style.transform = `rotateY(${(-wingAngle).toFixed(2)}deg) translateZ(1px)`;
      }

      // Slowly rotating central pink gemstone & dual orbital rings at slightly different speeds
      if (gemGroupRef.current) {
        const gemDeg = (clock * (22 + interactiveHoverCur * 28)) % 360;
        gemGroupRef.current.setAttribute('transform', `rotate(${gemDeg.toFixed(1)} 32 32)`);
      }
      if (gemCoreGlowRef.current) {
        const glowOp = 0.48 + interactiveHoverCur * 0.45 + clickMorphCur * 0.5;
        gemCoreGlowRef.current.setAttribute('opacity', Math.min(1, glowOp).toFixed(2));
      }
      if (ringARef.current) {
        const degA = (clock * (46 + projectHoverCur * 34)) % 360;
        const ringAlpha = 0.52 + interactiveHoverCur * 0.22 + projectHoverCur * 0.44 + clickMorphCur * 0.4;
        ringARef.current.setAttribute('transform', `rotate(${degA.toFixed(1)} 32 32)`);
        ringARef.current.setAttribute('opacity', Math.min(1, ringAlpha).toFixed(2));
      }
      if (ringBRef.current) {
        const degB = (-clock * (31 + projectHoverCur * 26)) % 360;
        const ringAlphaB = 0.46 + interactiveHoverCur * 0.22 + projectHoverCur * 0.48 + clickMorphCur * 0.4;
        ringBRef.current.setAttribute('transform', `rotate(${degB.toFixed(1)} 32 32)`);
        ringBRef.current.setAttribute('opacity', Math.min(1, ringAlphaB).toFixed(2));
      }

      // Rose halo behind gemstone when hovering interactive buttons/links or cards
      if (haloRef.current) {
        const haloOpacity = Math.min(0.95, interactiveHoverCur * 0.85 + projectHoverCur * 0.5 + clickMorphCur * 0.9);
        const haloScale = 0.78 + interactiveHoverCur * 0.42 + clickMorphCur * 0.5;
        haloRef.current.style.opacity = haloOpacity.toFixed(2);
        haloRef.current.style.transform = `translate(-50%, -50%) scale(${haloScale.toFixed(2)})`;
      }

      // Click brief gemstone silhouette flash layer
      if (silhouetteGemRef.current) {
        silhouetteGemRef.current.style.opacity = clickMorphCur.toFixed(2);
        const sScale = 0.88 + clickMorphCur * 0.36;
        silhouetteGemRef.current.style.transform = `translate(-50%, -50%) scale(${sScale.toFixed(2)}) rotate(${(clock * 90).toFixed(0)}deg)`;
      }

      // Precision crystal apex highlight
      if (apexRef.current) {
        const apexScale = 1 + interactiveHoverCur * 0.3 + clickMorphCur * 0.45;
        apexRef.current.style.transform = `translate(-50%, -50%) rotate(45deg) scale(${apexScale.toFixed(2)})`;
      }

      // Delicate shimmering trail during pointer motion
      const moved = Math.hypot(curX - lastTrailDistX, curY - lastTrailDistY);
      if (moved > 15) {
        lastTrailDistX = curX;
        lastTrailDistY = curY;
        const wingCenterX = curX + 24 + floatX;
        const wingCenterY = curY + 23 + floatY;
        const tones: SparkleParticle['tone'][] = ['pearl', 'rose', 'chrome'];
        spawnParticle(
          wingCenterX + (Math.random() - 0.5) * 10,
          wingCenterY + (Math.random() - 0.5) * 10,
          -velX * 0.08 + (Math.random() - 0.5) * 0.45,
          -velY * 0.08 + 0.18 + Math.random() * 0.35,
          0.42,
          2.6 + Math.random() * 1.8,
          tones[poolCursor % 3]
        );
      }

      // Gentle periodic crystal release while hovering project cards
      if (projectHoverTarget > 0.5 && now - lastProjectSparkTime > 260) {
        lastProjectSparkTime = now;
        const cx = curX + 24 + floatX;
        const cy = curY + 23 + floatY;
        spawnParticle(
          cx + (Math.random() - 0.5) * 14,
          cy + (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 0.8,
          -0.4 - Math.random() * 0.4,
          0.48,
          3.2,
          'pearl'
        );
      }

      // Update pooled particles cleanly (no accumulation)
      for (let i = 0; i < POOL_SIZE; i += 1) {
        const p = particles[i];
        const el = particleRefs.current[i];
        if (!el) continue;
        if (p.life > 0) {
          p.life = Math.max(0, p.life - dtSec);
          p.x += p.vx * dtNorm;
          p.y += p.vy * dtNorm;
          const progress = p.life / p.maxLife;
          const alpha = Math.sin(progress * Math.PI) * 0.9;
          const sc = 0.45 + progress * 0.65;
          el.style.transform = `translate3d(${(p.x - p.size / 2).toFixed(1)}px, ${(p.y - p.size / 2).toFixed(1)}px, 0) rotate(${p.rot.toFixed(0)}deg) scale(${sc.toFixed(2)})`;
          el.style.opacity = Math.max(0, alpha).toFixed(2);
          el.style.width = `${p.size.toFixed(1)}px`;
          el.style.height = `${p.size.toFixed(1)}px`;
          el.dataset.tone = p.tone;
        } else {
          el.style.opacity = '0';
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === null && inside && !tabHidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        setVisibility(false);
        return;
      }

      if (!inside) {
        curX = e.clientX;
        curY = e.clientY;
        lastTrailDistX = e.clientX;
        lastTrailDistY = e.clientY;
        setVisibility(true);
      }

      targetX = e.clientX;
      targetY = e.clientY;

      const el = e.target as Element | null;
      const isBtnOrLink = !!el?.closest(BUTTON_LINK_SELECTOR);
      const isTextField = !!el?.closest(TEXT_INPUT_SELECTOR);
      const projectCard = el?.closest(PROJECT_CARD_SELECTOR) ?? null;

      interactiveHoverTarget = isBtnOrLink ? 1 : 0;
      textInputTarget = isTextField ? 1 : 0;
      projectHoverTarget = projectCard ? 1 : 0;

      // Initial subtle crystal sparkle burst when entering a project card
      if (projectCard && projectCard !== lastHoveredProjectCard) {
        lastHoveredProjectCard = projectCard;
        lastProjectSparkTime = performance.now();
        const cx = curX + 24;
        const cy = curY + 23;
        for (let i = 0; i < 4; i += 1) {
          const ang = (Math.PI * 2 * i) / 4 + Math.random() * 0.5;
          spawnParticle(
            cx,
            cy,
            Math.cos(ang) * 1.15,
            Math.sin(ang) * 1.15,
            0.56,
            3.4,
            i % 2 === 0 ? 'pearl' : 'rose'
          );
        }
      } else if (!projectCard) {
        lastHoveredProjectCard = null;
      }

      startLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        setVisibility(false);
        return;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      clickMorphCur = 1;

      // Tiny crystal burst around the butterfly core on click without blocking event
      const cx = e.clientX + 24;
      const cy = e.clientY + 23;
      const tones: SparkleParticle['tone'][] = ['pearl', 'rose', 'chrome'];
      for (let i = 0; i < 6; i += 1) {
        const ang = (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.35;
        const spd = 1.2 + Math.random() * 0.9;
        spawnParticle(
          cx,
          cy,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          0.38,
          3.4 + (i % 2),
          tones[i % 3]
        );
      }
      startLoop();
    };

    const onLeaveWindow = () => {
      setVisibility(false);
      interactiveHoverTarget = 0;
      projectHoverTarget = 0;
      textInputTarget = 0;
      lastHoveredProjectCard = null;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onVisibility = () => {
      tabHidden = document.hidden;
      if (tabHidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!tabHidden && inside) {
        startLoop();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onLeaveWindow);
    window.addEventListener('blur', onLeaveWindow);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('has-royal-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onLeaveWindow);
      window.removeEventListener('blur', onLeaveWindow);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Pooled Crystal Micro-Particle Trail & Burst Layer */}
      <div
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
        className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden select-none"
      >
        {Array.from({ length: 12 }).map((_, idx) => (
          <span
            key={idx}
            ref={(el) => {
              particleRefs.current[idx] = el;
            }}
            data-tone="pearl"
            style={{ opacity: 0, pointerEvents: 'none' }}
            className="crystal-spark-dot fixed top-0 left-0 will-change-transform"
          />
        ))}
      </div>

      {/* Royal Crystal Butterfly Cursor Root — anchored at exact mouse hotspot (5px, 5px) */}
      <div
        ref={rootRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          pointerEvents: 'none',
          perspective: '480px',
        }}
        className="fixed top-0 left-0 z-[9999] select-none will-change-transform"
      >
        {/* Faceted Precision Crystal Pointer Apex directly at exact (curX, curY) */}
        <div
          ref={apexRef}
          style={{
            left: '5px',
            top: '5px',
            pointerEvents: 'none',
            transform: 'translate(-50%, -50%) rotate(45deg)',
          }}
          className={`absolute h-2 w-2 border ${
            isLight
              ? 'border-[#700D3B] bg-gradient-to-br from-[#FF85B8] via-[#D63384] to-[#A51F59] shadow-[0_0_6px_rgba(165,31,89,0.58)]'
              : 'border-[#fff7fa] bg-gradient-to-br from-[#ffffff] via-[#e9c2cf] to-[#a96f82] shadow-[0_0_8px_rgba(216,170,184,0.85)]'
          }`}
        />

        {/* Floating Jewelry Stage smoothly offset below-right so wings never cover hovered text */}
        <div
          ref={floatRef}
          style={{
            width: '44px',
            height: '44px',
            pointerEvents: 'none',
            transformStyle: 'preserve-3d',
            transform: 'translate3d(12px, 11px, 0)',
          }}
          className="relative will-change-transform"
        >
          {/* Subtle Rose Halo blooming on button/link hover */}
          <div
            ref={haloRef}
            style={{
              left: '50%',
              top: '50%',
              opacity: 0,
              pointerEvents: 'none',
              background: isLight
                ? 'radial-gradient(circle, rgba(214,132,162,0.42) 0%, rgba(169,111,130,0.24) 40%, rgba(114,56,76,0.08) 68%, transparent 80%)'
                : 'radial-gradient(circle, rgba(255,228,238,0.45) 0%, rgba(216,170,184,0.28) 38%, rgba(169,111,130,0.08) 65%, transparent 78%)',
            }}
            className="absolute h-14 w-14 rounded-full blur-[2px]"
          />

          {/* Brief Click Gemstone Silhouette Morph Overlay */}
          <div
            ref={silhouetteGemRef}
            style={{
              left: '50%',
              top: '50%',
              opacity: 0,
              pointerEvents: 'none',
            }}
            className="absolute h-8 w-8"
          >
            <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" fill="none">
              <polygon
                points="20,2 30,13 38,20 30,27 20,38 10,27 2,20 10,13"
                fill={isLight ? 'rgba(214, 51, 132, 0.84)' : 'rgba(255, 224, 236, 0.72)'}
                stroke={isLight ? '#700D3B' : '#fff6f9'}
                strokeWidth="1.25"
              />
              <polygon
                points="20,7 26,20 20,33 14,20"
                fill={isLight ? 'rgba(165, 31, 89, 0.94)' : 'rgba(216, 170, 184, 0.9)'}
              />
            </svg>
          </div>

          {/* 3D Tilting & Wing-Articulated Crystal Butterfly */}
          <div
            ref={stageRef}
            style={{
              width: '44px',
              height: '44px',
              transformStyle: 'preserve-3d',
              transformOrigin: '0px 0px',
              pointerEvents: 'none',
            }}
            className={`relative will-change-transform ${
              isLight
                ? 'drop-shadow-[0_6px_14px_rgba(104,46,66,0.42)]'
                : 'drop-shadow-[0_6px_14px_rgba(169,111,130,0.34)]'
            }`}
          >
            {/* Shared Crystal & Rose-Chrome SVG Definitions */}
            <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
              <defs>
                {/* Transparent Iridescent Crystal Wing Fill */}
                <linearGradient id="rcb-crystal-wing" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isLight ? '#FF85B8' : '#ffffff'} stopOpacity={isLight ? '0.88' : '0.62'} />
                  <stop offset="32%" stopColor={isLight ? '#D63384' : '#f5d5e1'} stopOpacity={isLight ? '0.82' : '0.34'} />
                  <stop offset="68%" stopColor={isLight ? '#A51F59' : '#d8aab8'} stopOpacity={isLight ? '0.84' : '0.22'} />
                  <stop offset="100%" stopColor={isLight ? '#D63384' : '#f7e9ef'} stopOpacity={isLight ? '0.86' : '0.46'} />
                </linearGradient>

                {/* Secondary Inner Refraction Prism */}
                <linearGradient id="rcb-prism-facet" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={isLight ? '#FFA6CD' : '#fff7fa'} stopOpacity={isLight ? '0.86' : '0.58'} />
                  <stop offset="48%" stopColor={isLight ? '#EC4899' : '#e4b4c4'} stopOpacity={isLight ? '0.72' : '0.24'} />
                  <stop offset="100%" stopColor={isLight ? '#A51F59' : '#925b6d'} stopOpacity={isLight ? '0.78' : '0.18'} />
                </linearGradient>

                {/* Rose-Gold & Rose-Chrome Metallic Edge Gradient */}
                <linearGradient id="rcb-rose-chrome" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isLight ? '#FF85B8' : '#fff8fa'} />
                  <stop offset="28%" stopColor={isLight ? '#D63384' : '#eac1cf'} />
                  <stop offset="64%" stopColor={isLight ? '#A51F59' : '#a96f82'} />
                  <stop offset="100%" stopColor={isLight ? '#700D3B' : '#6b3d4d'} />
                </linearGradient>

                {/* Central Luminous Pink Gemstone Radial Shader */}
                <radialGradient id="rcb-gem-pink" cx="38%" cy="34%" r="68%">
                  <stop offset="0%" stopColor={isLight ? '#FFC2DC' : '#ffffff'} />
                  <stop offset="28%" stopColor={isLight ? '#FF85B8' : '#ffcee0'} />
                  <stop offset="65%" stopColor={isLight ? '#D63384' : '#d47b99'} />
                  <stop offset="100%" stopColor={isLight ? '#A51F59' : '#7a3b52'} />
                </radialGradient>
              </defs>
            </svg>

            {/* Left Crystal Forewing & Hindwing Plane (hinged along thorax x=32) */}
            <div
              ref={leftWingRef}
              style={{
                transformOrigin: '50% 50%',
                transformStyle: 'preserve-3d',
                pointerEvents: 'none',
              }}
              className="absolute inset-0 will-change-transform"
            >
              <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible" fill="none">
                {/* Left Forewing Crystal Cut */}
                <path
                  d="M31 28 C25 14, 12 7, 6 12 C3 16, 7 28, 17 33 C23 36, 28 34, 31 32 Z"
                  fill="url(#rcb-crystal-wing)"
                  stroke="url(#rcb-rose-chrome)"
                  strokeWidth={isLight ? '1.25' : '1.05'}
                  strokeLinejoin="round"
                />
                {/* Inner Iridescent Facet + Filigree Veins */}
                <polygon
                  points="29,28 17,14 9,15 17,29"
                  fill="url(#rcb-prism-facet)"
                  stroke={isLight ? 'rgba(112,13,59,0.68)' : 'rgba(255,244,248,0.55)'}
                  strokeWidth="0.65"
                />
                <path
                  d="M29 29 L13 18 M28 31 L14 25"
                  stroke="url(#rcb-rose-chrome)"
                  strokeWidth="0.65"
                  strokeOpacity={isLight ? '0.88' : '0.65'}
                />
                {/* Embedded Forewing Micro-Gem Crystal */}
                <polygon
                  points="13,15 15.2,17.2 13,19.4 10.8,17.2"
                  fill={isLight ? '#FF85B8' : '#fff8fb'}
                  fillOpacity="0.94"
                  stroke={isLight ? '#700D3B' : 'none'}
                  strokeWidth={isLight ? '0.55' : '0'}
                />

                {/* Left Hindwing Teardrop Crystal Cut */}
                <path
                  d="M31 33 C24 35, 13 38, 12 46 C12 52, 20 55, 25 50 C29 46, 30.5 39, 31 35 Z"
                  fill="url(#rcb-crystal-wing)"
                  stroke="url(#rcb-rose-chrome)"
                  strokeWidth={isLight ? '1.25' : '1'}
                  strokeLinejoin="round"
                />
                <polygon
                  points="29,36 18,41 17,48 25,46"
                  fill="url(#rcb-prism-facet)"
                  stroke={isLight ? 'rgba(112,13,59,0.62)' : 'rgba(255,244,248,0.45)'}
                  strokeWidth="0.55"
                />
                <polygon
                  points="18,45 19.6,46.6 18,48.2 16.4,46.6"
                  fill={isLight ? '#FF85B8' : '#fff5f9'}
                  fillOpacity="0.92"
                  stroke={isLight ? '#700D3B' : 'none'}
                  strokeWidth={isLight ? '0.5' : '0'}
                />
              </svg>
            </div>

            {/* Right Crystal Forewing & Hindwing Plane (mirrored hinge along thorax x=32) */}
            <div
              ref={rightWingRef}
              style={{
                transformOrigin: '50% 50%',
                transformStyle: 'preserve-3d',
                pointerEvents: 'none',
              }}
              className="absolute inset-0 will-change-transform"
            >
              <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible" fill="none">
                {/* Right Forewing Crystal Cut */}
                <path
                  d="M33 28 C39 14, 52 7, 58 12 C61 16, 57 28, 47 33 C41 36, 36 34, 33 32 Z"
                  fill="url(#rcb-crystal-wing)"
                  stroke="url(#rcb-rose-chrome)"
                  strokeWidth={isLight ? '1.25' : '1.05'}
                  strokeLinejoin="round"
                />
                <polygon
                  points="35,28 47,14 55,15 47,29"
                  fill="url(#rcb-prism-facet)"
                  stroke={isLight ? 'rgba(112,13,59,0.68)' : 'rgba(255,244,248,0.55)'}
                  strokeWidth="0.65"
                />
                <path
                  d="M35 29 L51 18 M36 31 L50 25"
                  stroke="url(#rcb-rose-chrome)"
                  strokeWidth="0.65"
                  strokeOpacity={isLight ? '0.88' : '0.65'}
                />
                <polygon
                  points="51,15 53.2,17.2 51,19.4 48.8,17.2"
                  fill={isLight ? '#FF85B8' : '#fff8fb'}
                  fillOpacity="0.94"
                  stroke={isLight ? '#700D3B' : 'none'}
                  strokeWidth={isLight ? '0.55' : '0'}
                />

                {/* Right Hindwing Teardrop Crystal Cut */}
                <path
                  d="M33 33 C40 35, 51 38, 52 46 C52 52, 44 55, 39 50 C35 46, 33.5 39, 33 35 Z"
                  fill="url(#rcb-crystal-wing)"
                  stroke="url(#rcb-rose-chrome)"
                  strokeWidth={isLight ? '1.25' : '1'}
                  strokeLinejoin="round"
                />
                <polygon
                  points="35,36 46,41 47,48 39,46"
                  fill="url(#rcb-prism-facet)"
                  stroke={isLight ? 'rgba(112,13,59,0.62)' : 'rgba(255,244,248,0.45)'}
                  strokeWidth="0.55"
                />
                <polygon
                  points="46,45 47.6,46.6 46,48.2 44.4,46.6"
                  fill={isLight ? '#FF85B8' : '#fff5f9'}
                  fillOpacity="0.92"
                  stroke={isLight ? '#700D3B' : 'none'}
                  strokeWidth={isLight ? '0.5' : '0'}
                />
              </svg>
            </div>

            {/* Central Rose-Chrome Thorax, Delicate Antennae, Rotating Pink Gemstone & Dual Orbital Rings */}
            <div
              style={{
                transform: 'translateZ(4px)',
                pointerEvents: 'none',
              }}
              className="absolute inset-0"
            >
              <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible" fill="none">
                {/* Luminous Aura under Central Gemstone */}
                <circle
                  ref={gemCoreGlowRef}
                  cx="32"
                  cy="32"
                  r="9.5"
                  fill={isLight ? 'rgba(196, 118, 146, 0.34)' : 'rgba(244, 174, 200, 0.35)'}
                  opacity="0.5"
                />

                {/* Orbital Ring A — Ultra-thin Rose-Chrome Ellipse */}
                <g ref={ringARef} opacity="0.56">
                  <ellipse
                    cx="32"
                    cy="32"
                    rx="14.5"
                    ry="5.2"
                    transform="rotate(28 32 32)"
                    stroke="url(#rcb-rose-chrome)"
                    strokeWidth={isLight ? '0.88' : '0.72'}
                  />
                  <circle cx="45" cy="39" r="1.1" fill={isLight ? '#7a3b52' : '#fff9fb'} />
                </g>

                {/* Orbital Ring B — Ultra-thin Silver-Rose Counter Ellipse */}
                <g ref={ringBRef} opacity="0.5">
                  <ellipse
                    cx="32"
                    cy="32"
                    rx="14.5"
                    ry="5.2"
                    transform="rotate(-34 32 32)"
                    stroke={isLight ? '#844158' : '#f7dfe8'}
                    strokeOpacity={isLight ? '0.86' : '0.88'}
                    strokeWidth={isLight ? '0.82' : '0.65'}
                  />
                  <circle cx="20" cy="40" r="1" fill={isLight ? '#c26b89' : '#ffd9e8'} />
                </g>

                {/* Delicate Filigree Antennae with Pearl Crystal Tips */}
                <path
                  d="M30.8 24 C29 18, 25 14, 22.5 13.5 M33.2 24 C35 18, 39 14, 41.5 13.5"
                  stroke="url(#rcb-rose-chrome)"
                  strokeWidth={isLight ? '0.92' : '0.8'}
                  strokeLinecap="round"
                />
                <circle
                  cx="22.3"
                  cy="13.5"
                  r="1.25"
                  fill={isLight ? '#f4d2df' : '#fff6fa'}
                  stroke={isLight ? '#7a3b52' : '#c88ca0'}
                  strokeWidth="0.55"
                />
                <circle
                  cx="41.7"
                  cy="13.5"
                  r="1.25"
                  fill={isLight ? '#f4d2df' : '#fff6fa'}
                  stroke={isLight ? '#7a3b52' : '#c88ca0'}
                  strokeWidth="0.55"
                />

                {/* Sculpted Metallic Thorax & Abdomen */}
                <path
                  d="M32 21.5 C33.5 22, 34 25, 33.4 28 L33 44 C32.8 46.5, 31.2 46.5, 31 44 L30.6 28 C30 25, 30.5 22, 32 21.5 Z"
                  fill="url(#rcb-rose-chrome)"
                  stroke="#5d3240"
                  strokeWidth="0.55"
                />

                {/* Central Luminous Cut Pink Gemstone (rotates smoothly in tick) */}
                <g ref={gemGroupRef}>
                  <polygon
                    points="32,26 36.8,32 32,38 27.2,32"
                    fill="url(#rcb-gem-pink)"
                    stroke={isLight ? '#6e3045' : '#fff6f9'}
                    strokeWidth="0.85"
                    strokeLinejoin="round"
                  />
                  {/* Inner Crystal Crown Table & Light Speculars */}
                  <polygon
                    points="32,28.4 34.4,32 32,35.6 29.6,32"
                    fill="#ffe8f1"
                    fillOpacity="0.72"
                  />
                  <line x1="27.5" y1="32" x2="36.5" y2="32" stroke="#ffffff" strokeWidth="0.45" strokeOpacity="0.75" />
                  <circle cx="30.9" cy="30.3" r="0.85" fill="#ffffff" />
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
