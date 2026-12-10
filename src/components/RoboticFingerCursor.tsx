import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], input, textarea, select, label, summary, [data-interactive-card="true"]';

/**
 * Lightweight multi-layer 3D Robotic Pointing Finger Cursor.
 * - Uses hardware-accelerated CSS preserve-3d depth planes + sculpted metallic SVG shaders
 *   in metallic rose gold, dark graphite, and brushed silver.
 * - Strictly `pointer-events: none` so underlying clicks, hovers, and text selection never block.
 * - Hotspot aligns exactly at the chamfered metallic fingertip tip (9px, 2px from top-left).
 * - Preserves native cursor on touch devices and reduced-motion preferences.
 */
export function RoboticFingerCursor() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const shadowLayerRef = useRef<HTMLDivElement>(null);
  const chassisLayerRef = useRef<HTMLDivElement>(null);
  const fingerLayerRef = useRef<HTMLDivElement>(null);
  const tipGlowRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const tetherLineRef = useRef<SVGLineElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const coarseOnlyMql = window.matchMedia('(pointer: coarse) and (hover: none)');
    const touchNoHoverMql = window.matchMedia('(any-pointer: coarse) and (hover: none) and (pointer: coarse)');
    const update = () => {
      const isTouchOnly = coarseOnlyMql.matches || touchNoHoverMql.matches;
      setEnabled(!isTouchOnly && !reduced && window.innerWidth >= 768);
    };
    update();
    coarseOnlyMql.addEventListener('change', update);
    touchNoHoverMql.addEventListener('change', update);
    window.addEventListener('resize', update, { passive: true });
    return () => {
      coarseOnlyMql.removeEventListener('change', update);
      touchNoHoverMql.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, [reduced]);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-robotic-cursor');
      return;
    }

    let targetX = -120;
    let targetY = -120;
    let curX = -120;
    let curY = -120;
    let velX = 0;
    let velY = 0;
    let tiltX = 0;
    let tiltY = 0;
    let tiltZ = 0;
    let hoverTarget = 0;
    let hoverCur = 0;
    let pressTarget = 0;
    let pressCur = 0;
    let inside = false;
    let rafId: number | null = null;
    let pressTimer: number | null = null;

    const HOTSPOT_OFFSET_X = 9;
    const HOTSPOT_OFFSET_Y = 2;

    let hoverElCenter: { x: number; y: number } | null = null;
    const TRAIL_LEN = 5;
    const trailPts = Array.from({ length: TRAIL_LEN }, () => ({ x: -120, y: -120, a: 0 }));
    let lastTrailSampleX = -120;
    let lastTrailSampleY = -120;
    let trailHead = 0;

    const setCursorVisibility = (show: boolean) => {
      inside = show;
      if (rootRef.current) {
        rootRef.current.style.opacity = show ? '1' : '0';
      }
      if (!show) {
        if (tetherLineRef.current) tetherLineRef.current.style.opacity = '0';
        for (let i = 0; i < TRAIL_LEN; i += 1) {
          const el = trailRefs.current[i];
          if (el) el.style.opacity = '0';
        }
      }
      if (show) {
        document.documentElement.classList.add('has-robotic-cursor');
      } else {
        document.documentElement.classList.remove('has-robotic-cursor');
      }
    };

    const tick = () => {
      rafId = null;
      const dx = targetX - curX;
      const dy = targetY - curY;

      // Fast, responsive easing with natural deceleration
      curX += dx * 0.48;
      curY += dy * 0.48;

      velX = velX * 0.68 + dx * 0.32;
      velY = velY * 0.68 + dy * 0.32;

      const targetTiltY = Math.max(-16, Math.min(16, velX * 1.15));
      const targetTiltX = Math.max(-12, Math.min(12, -velY * 0.85));
      const targetTiltZ = Math.max(-13, Math.min(13, velX * 0.85));

      tiltX += (targetTiltX - tiltX) * 0.25;
      tiltY += (targetTiltY - tiltY) * 0.25;
      tiltZ += (targetTiltZ - tiltZ) * 0.28;

      hoverCur += (hoverTarget - hoverCur) * 0.24;
      pressCur += (pressTarget - pressCur) * 0.36;

      if (rootRef.current) {
        rootRef.current.style.transform = `translate3d(${(curX - HOTSPOT_OFFSET_X).toFixed(2)}px, ${(curY - HOTSPOT_OFFSET_Y).toFixed(2)}px, 0)`;
      }

      // Micro-particle trail sampling along fingertip path
      const movedDist = Math.hypot(curX - lastTrailSampleX, curY - lastTrailSampleY);
      if (inside && movedDist > 12) {
        lastTrailSampleX = curX;
        lastTrailSampleY = curY;
        trailPts[trailHead] = { x: curX, y: curY, a: 0.72 };
        trailHead = (trailHead + 1) % TRAIL_LEN;
      }

      let anyTrailActive = false;
      for (let i = 0; i < TRAIL_LEN; i += 1) {
        const pt = trailPts[i];
        const el = trailRefs.current[i];
        if (!el) continue;
        if (pt.a > 0.02) {
          pt.a *= 0.84;
          anyTrailActive = true;
          const sc = 0.4 + pt.a * 0.75;
          el.style.transform = `translate3d(${(pt.x - 3).toFixed(1)}px, ${(pt.y - 3).toFixed(1)}px, 0) scale(${sc.toFixed(2)})`;
          el.style.opacity = pt.a.toFixed(2);
        } else {
          pt.a = 0;
          el.style.opacity = '0';
        }
      }

      // Faint temporary hairline tether to hovered interactive card
      if (tetherLineRef.current) {
        if (inside && hoverCur > 0.12 && hoverElCenter) {
          tetherLineRef.current.setAttribute('x1', curX.toFixed(1));
          tetherLineRef.current.setAttribute('y1', curY.toFixed(1));
          tetherLineRef.current.setAttribute('x2', hoverElCenter.x.toFixed(1));
          tetherLineRef.current.setAttribute('y2', hoverElCenter.y.toFixed(1));
          tetherLineRef.current.style.opacity = (hoverCur * 0.34).toFixed(2);
        } else {
          tetherLineRef.current.style.opacity = '0';
        }
      }

      if (stageRef.current) {
        const pitchX = -6 + tiltX + hoverCur * 9 + pressCur * 16;
        const yawY = -12 + tiltY - hoverCur * 4;
        const rollZ = tiltZ - hoverCur * 3;
        const scale = 1 + hoverCur * 0.04 - pressCur * 0.09;
        const pressLiftY = pressCur * 2.5 - hoverCur * 0.8;
        stageRef.current.style.transform = `translate3d(0, ${pressLiftY.toFixed(2)}px, 0) scale(${scale.toFixed(3)}) rotateX(${pitchX.toFixed(2)}deg) rotateY(${yawY.toFixed(2)}deg) rotateZ(${rollZ.toFixed(2)}deg)`;
      }

      if (fingerLayerRef.current) {
        const indexZ = 6 + hoverCur * 2 - pressCur * 3.5;
        const indexPitch = hoverCur * 5 + pressCur * 10;
        fingerLayerRef.current.style.transform = `translateZ(${indexZ.toFixed(2)}px) rotateX(${indexPitch.toFixed(2)}deg)`;
      }

      if (chassisLayerRef.current) {
        const chassisZ = -pressCur * 1.2;
        chassisLayerRef.current.style.transform = `translateZ(${chassisZ.toFixed(2)}px)`;
      }

      if (shadowLayerRef.current) {
        const shadowScale = 1 - pressCur * 0.14;
        const shadowOpacity = 0.42 + hoverCur * 0.12 + pressCur * 0.2;
        shadowLayerRef.current.style.transform = `translate3d(${(3 - pressCur * 1.8).toFixed(2)}px, ${(5 - pressCur * 2.5).toFixed(2)}px, -7px) scale(${shadowScale.toFixed(3)})`;
        shadowLayerRef.current.style.opacity = shadowOpacity.toFixed(2);
      }

      if (tipGlowRef.current) {
        tipGlowRef.current.style.opacity = Math.min(1, hoverCur * 0.72 + pressCur * 0.95).toFixed(2);
        tipGlowRef.current.style.transform = `translate(-50%, -50%) scale(${(0.8 + hoverCur * 0.42 + pressCur * 0.45).toFixed(2)})`;
      }

      const settled =
        !anyTrailActive &&
        Math.abs(dx) < 0.08 &&
        Math.abs(dy) < 0.08 &&
        Math.abs(tiltX) < 0.08 &&
        Math.abs(tiltY) < 0.08 &&
        Math.abs(tiltZ) < 0.08 &&
        Math.abs(hoverTarget - hoverCur) < 0.01 &&
        Math.abs(pressTarget - pressCur) < 0.01;

      if (!settled && inside) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        setCursorVisibility(false);
        return;
      }

      if (!inside) {
        curX = e.clientX;
        curY = e.clientY;
        lastTrailSampleX = e.clientX;
        lastTrailSampleY = e.clientY;
        setCursorVisibility(true);
      }
      targetX = e.clientX;
      targetY = e.clientY;

      const targetEl = e.target as Element | null;
      const interactiveEl = targetEl?.closest(INTERACTIVE_SELECTOR) ?? null;
      hoverTarget = interactiveEl ? 1 : 0;
      if (interactiveEl && interactiveEl.hasAttribute('data-interactive-card')) {
        const rect = interactiveEl.getBoundingClientRect();
        hoverElCenter = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };
      } else {
        hoverElCenter = null;
      }
      ensureLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        setCursorVisibility(false);
        return;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      pressTarget = 1;
      if (pressTimer !== null) {
        window.clearTimeout(pressTimer);
      }
      pressTimer = window.setTimeout(() => {
        pressTarget = 0;
        ensureLoop();
      }, 150);
      ensureLoop();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pressTarget = 0;
      ensureLoop();
    };

    const onMouseLeaveWindow = () => {
      setCursorVisibility(false);
      pressTarget = 0;
      hoverTarget = 0;
      hoverElCenter = null;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeaveWindow);
    window.addEventListener('blur', onMouseLeaveWindow);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (pressTimer !== null) window.clearTimeout(pressTimer);
      document.documentElement.classList.remove('has-robotic-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeaveWindow);
      window.removeEventListener('blur', onMouseLeaveWindow);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Subtle particle trail & optional temporary interactive-card hairline tether */}
      <div
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
        className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden select-none"
      >
        <svg className="h-full w-full" fill="none">
          <line
            ref={tetherLineRef}
            x1="0"
            y1="0"
            x2="0"
            y2="0"
            stroke="#d8aab8"
            strokeWidth="0.85"
            strokeDasharray="3 4"
            style={{ opacity: 0 }}
          />
        </svg>
        {[0, 1, 2, 3, 4].map((idx) => (
          <span
            key={idx}
            ref={(el) => {
              trailRefs.current[idx] = el;
            }}
            style={{ opacity: 0, pointerEvents: 'none' }}
            className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[#d8aab8] shadow-[0_0_8px_rgba(216,170,184,0.65)] will-change-transform"
          />
        ))}
      </div>

      <div
        ref={rootRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          pointerEvents: 'none',
          perspective: '420px',
        }}
        className="fixed top-0 left-0 z-[9999] select-none will-change-transform"
      >
        {/* Subtle precision contact reticle centered at real hotspot (9px, 2px) */}
        <div
          ref={tipGlowRef}
          style={{
            left: '9px',
            top: '2px',
            opacity: 0,
            pointerEvents: 'none',
          }}
          className="absolute h-6 w-6 rounded-full border border-[#d8aab8]/85 bg-[radial-gradient(circle,rgba(216,170,184,0.48)_0%,rgba(169,111,130,0.16)_55%,transparent_75%)] shadow-[0_0_16px_rgba(216,170,184,0.65)]"
        />

      {/* Three-quarter 3D perspective robotic hand pivot around fingertip tip */}
      <div
        ref={stageRef}
        style={{
          width: '40px',
          height: '50px',
          transformStyle: 'preserve-3d',
          transformOrigin: '9px 2px',
          pointerEvents: 'none',
        }}
        className="relative will-change-transform"
      >
        {/* Depth Layer 0: Soft 3D drop-shadow silhouette */}
        <div
          ref={shadowLayerRef}
          style={{
            transform: 'translate3d(3px, 5px, -7px)',
            opacity: 0.42,
            pointerEvents: 'none',
          }}
          className="absolute inset-0 blur-[2px]"
        >
          <svg viewBox="0 0 84 104" className="h-full w-full" fill="none">
            <path
              d="M18 4 C14 4 12 8 12 14 L14 48 L12 63 C12 76 21 89 35 94 L53 95 C65 92 72 80 73 66 L74 49 C74 41 68 36 61 36 L55 37 L54 33 C51 30 45 30 41 33 L39 34 L38 29 C35 27 31 27 28 29 L26 14 C25 8 22 4 18 4 Z"
              fill="rgba(5, 4, 8, 0.78)"
            />
          </svg>
        </div>

        {/* Depth Layer 1 & 2: Sculpted Dark Graphite Chassis, Metallic Folded Fingers & Thumb */}
        <div
          ref={chassisLayerRef}
          style={{
            transform: 'translateZ(0px)',
            transformStyle: 'preserve-3d',
            pointerEvents: 'none',
          }}
          className="absolute inset-0 will-change-transform"
        >
          <svg viewBox="0 0 84 104" className="h-full w-full overflow-visible" fill="none">
            <defs>
              {/* Dark Graphite Armor Gradient */}
              <linearGradient id="rf-graphite" x1="12" y1="8" x2="72" y2="96" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#352d39" />
                <stop offset="35%" stopColor="#1e1822" />
                <stop offset="75%" stopColor="#120e16" />
                <stop offset="100%" stopColor="#08060a" />
              </linearGradient>

              {/* Brushed Graphite Chamfer Highlight */}
              <linearGradient id="rf-graphite-hi" x1="20" y1="20" x2="66" y2="84" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#56495c" />
                <stop offset="50%" stopColor="#2a222e" />
                <stop offset="100%" stopColor="#140f17" />
              </linearGradient>

              {/* Metallic Rose Gold Gradient */}
              <linearGradient id="rf-rosegold" x1="10" y1="2" x2="68" y2="92" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#f8e3ea" />
                <stop offset="28%" stopColor="#d8aab8" />
                <stop offset="62%" stopColor="#a96f82" />
                <stop offset="100%" stopColor="#613644" />
              </linearGradient>

              {/* Cylindrical Rose Gold Joint Radial Specular */}
              <radialGradient id="rf-joint-rg" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fff2f6" />
                <stop offset="35%" stopColor="#d8aab8" />
                <stop offset="72%" stopColor="#925b6d" />
                <stop offset="100%" stopColor="#43222d" />
              </radialGradient>

              {/* Brushed Silver Metallic Gradient */}
              <linearGradient id="rf-silver" x1="14" y1="4" x2="60" y2="96" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#dcd6da" />
                <stop offset="70%" stopColor="#9d939a" />
                <stop offset="100%" stopColor="#534b51" />
              </linearGradient>
            </defs>

            {/* Wrist Collar Base */}
            <path
              d="M27 84 L59 83 L56 97 C55 100 52 101 44 101 L40 101 C32 101 29 99 28 96 Z"
              fill="url(#rf-graphite)"
              stroke="url(#rf-rosegold)"
              strokeWidth="1.35"
            />
            <rect
              x="31"
              y="88"
              width="24"
              height="4.5"
              rx="2.2"
              fill="url(#rf-rosegold)"
              opacity="0.92"
            />
            {/* Silver Wrist Micro-Vents */}
            <line x1="35" y1="95.5" x2="40" y2="95.5" stroke="url(#rf-silver)" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="43" y1="95.5" x2="48" y2="95.5" stroke="url(#rf-silver)" strokeWidth="1.2" strokeLinecap="round" />

            {/* Sculpted Three-Quarter Robotic Palm Chassis */}
            <path
              d="M15 47 C13 55 14 68 20 77 C25 84 34 88 45 88 C57 88 67 80 71 67 C74 56 72 45 64 41 L51 39 L28 40 Z"
              fill="url(#rf-graphite)"
              stroke="url(#rf-rosegold)"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />

            {/* Raised Chamfered Dorsal Palm Armor Plate */}
            <path
              d="M22 50 C20 57 22 67 27 74 C32 80 41 82 50 80 C59 78 63 70 64 60 C64 53 60 48 53 47 L29 48 Z"
              fill="url(#rf-graphite-hi)"
              stroke="rgba(216,170,184,0.42)"
              strokeWidth="0.9"
            />

            {/* Diagonal Silver Micro-Actuator Hydraulic Channels on Palm */}
            <path
              d="M31 53 L36 74 M42 52 L45 75 M52 53 L54 73"
              stroke="url(#rf-silver)"
              strokeWidth="1.1"
              strokeOpacity="0.55"
              strokeLinecap="round"
            />
            {/* Center Rose-Gold Telemetry Core Node on Palm */}
            <polygon
              points="43,58 49,63 43,69 37,63"
              fill="#120e15"
              stroke="url(#rf-rosegold)"
              strokeWidth="1.2"
            />
            <circle cx="43" cy="63.5" r="2.2" fill="url(#rf-rosegold)" />

            {/* Folded Thumb (3/4 perspective left-front tuck) */}
            <g>
              <path
                d="M16 53 C9 55 6 61 9 67 C12 72 19 74 26 71 L28 63 C25 58 21 54 16 53 Z"
                fill="url(#rf-graphite)"
                stroke="url(#rf-silver)"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
              <circle cx="17" cy="61" r="4" fill="url(#rf-joint-rg)" stroke="#130f16" strokeWidth="0.8" />
              <circle cx="17" cy="61" r="1.4" fill="url(#rf-silver)" />
            </g>

            {/* Folded Middle Finger Cylinder */}
            <g>
              <rect
                x="28.5"
                y="34"
                width="13.5"
                height="20"
                rx="6.2"
                fill="url(#rf-graphite-hi)"
                stroke="url(#rf-rosegold)"
                strokeWidth="1.25"
              />
              <ellipse cx="35.2" cy="40.5" rx="4.4" ry="2.2" fill="url(#rf-silver)" opacity="0.65" />
              <circle cx="35.2" cy="48.5" r="4.1" fill="url(#rf-joint-rg)" stroke="#140f17" strokeWidth="0.8" />
              <circle cx="35.2" cy="48.5" r="1.5" fill="url(#rf-silver)" />
            </g>

            {/* Folded Ring Finger Cylinder */}
            <g>
              <rect
                x="43"
                y="36.5"
                width="12.5"
                height="19"
                rx="5.8"
                fill="url(#rf-graphite-hi)"
                stroke="url(#rf-rosegold)"
                strokeWidth="1.2"
              />
              <ellipse cx="49.2" cy="42.5" rx="4" ry="2" fill="url(#rf-silver)" opacity="0.58" />
              <circle cx="49.2" cy="50.5" r="3.8" fill="url(#rf-joint-rg)" stroke="#140f17" strokeWidth="0.8" />
              <circle cx="49.2" cy="50.5" r="1.4" fill="url(#rf-silver)" />
            </g>

            {/* Folded Pinky Finger Cylinder */}
            <g>
              <rect
                x="56.5"
                y="40.5"
                width="11"
                height="17.5"
                rx="5.2"
                fill="url(#rf-graphite)"
                stroke="url(#rf-rosegold)"
                strokeWidth="1.15"
              />
              <ellipse cx="62" cy="46" rx="3.4" ry="1.8" fill="url(#rf-silver)" opacity="0.52" />
              <circle cx="62" cy="53" r="3.4" fill="url(#rf-joint-rg)" stroke="#140f17" strokeWidth="0.75" />
              <circle cx="62" cy="53" r="1.25" fill="url(#rf-silver)" />
            </g>
          </svg>
        </div>

        {/* Depth Layer 3: Foreground Extended Articulated Robotic Index Finger (translateZ +6px) */}
        <div
          ref={fingerLayerRef}
          style={{
            transform: 'translateZ(6px)',
            transformOrigin: '18px 46px',
            pointerEvents: 'none',
          }}
          className="absolute inset-0 will-change-transform"
        >
          <svg viewBox="0 0 84 104" className="h-full w-full overflow-visible" fill="none">
            {/* MCP Base Knuckle Ring */}
            <circle cx="20.5" cy="46" r="6.4" fill="url(#rf-joint-rg)" stroke="#120e15" strokeWidth="1" />
            <circle cx="20.5" cy="46" r="2.6" fill="url(#rf-silver)" />

            {/* Proximal Phalanx (Dark Graphite Shell + Silver Specular Strut) */}
            <path
              d="M14.2 44.5 L13.5 29.5 C13.4 27 16 25.5 19.8 25.5 C23.6 25.5 26.2 27 26.2 29.5 L26.8 44.5 Z"
              fill="url(#rf-graphite)"
              stroke="url(#rf-rosegold)"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            {/* Brushed Silver Highlight Rib on Proximal Segment */}
            <path
              d="M16.2 41 L15.8 30.5"
              stroke="url(#rf-silver)"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.8"
            />

            {/* PIP Middle Rotary Joint (Rose Gold + Silver Hinge Pin) */}
            <rect
              x="12.6"
              y="24.4"
              width="14.4"
              height="5.2"
              rx="2.6"
              fill="url(#rf-rosegold)"
              stroke="#120e15"
              strokeWidth="0.9"
            />
            <circle cx="19.8" cy="27" r="2.2" fill="url(#rf-silver)" />

            {/* Middle Phalanx */}
            <path
              d="M13.8 24.4 L13.8 14.5 C13.8 12.6 16.2 11.4 19.6 11.4 C23 11.4 25.2 12.6 25.2 14.5 L25.4 24.4 Z"
              fill="url(#rf-graphite-hi)"
              stroke="url(#rf-rosegold)"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M16.3 22 L16.2 15.2"
              stroke="url(#rf-silver)"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.85"
            />

            {/* DIP Distal Joint Ring */}
            <rect
              x="13.4"
              y="10.8"
              width="12.2"
              height="3.6"
              rx="1.8"
              fill="url(#rf-rosegold)"
              stroke="#120e15"
              strokeWidth="0.8"
            />

            {/* Precision Metallic Beveled Fingertip Nib — exact apex at SVG (18, 4) = CSS (9px, 2px) */}
            <path
              d="M14.2 11 L15.6 5.4 C16.3 3.9 17.2 3.5 18.2 3.5 C19.4 3.5 20.8 4.2 21.8 6 L24.6 11 Z"
              fill="url(#rf-silver)"
              stroke="url(#rf-rosegold)"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            {/* Rose Gold Micro Sensor Nail / Facet on Fingertip */}
            <path
              d="M16.6 8.4 L17.6 5 C18 4.4 18.9 4.5 19.6 5.4 L21 8.4 Z"
              fill="url(#rf-rosegold)"
              opacity="0.95"
            />
            {/* Crisp Metallic Apex Specular Point */}
            <circle cx="18" cy="4.2" r="1" fill="#ffffff" />
          </svg>
        </div>
      </div>
    </div>
    </>
  );
}
