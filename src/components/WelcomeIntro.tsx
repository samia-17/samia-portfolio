import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ASSETS, getProfile, UI_COPY } from '../data/portfolioData';
import { usePreferences } from '../context/PreferencesContext';

const WELCOME_LETTERS = [
  { char: 'W', x: '-42vw', y: '-34vh', rotate: -34, rotateX: 35, scale: 0.35 },
  { char: 'E', x: '-22vw', y: '-42vh', rotate: 24, rotateY: -35, scale: 0.42 },
  { char: 'L', x: '-36vw', y: '34vh', rotate: -26, rotateX: -30, scale: 0.4 },
  { char: 'C', x: '2vw', y: '-42vh', rotate: 18, rotateY: 25, scale: 0.48 },
  { char: 'O', x: '-6vw', y: '40vh', rotate: -22, rotateX: 30, scale: 0.44 },
  { char: 'M', x: '30vw', y: '-32vh', rotate: 28, rotateY: -30, scale: 0.4 },
  { char: 'E', x: '42vw', y: '32vh', rotate: -30, rotateX: -28, scale: 0.35 },
] as const;

const WELCOME_BOKEH = [
  { x: '16%', y: '24%', delay: 0.2, duration: 2.8 },
  { x: '28%', y: '72%', delay: 0.35, duration: 2.6 },
  { x: '46%', y: '18%', delay: 0.28, duration: 2.9 },
  { x: '64%', y: '80%', delay: 0.4, duration: 2.5 },
  { x: '78%', y: '28%', delay: 0.25, duration: 2.7 },
  { x: '86%', y: '64%', delay: 0.42, duration: 2.6 },
] as const;

const LOGO_ASSEMBLING_PIECES = [
  {
    id: 'top-crest',
    fromClip: 'inset(0% 18% 58% 18%)',
    toClip: 'inset(0% 0% 50% 0%)',
    initial: { x: 0, y: -42, scale: 0.65, rotate: 0 },
    delay: 0.05,
  },
  {
    id: 'left-wing',
    fromClip: 'inset(22% 58% 22% 0%)',
    toClip: 'inset(18% 50% 18% 0%)',
    initial: { x: -48, y: 0, scale: 0.72, rotate: -12 },
    delay: 0.22,
  },
  {
    id: 'right-wing',
    fromClip: 'inset(22% 0% 22% 58%)',
    toClip: 'inset(18% 0% 18% 50%)',
    initial: { x: 48, y: 0, scale: 0.72, rotate: 12 },
    delay: 0.34,
  },
  {
    id: 'bottom-base',
    fromClip: 'inset(58% 15% 0% 15%)',
    toClip: 'inset(50% 0% 0% 0%)',
    initial: { x: 0, y: 40, scale: 0.68, rotate: 0 },
    delay: 0.48,
  },
] as const;

export function WelcomeIntro({ onComplete }: { onComplete: () => void }) {
  const { lang } = usePreferences();
  const profile = getProfile(lang);
  const copy = UI_COPY[lang].welcome;
  const reduced = useReducedMotion();

  const [visible, setVisible] = useState(true);
  const [logoAssembling, setLogoAssembling] = useState(false);
  const [logoSettled, setLogoSettled] = useState(!!reduced);
  const [logoFailed, setLogoFailed] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const dismiss = () => {
    setVisible(false);
    onCompleteRef.current?.();
  };

  useEffect(() => {
    if (reduced) {
      setLogoAssembling(true);
      setLogoSettled(true);
      const timer = window.setTimeout(dismiss, 850);
      return () => window.clearTimeout(timer);
    }

    const assembleTimer = window.setTimeout(() => setLogoAssembling(true), 1050);
    const settleTimer = window.setTimeout(() => setLogoSettled(true), 2350);
    const exitTimer = window.setTimeout(dismiss, 4500);

    return () => {
      window.clearTimeout(assembleTimer);
      window.clearTimeout(settleTimer);
      window.clearTimeout(exitTimer);
    };
  }, [reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="welcome-intro"
          initial={{ opacity: 1, scale: 1 }}
          exit={
            reduced
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.03, filter: 'blur(4px)' }
          }
          transition={{ duration: reduced ? 0.2 : 0.6, ease: [0.16, 1, 0.3, 1] }}
          style={{ perspective: '1100px' }}
          role="status"
          aria-label="Welcome"
          className="pointer-events-none fixed inset-0 z-[112] flex flex-col items-center justify-center overflow-hidden bg-[#050406] px-4 text-center"
        >
          <div className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-40" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(169,111,130,0.16)_0%,rgba(36,35,38,0.45)_44%,#050406_88%)]"
          />

          <button
            type="button"
            onClick={dismiss}
            className="pointer-events-auto absolute top-5 end-5 z-20 rounded-full border border-[#A96F82]/45 bg-[#130f16]/85 px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.08em] text-[#D8AAB8] uppercase backdrop-blur-md transition-colors hover:border-[#D8AAB8] hover:text-[#F5EEF0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8AAB8]"
          >
            {copy.skipLabel}
          </button>

          {!reduced && (
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 600 600"
              fill="none"
              initial={{ opacity: 0, scale: 0.85, rotate: -18 }}
              animate={{ opacity: [0, 0.42, 0.26], scale: 1, rotate: 24 }}
              transition={{ duration: 4.3, ease: 'easeOut' }}
              className="pointer-events-none absolute h-[480px] w-[480px] sm:h-[640px] sm:w-[640px]"
            >
              <circle
                cx="300"
                cy="300"
                r="245"
                stroke="#A96F82"
                strokeOpacity="0.28"
                strokeDasharray="4 10"
              />
              <circle cx="300" cy="300" r="185" stroke="#D8AAB8" strokeOpacity="0.2" />
              <circle
                cx="300"
                cy="300"
                r="125"
                stroke="#A96F82"
                strokeOpacity="0.18"
                strokeDasharray="2 6"
              />
              <line x1="55" y1="300" x2="545" y2="300" stroke="#D8AAB8" strokeOpacity="0.12" />
              <line x1="300" y1="55" x2="300" y2="545" stroke="#D8AAB8" strokeOpacity="0.12" />
            </motion.svg>
          )}

          {!reduced && (
            <>
              <motion.div
                aria-hidden="true"
                initial={{ x: '-120%', opacity: 0 }}
                animate={{ x: '160%', opacity: [0, 0.85, 0] }}
                transition={{ duration: 2.1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute top-[22%] left-0 h-px w-[58vw] -rotate-12 bg-gradient-to-r from-transparent via-[#D8AAB8] to-transparent"
              />
              <motion.div
                aria-hidden="true"
                initial={{ x: '140%', opacity: 0 }}
                animate={{ x: '-140%', opacity: [0, 0.68, 0] }}
                transition={{ duration: 2.3, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute right-0 bottom-[26%] h-px w-[52vw] -rotate-12 bg-gradient-to-r from-transparent via-[#A96F82] to-transparent"
              />
            </>
          )}

          {!reduced &&
            WELCOME_BOKEH.map((dot, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                style={{ left: dot.x, top: dot.y }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: [0, 0.8, 0], y: [12, -26], scale: [0.6, 1.2, 0.5] }}
                transition={{ duration: dot.duration, delay: dot.delay }}
                className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-[#D8AAB8] shadow-[0_0_10px_#D8AAB8] will-change-transform"
              />
            ))}

          <motion.div
            aria-hidden="true"
            initial={reduced ? { opacity: 0.85 } : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.82, scale: 1 }}
            transition={{ duration: reduced ? 0 : 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center md:justify-end md:pr-[7%] lg:pr-[10%]"
          >
            <div className="pointer-events-none absolute h-96 w-96 rounded-full bg-[radial-gradient(circle_at_center,rgba(169,111,130,0.38)_0%,rgba(216,170,184,0.12)_48%,transparent_74%)] sm:h-[480px] sm:w-[480px]" />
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
                    'radial-gradient(ellipse 78% 84% at 50% 46%, black 56%, transparent 98%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 78% 84% at 50% 46%, black 56%, transparent 98%)',
                }}
                className="relative h-full w-auto object-contain"
              />
            </picture>
          </motion.div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,4,6,0.22)_18%,rgba(5,4,6,0.84)_92%)]"
          />

          <div className="relative z-10 flex max-w-full flex-col items-center">
            <div
              aria-label="WELCOME"
              dir="ltr"
              className="font-welcome flex flex-nowrap items-center justify-center gap-1.5 text-[clamp(2.85rem,10.5vw,7.4rem)] font-bold leading-none tracking-[0.08em] text-[#F5EEF0] uppercase drop-shadow-[0_10px_36px_rgba(0,0,0,0.92)] sm:gap-3 sm:tracking-[0.14em]"
            >
              {WELCOME_LETTERS.map((item, idx) => (
                <motion.span
                  key={`${item.char}-${idx}`}
                  initial={
                    reduced
                      ? { opacity: 1, x: 0, y: 0, rotate: 0, rotateX: 0, rotateY: 0, scale: 1 }
                      : {
                          opacity: 0,
                          x: item.x,
                          y: item.y,
                          rotate: item.rotate,
                          rotateX: 'rotateX' in item ? item.rotateX : 0,
                          rotateY: 'rotateY' in item ? item.rotateY : 0,
                          scale: item.scale,
                        }
                  }
                  animate={{
                    opacity: 1,
                    x: 0,
                    y: 0,
                    rotate: 0,
                    rotateX: 0,
                    rotateY: 0,
                    scale: 1,
                  }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : {
                          type: 'spring',
                          stiffness: 125,
                          damping: 15,
                          mass: 0.85,
                          delay: 0.16 + idx * 0.075,
                        }
                  }
                  className="inline-block will-change-transform"
                >
                  {item.char}
                </motion.span>
              ))}
            </div>

            <div className="mt-7 flex flex-col items-center sm:mt-9">
              <div className="relative flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44 md:h-48 md:w-48">
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={
                    logoAssembling
                      ? { opacity: [0, 0.85, 0.45], scale: [0.4, 1.2, 1] }
                      : { opacity: 0 }
                  }
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute -inset-3 rounded-full bg-[radial-gradient(circle_at_center,rgba(169,111,130,0.58)_0%,rgba(216,170,184,0.12)_48%,transparent_72%)]"
                />

                {!reduced && logoAssembling && (
                  <>
                    <motion.div
                      aria-hidden="true"
                      initial={{ opacity: 0, scale: 0.72, rotate: -55 }}
                      animate={{ opacity: [0, 0.85, 0.45], scale: 1.08, rotate: 60 }}
                      transition={{ duration: 2.1, ease: [0.16, 1, 0.3, 1] }}
                      className="pointer-events-none absolute inset-0 rounded-full border border-dashed border-[#D8AAB8]/55"
                    />
                    <motion.div
                      aria-hidden="true"
                      initial={{ y: '-40%', opacity: 0 }}
                      animate={{ y: '140%', opacity: [0, 0.95, 0] }}
                      transition={{ duration: 1.25, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="pointer-events-none absolute inset-x-2 top-0 z-30 h-[2px] bg-gradient-to-r from-transparent via-[#D8AAB8] to-transparent shadow-[0_0_16px_3px_rgba(216,170,184,0.65)]"
                    />
                  </>
                )}

                {logoFailed ? (
                  <span
                    aria-label="Samia Hassan logo"
                    className="relative z-10 inline-flex h-28 w-28 items-center justify-center rounded-full border border-[#A96F82]/45 bg-[#130f16] font-display text-3xl font-bold text-[#D8AAB8]"
                  >
                    SH
                  </span>
                ) : (
                  <>
                    <motion.div
                      initial={{ opacity: reduced ? 1 : 0, scale: reduced ? 1 : 0.98 }}
                      animate={{ opacity: logoSettled ? 1 : 0, scale: 1 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      className="relative z-20 h-full w-full"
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
                          className="h-full w-full object-contain text-transparent drop-shadow-[0_0_26px_rgba(216,170,184,0.32)] select-none"
                        />
                      </picture>
                    </motion.div>

                    {!reduced &&
                      !logoSettled &&
                      LOGO_ASSEMBLING_PIECES.map((piece) => (
                        <motion.div
                          key={piece.id}
                          aria-hidden="true"
                          initial={{
                            opacity: 0,
                            clipPath: piece.fromClip,
                            x: piece.initial.x,
                            y: piece.initial.y,
                            scale: piece.initial.scale,
                            rotate: piece.initial.rotate,
                          }}
                          animate={
                            logoAssembling
                              ? {
                                  opacity: 1,
                                  clipPath: piece.toClip,
                                  x: 0,
                                  y: 0,
                                  scale: 1,
                                  rotate: 0,
                                }
                              : { opacity: 0 }
                          }
                          transition={{
                            duration: 0.72,
                            delay: piece.delay,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="pointer-events-none absolute inset-0 z-10 will-change-transform"
                        >
                          <picture className="block h-full w-full">
                            <source srcSet={ASSETS.approvedLogoWebp} type="image/webp" />
                            <img
                              src={ASSETS.approvedLogoPng}
                              alt=""
                              width={320}
                              height={320}
                              fetchPriority="high"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              draggable={false}
                              onError={() => setLogoFailed(true)}
                              className="h-full w-full object-contain text-transparent select-none"
                            />
                          </picture>
                        </motion.div>
                      ))}
                  </>
                )}
              </div>

              <motion.p
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={logoAssembling ? { opacity: 1, y: 0 } : { opacity: 0 }}
                transition={{ duration: 0.6, delay: 0.55 }}
                className="mt-4 font-mono text-xs font-medium tracking-[0.24em] text-[#D2C3C9]/90 uppercase"
              >
                Aviation × AI × Data
              </motion.p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
