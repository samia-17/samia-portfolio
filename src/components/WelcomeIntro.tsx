import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ASSETS, getProfile, UI_COPY } from '../data/portfolioData';
import { usePreferences } from '../context/PreferencesContext';

interface AmbientStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  tone: 'rose' | 'lavender' | 'pearl';
}

function WelcomeSkyCanvas({ reduced }: { reduced: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const tones: Array<'rose' | 'lavender' | 'pearl'> = ['rose', 'lavender', 'pearl'];

    const stars: AmbientStar[] = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.06 - Math.random() * 0.18,
      size: 0.9 + Math.random() * 1.45,
      alpha: 0.24 + Math.random() * 0.52,
      phase: Math.random() * Math.PI * 2,
      tone: tones[i % tones.length],
    }));

    let clock = 0;

    const render = () => {
      rafId = window.requestAnimationFrame(render);
      clock += 0.03;

      const cw = window.innerWidth;
      const ch = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        s.x += s.vx;
        s.y += s.vy;
        if (s.y < -8) {
          s.y = ch + 8;
          s.x = Math.random() * cw;
        }
        const twinkle = 0.55 + 0.45 * Math.sin(clock * 1.5 + s.phase);
        const alpha = s.alpha * twinkle;
        const rgb =
          s.tone === 'pearl'
            ? '255,245,248'
            : s.tone === 'lavender'
              ? '196,181,253'
              : '216,170,184';
        ctx.fillStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [reduced]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}

export function WelcomeIntro({ onComplete }: { onComplete: () => void }) {
  const { lang } = usePreferences();
  const profile = getProfile(lang);
  const copy = UI_COPY[lang].welcome;
  const reduced = useReducedMotion();

  const [visible, setVisible] = useState(true);
  const [emblemActive, setEmblemActive] = useState(!!reduced);
  const [curtainPeeling, setCurtainPeeling] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const dismiss = () => {
    setVisible(false);
    onCompleteRef.current?.();
  };

  useEffect(() => {
    if (reduced) {
      setEmblemActive(true);
      const timer = window.setTimeout(dismiss, 850);
      return () => window.clearTimeout(timer);
    }

    const emblemTimer = window.setTimeout(() => setEmblemActive(true), 820);
    const peelTimer = window.setTimeout(() => setCurtainPeeling(true), 2150);
    const exitTimer = window.setTimeout(dismiss, 2850);

    return () => {
      window.clearTimeout(emblemTimer);
      window.clearTimeout(peelTimer);
      window.clearTimeout(exitTimer);
    };
  }, [reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="welcome-intro"
          initial={{ opacity: 1, scale: 1 }}
          animate={
            !reduced && curtainPeeling
              ? {
                  opacity: 0.94,
                  scale: 1.02,
                }
              : { opacity: 1, scale: 1 }
          }
          exit={
            reduced
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  scale: 1.05,
                  clipPath: 'circle(0% at 86% 14%)',
                }
          }
          transition={{ duration: reduced ? 0.2 : 0.72, ease: [0.16, 1, 0.3, 1] }}
          role="status"
          aria-label="Welcome"
          className="pointer-events-none fixed inset-0 z-[112] flex flex-col items-center justify-center overflow-hidden bg-[#120f15] px-4 text-center"
        >
          <div className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-28" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(169,111,130,0.28)_0%,rgba(196,181,253,0.12)_36%,rgba(28,25,32,0.52)_62%,#120f15_95%)]"
          />

          <WelcomeSkyCanvas reduced={!!reduced} />

          <button
            type="button"
            onClick={dismiss}
            className="pointer-events-auto absolute top-5 end-5 z-40 rounded-full bg-[#1a1520]/80 px-4 py-1.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-[#E6C2CE] uppercase backdrop-blur-md transition-all hover:bg-[#2a2030] hover:text-[#FFF5F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8AAB8]"
          >
            {copy.skipLabel}
          </button>

          {/* Illustrated Portrait Ambient Backdrop */}
          <motion.div
            aria-hidden="true"
            initial={reduced ? { opacity: 0.75 } : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.72, scale: 1 }}
            transition={{ duration: reduced ? 0 : 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center md:justify-end md:pr-[7%] lg:pr-[10%]"
          >
            <div className="pointer-events-none absolute h-96 w-96 rounded-full bg-[radial-gradient(circle_at_center,rgba(169,111,130,0.34)_0%,rgba(216,170,184,0.1)_48%,transparent_74%)] sm:h-[480px] sm:w-[480px]" />
            <picture className="relative flex h-[84vh] max-h-[760px] items-center justify-center">
              <source srcSet={profile.illustratedPortraitWebpUrl} type="image/webp" />
              <img
                src={profile.illustratedPortraitUrl}
                alt=""
                width={832}
                height={1248}
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                style={{
                  maskImage:
                    'radial-gradient(ellipse 78% 84% at 50% 46%, black 54%, transparent 98%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 78% 84% at 50% 46%, black 54%, transparent 98%)',
                }}
                className="relative h-full w-auto object-contain"
              />
            </picture>
          </motion.div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(18,15,21,0.12)_18%,rgba(18,15,21,0.78)_92%)]"
          />

          {/* Centerpiece Stage: Horizon Aperture WELCOME + SA Circular Iris */}
          <div className="relative z-10 flex max-w-full flex-col items-center">
            {/* Horizon Masked Architectural WELCOME Typography */}
            <div className="relative overflow-hidden px-3 py-1">
              <motion.div
                aria-label="WELCOME"
                dir="ltr"
                initial={
                  reduced
                    ? {
                        opacity: 1,
                        y: 0,
                        letterSpacing: '0.16em',
                        clipPath: 'inset(0% 0% 0% 0%)',
                      }
                    : {
                        opacity: 0,
                        y: 34,
                        letterSpacing: '0.46em',
                        clipPath: 'inset(100% 0% 0% 0%)',
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                  letterSpacing: '0.16em',
                  clipPath: 'inset(0% 0% 0% 0%)',
                }}
                transition={{
                  duration: reduced ? 0 : 1.05,
                  delay: 0.22,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="font-welcome brand-gradient-text relative whitespace-nowrap text-[clamp(2.6rem,9.8vw,6.8rem)] font-bold leading-none uppercase drop-shadow-[0_12px_38px_rgba(0,0,0,0.92)]"
              >
                WELCOME
              </motion.div>

              {/* Specular Rose-Chrome Light Sweep Passing Across WELCOME */}
              {!reduced && (
                <motion.span
                  aria-hidden="true"
                  initial={{ x: '-120%', opacity: 0 }}
                  animate={{ x: '140%', opacity: [0, 0.85, 0] }}
                  transition={{ duration: 0.95, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFF7FA]/45 to-transparent blur-[2px]"
                />
              )}
            </div>

            {/* Expanding Horizon Laser Anchor Line */}
            <div className="relative mt-2 h-[1.5px] w-[min(78vw,460px)] overflow-visible">
              <motion.span
                aria-hidden="true"
                initial={reduced ? { scaleX: 1, opacity: 0.65 } : { scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: [0, 1, 0.62] }}
                transition={{ duration: reduced ? 0 : 1.05, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="block h-full w-full origin-center rounded-full bg-gradient-to-r from-transparent via-[#E6C2CE] via-50% to-transparent shadow-[0_0_16px_rgba(216,170,184,0.65)]"
              />
            </div>

            {/* SA Emblem */}
            <div className="mt-7 flex flex-col items-center sm:mt-8">
              <div
                dir="ltr"
                className="relative flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44 md:h-48 md:w-48"
              >
                {/* Ambient Halo Pulse */}
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.45 }}
                  animate={
                    emblemActive
                      ? { opacity: [0, 0.88, 0.52], scale: [0.45, 1.18, 1] }
                      : { opacity: 0 }
                  }
                  transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(circle_at_center,rgba(169,111,130,0.52)_0%,rgba(196,181,253,0.18)_48%,transparent_72%)] blur-md"
                />

                {/* Orbital Flight Ring Sweeping Once Around Crest */}
                {!reduced && emblemActive && (
                  <motion.svg
                    aria-hidden="true"
                    viewBox="0 0 180 180"
                    fill="none"
                    initial={{ opacity: 0, rotate: -90, scale: 0.85 }}
                    animate={{ opacity: [0, 0.85, 0.45], rotate: 45, scale: 1 }}
                    transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute -inset-2.5 h-[calc(100%+20px)] w-[calc(100%+20px)]"
                  >
                    <circle
                      cx="90"
                      cy="90"
                      r="84"
                      stroke="url(#introRingGrad)"
                      strokeWidth="1"
                      strokeDasharray="6 10"
                    />
                    <defs>
                      <linearGradient id="introRingGrad" x1="0" y1="0" x2="180" y2="180" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FFF5F8" stopOpacity="0.9" />
                        <stop offset="50%" stopColor="#D8AAB8" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#C4B5FD" stopOpacity="0.1" />
                      </linearGradient>
                    </defs>
                  </motion.svg>
                )}

                {logoFailed ? (
                  <span
                    aria-label="Samia Hassan logo"
                    className="relative z-10 inline-flex h-28 w-28 items-center justify-center font-display text-3xl font-bold text-[#D8AAB8]"
                  >
                    SH
                  </span>
                ) : (
                  <motion.div
                    initial={
                      reduced
                        ? { opacity: 1, scale: 1, clipPath: 'circle(75% at 50% 50%)' }
                        : { opacity: 0, scale: 0.84, clipPath: 'circle(0% at 50% 50%)' }
                    }
                    animate={
                      emblemActive
                        ? { opacity: 1, scale: 1, clipPath: 'circle(75% at 50% 50%)' }
                        : { opacity: 0, scale: 0.84, clipPath: 'circle(0% at 50% 50%)' }
                    }
                    transition={{ duration: reduced ? 0 : 0.92, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-20 h-full w-full will-change-transform"
                  >
                    <picture className="block h-full w-full">
                      <source srcSet={ASSETS.approvedLogoWebp} type="image/webp" />
                      <img
                        src={ASSETS.approvedLogoPng}
                        alt="Samia Hassan logo"
                        width={320}
                        height={320}
                        fetchPriority="high"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        draggable={false}
                        onError={() => setLogoFailed(true)}
                        className="h-full w-full object-contain text-transparent drop-shadow-[0_0_26px_rgba(216,170,184,0.38)] select-none"
                      />
                    </picture>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
