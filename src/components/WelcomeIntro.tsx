import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ASSETS, getProfile, UI_COPY } from '../data/portfolioData';
import { usePreferences } from '../context/PreferencesContext';

const WELCOME_LETTERS = ['W', 'E', 'L', 'C', 'O', 'M', 'E'];

const SPARK_STARS: ReadonlyArray<{
  x: string;
  y: string;
  size: number;
  delay: number;
  duration: number;
  tone: 'pearl' | 'rose' | 'lavender';
}> = [
  { x: '16%', y: '28%', size: 5, delay: 0.15, duration: 2.6, tone: 'pearl' },
  { x: '84%', y: '24%', size: 6, delay: 0.35, duration: 2.8, tone: 'rose' },
  { x: '10%', y: '66%', size: 4, delay: 0.55, duration: 2.5, tone: 'lavender' },
  { x: '89%', y: '64%', size: 5, delay: 0.25, duration: 2.9, tone: 'pearl' },
  { x: '27%', y: '18%', size: 4, delay: 0.72, duration: 2.7, tone: 'rose' },
  { x: '73%', y: '19%', size: 4, delay: 0.42, duration: 2.8, tone: 'lavender' },
  { x: '24%', y: '80%', size: 5, delay: 0.3, duration: 2.6, tone: 'rose' },
  { x: '76%', y: '79%', size: 4, delay: 0.62, duration: 2.9, tone: 'pearl' },
  { x: '44%', y: '14%', size: 3.5, delay: 0.85, duration: 2.4, tone: 'lavender' },
  { x: '56%', y: '85%', size: 3.5, delay: 0.48, duration: 2.6, tone: 'rose' },
  { x: '36%', y: '72%', size: 4, delay: 0.22, duration: 2.7, tone: 'pearl' },
  { x: '64%', y: '28%', size: 4, delay: 0.68, duration: 2.5, tone: 'rose' },
];

export function WelcomeIntro({ onComplete }: { onComplete: () => void }) {
  const { lang } = usePreferences();
  const profile = getProfile(lang);
  const copy = UI_COPY[lang].welcome;
  const reduced = useReducedMotion();

  const [visible, setVisible] = useState(true);
  const [logoFailed, setLogoFailed] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const dismiss = () => {
    setVisible(false);
    onCompleteRef.current?.();
  };

  useEffect(() => {
    if (reduced) {
      const timer = window.setTimeout(dismiss, 950);
      return () => window.clearTimeout(timer);
    }

    const exitTimer = window.setTimeout(dismiss, 3600);
    return () => window.clearTimeout(exitTimer);
  }, [reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="welcome-intro"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={
            reduced
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  scale: 1.08,
                  clipPath: 'circle(0% at 50% 48%)',
                }
          }
          transition={{ duration: reduced ? 0.22 : 0.82, ease: [0.16, 1, 0.3, 1] }}
          role="status"
          aria-label="Welcome"
          className="pointer-events-none fixed inset-0 z-[112] flex flex-col items-center justify-center overflow-hidden bg-[#07050a] px-6 text-center"
        >
          {/* Deep velvet luminous nebula bloom */}
          <motion.div
            aria-hidden="true"
            initial={reduced ? { opacity: 0.8, scale: 1 } : { opacity: 0, scale: 0.35 }}
            animate={
              reduced
                ? { opacity: 0.8, scale: 1 }
                : { opacity: [0, 1, 0.82, 0.96], scale: [0.35, 1.18, 0.98, 1.04] }
            }
            transition={{ duration: 2.8, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_56%_46%_at_50%_48%,rgba(220,138,168,0.34)_0%,rgba(164,138,244,0.2)_34%,rgba(15,10,20,0.45)_66%,#07050a_100%)]"
          />

          {/* Subtle drifting diagonal light curtain rays */}
          {!reduced && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, x: '-22%', rotate: -14 }}
              animate={{ opacity: [0, 0.28, 0], x: '22%', rotate: -14 }}
              transition={{ duration: 3.1, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute -inset-y-1/2 left-1/4 w-[38vw] bg-gradient-to-r from-transparent via-[#f6dbe5]/40 to-transparent blur-3xl"
            />
          )}

          {/* Concentric celestial shockwave rings expanding from the emblem */}
          {!reduced && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              {[0.08, 0.34, 0.62].map((delay, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, scale: 0.16 }}
                  animate={{ opacity: [0, 0.45, 0], scale: [0.16, 1.9, 2.5] }}
                  transition={{
                    duration: 2.35,
                    delay,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="absolute h-[280px] w-[280px] rounded-full border border-[#ecc0d0]/45 sm:h-[380px] sm:w-[380px]"
                />
              ))}
            </div>
          )}

          {/* Floating crystal diamond sparks */}
          {!reduced &&
            SPARK_STARS.map((s, idx) => {
              const cls =
                s.tone === 'pearl'
                  ? 'bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)]'
                  : s.tone === 'lavender'
                    ? 'bg-[#c8b9ff] shadow-[0_0_12px_rgba(200,185,255,0.95)]'
                    : 'bg-[#f0b8cc] shadow-[0_0_12px_rgba(240,184,204,0.95)]';
              return (
                <motion.span
                  key={idx}
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0, y: 14, rotate: 45 }}
                  animate={{
                    opacity: [0, 0.95, 0],
                    scale: [0, 1.25, 0.3],
                    y: -36,
                    rotate: 135,
                  }}
                  transition={{
                    duration: s.duration,
                    delay: s.delay,
                    ease: 'easeOut',
                  }}
                  style={{
                    left: s.x,
                    top: s.y,
                    width: s.size,
                    height: s.size,
                  }}
                  className={`pointer-events-none absolute ${cls}`}
                />
              );
            })}

          {/* Whisper-subtle Skip button */}
          <button
            type="button"
            onClick={dismiss}
            className="pointer-events-auto absolute top-5 end-5 z-40 cursor-pointer rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 font-mono text-[11px] font-medium tracking-[0.14em] text-[#f3dae3] uppercase backdrop-blur-md transition-all hover:border-[#e7b4c6]/60 hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e7b4c6]"
          >
            {copy.skipLabel}
          </button>

          {/* Softly Blended Illustrated Portrait Backdrop */}
          <motion.div
            aria-hidden="true"
            initial={reduced ? { opacity: 0.48 } : { opacity: 0, scale: 1.06 }}
            animate={{ opacity: 0.48, scale: 1 }}
            transition={{ duration: reduced ? 0 : 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center md:justify-end md:pr-[5%] lg:pr-[8%]"
          >
            <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(220,138,168,0.28)_0%,rgba(200,185,255,0.12)_50%,transparent_75%)] sm:h-[440px] sm:w-[440px]" />
            <picture className="relative flex h-[86vh] max-h-[780px] items-center justify-center">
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
                    'radial-gradient(ellipse 72% 80% at 50% 48%, black 42%, transparent 96%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 72% 80% at 50% 48%, black 42%, transparent 96%)',
                }}
                className="relative h-full w-auto object-contain"
              />
            </picture>
          </motion.div>

          {/* Soft contrast veil keeping the logo & WELCOME crisp */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_56%_52%_at_50%_50%,rgba(7,5,10,0.44)_0%,rgba(7,5,10,0.18)_52%,rgba(7,5,10,0.84)_100%)]"
          />

          {/* PURE CENTERPIECE: ONLY SA LOGO + WELCOME */}
          <div className="relative z-20 flex flex-col items-center justify-center">
            {/* 1. Celestial SA Logo Crest */}
            <div
              dir="ltr"
              className="relative flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44 md:h-48 md:w-48"
            >
              {/* Luminous burst halo behind logo */}
              <motion.div
                aria-hidden="true"
                initial={reduced ? { opacity: 0.72, scale: 1 } : { opacity: 0, scale: 0.25 }}
                animate={
                  reduced
                    ? { opacity: 0.72, scale: 1 }
                    : { opacity: [0, 1, 0.62, 0.78], scale: [0.25, 1.32, 0.96, 1.06] }
                }
                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(255,235,243,0.48)_0%,rgba(220,145,175,0.34)_38%,rgba(196,181,253,0.18)_62%,transparent_80%)] blur-xl"
              />

              {/* Outer counter-rotating precision orbital ring with glowing star tip */}
              {!reduced && (
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 220 220"
                  fill="none"
                  initial={{ opacity: 0, rotate: -140, scale: 0.62 }}
                  animate={{ opacity: [0, 1, 0.85], rotate: 220, scale: 1 }}
                  transition={{ duration: 3.1, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute -inset-5 h-[calc(100%+40px)] w-[calc(100%+40px)]"
                >
                  <defs>
                    <linearGradient id="crestOrbitOuter" x1="0" y1="0" x2="220" y2="220" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                      <stop offset="38%" stopColor="#E9B2C6" stopOpacity="0.78" />
                      <stop offset="72%" stopColor="#C8B9FF" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#C8B9FF" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="110"
                    cy="110"
                    r="102"
                    stroke="url(#crestOrbitOuter)"
                    strokeWidth="1.25"
                    strokeDasharray="165 110 38 80"
                    strokeLinecap="round"
                  />
                  <circle cx="110" cy="8" r="3.2" fill="#FFFFFF" />
                </motion.svg>
              )}

              {/* Inner reverse-rotating fine filigree ring */}
              {!reduced && (
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 180 180"
                  fill="none"
                  initial={{ opacity: 0, rotate: 90, scale: 0.72 }}
                  animate={{ opacity: [0, 0.78, 0.55], rotate: -160, scale: 1 }}
                  transition={{ duration: 3.3, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute -inset-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)]"
                >
                  <circle
                    cx="90"
                    cy="90"
                    r="84"
                    stroke="#F0C6D6"
                    strokeOpacity="0.58"
                    strokeWidth="0.9"
                    strokeDasharray="3 10"
                  />
                </motion.svg>
              )}

              {/* SA Logo reveal with spring lock-in + specular glass sweep */}
              {logoFailed ? (
                <motion.span
                  aria-label="SA logo"
                  initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="welcome-liquid-metal relative z-20 font-welcome text-5xl font-bold"
                >
                  SA
                </motion.span>
              ) : (
                <motion.div
                  initial={
                    reduced
                      ? { opacity: 1, scale: 1, rotate: 0 }
                      : { opacity: 0, scale: 0.42, rotate: -18 }
                  }
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 155,
                    damping: 18,
                    delay: reduced ? 0 : 0.08,
                  }}
                  className="relative z-20 h-full w-full overflow-hidden rounded-full will-change-transform"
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
                      className="h-full w-full object-contain text-transparent drop-shadow-[0_0_32px_rgba(232,175,196,0.58)] select-none"
                    />
                  </picture>

                  {/* Glossy specular glint sweeping diagonally over the emblem */}
                  {!reduced && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ x: '-140%', opacity: 0 }}
                      animate={{ x: '160%', opacity: [0, 0.9, 0] }}
                      transition={{ duration: 0.95, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
                      className="pointer-events-none absolute inset-y-0 left-0 w-2/5 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent blur-[3px]"
                    />
                  )}
                </motion.div>
              )}
            </div>

            {/* Razor-thin light beam expanding from center diamond between logo & WELCOME */}
            <div className="relative mt-6 flex w-[min(78vw,460px)] items-center justify-center gap-3 sm:mt-7">
              <motion.span
                aria-hidden="true"
                initial={reduced ? { scaleX: 1, opacity: 0.85 } : { scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: [0, 1, 0.8] }}
                transition={{ duration: reduced ? 0 : 0.9, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
                className="h-px flex-1 origin-right bg-gradient-to-r from-transparent via-[#ecc0d0] to-white shadow-[0_0_14px_rgba(236,192,208,0.8)]"
              />
              <motion.span
                aria-hidden="true"
                initial={reduced ? { opacity: 1, scale: 1, rotate: 45 } : { opacity: 0, scale: 0, rotate: -90 }}
                animate={
                  reduced
                    ? { opacity: 1, scale: 1, rotate: 45 }
                    : { opacity: 1, scale: [0, 1.7, 1], rotate: 45 }
                }
                transition={{ duration: reduced ? 0 : 0.65, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="h-2.5 w-2.5 shrink-0 bg-gradient-to-br from-white via-[#f0c0d2] to-[#c8b9ff] shadow-[0_0_20px_rgba(255,235,243,0.95)]"
              />
              <motion.span
                aria-hidden="true"
                initial={reduced ? { scaleX: 1, opacity: 0.85 } : { scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: [0, 1, 0.8] }}
                transition={{ duration: reduced ? 0 : 0.9, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
                className="h-px flex-1 origin-left bg-gradient-to-l from-transparent via-[#c8b9ff] to-white shadow-[0_0_14px_rgba(200,185,255,0.8)]"
              />
            </div>

            {/* 2. Liquid-Metal 3D Choreographed WELCOME Wordmark */}
            <div className="relative mt-5 py-2 sm:mt-6">
              {/* Atmospheric bloom behind the wordmark */}
              <motion.div
                aria-hidden="true"
                initial={reduced ? { opacity: 0.72 } : { opacity: 0, scale: 0.6 }}
                animate={
                  reduced
                    ? { opacity: 0.72 }
                    : { opacity: [0, 1, 0.68], scale: [0.6, 1.15, 1] }
                }
                transition={{ duration: 1.5, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute -inset-x-12 -inset-y-6 bg-[radial-gradient(ellipse_62%_56%_at_50%_50%,rgba(232,175,196,0.36),rgba(200,185,255,0.2)_48%,transparent_76%)] blur-2xl"
              />

              <h1
                aria-label="WELCOME"
                dir="ltr"
                className="relative flex items-center justify-center pl-[0.22em] sm:pl-[0.28em]"
                style={{ perspective: '1100px' }}
              >
                {WELCOME_LETTERS.map((char, idx) => {
                  const spread = idx - 3;
                  return (
                    <motion.span
                      key={`${char}-${idx}`}
                      initial={
                        reduced
                          ? { opacity: 1, y: 0, x: 0, rotateX: 0, scale: 1 }
                          : {
                              opacity: 0,
                              y: 42,
                              x: spread * 22,
                              rotateX: -72,
                              scale: 0.72,
                            }
                      }
                      animate={{
                        opacity: 1,
                        y: 0,
                        x: 0,
                        rotateX: 0,
                        scale: 1,
                      }}
                      transition={{
                        duration: reduced ? 0 : 0.92,
                        delay: reduced ? 0 : 0.58 + idx * 0.068,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="font-welcome welcome-liquid-metal inline-block text-[clamp(2.5rem,10vw,6.8rem)] font-bold leading-none tracking-[0.22em] drop-shadow-[0_18px_34px_rgba(0,0,0,0.85)] select-none sm:tracking-[0.28em]"
                    >
                      {char}
                    </motion.span>
                  );
                })}
              </h1>

              {/* Dual prism sheen streaks sweeping right across WELCOME */}
              {!reduced && (
                <>
                  <motion.span
                    aria-hidden="true"
                    initial={{ x: '-140%', opacity: 0 }}
                    animate={{ x: '150%', opacity: [0, 0.9, 0] }}
                    transition={{ duration: 0.95, delay: 1.48, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent blur-[6px]"
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={{ x: '-140%', opacity: 0 }}
                    animate={{ x: '150%', opacity: [0, 0.7, 0] }}
                    transition={{ duration: 1.05, delay: 1.85, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/5 -skew-x-12 bg-gradient-to-r from-transparent via-[#c8b9ff]/55 to-transparent blur-[8px]"
                  />
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
