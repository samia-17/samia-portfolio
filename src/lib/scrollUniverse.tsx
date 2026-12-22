import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react';

export type CuRevealVariant =
  | 'editorial-mask'
  | 'editorial-line'
  | 'editorial-card'
  | 'clip-iris'
  | 'network-node'
  | 'showcase-stage'
  | 'project-card'
  | 'project-card-left'
  | 'project-card-right'
  | 'clip-curtain'
  | 'precision-flow'
  | 'precision-left'
  | 'precision-right'
  | 'milestone-reveal'
  | 'finale-card'
  | 'finale-form'
  | 'line-draw';

interface ScrollUniverseContextValue {
  rescan: () => void;
}

const ScrollUniverseContext = createContext<ScrollUniverseContextValue>({
  rescan: () => {},
});

export function useScrollUniverse() {
  return useContext(ScrollUniverseContext);
}

export function cuReveal(
  variant: CuRevealVariant,
  delayMs = 0,
  options?: { once?: boolean; durationMs?: number }
): {
  'data-cu-reveal': CuRevealVariant;
  'data-cu-once'?: 'true';
  style?: CSSProperties;
} {
  const style: Record<string, string> = {};
  if (delayMs > 0) style['--cu-delay'] = `${delayMs}ms`;
  if (options?.durationMs) style['--cu-dur'] = `${options.durationMs}ms`;

  return {
    'data-cu-reveal': variant,
    ...(options?.once ? { 'data-cu-once': 'true' as const } : {}),
    ...(Object.keys(style).length > 0 ? { style: style as CSSProperties } : {}),
  };
}

export function cuParallax(
  speedY: number,
  options?: { speedX?: number; scaleRange?: number; rotateRange?: number; tiltXRange?: number }
): {
  'data-cu-parallax': string;
  'data-cu-parallax-x'?: string;
  'data-cu-parallax-scale'?: string;
  'data-cu-parallax-rotate'?: string;
  'data-cu-parallax-tiltx'?: string;
} {
  return {
    'data-cu-parallax': String(speedY),
    ...(options?.speedX ? { 'data-cu-parallax-x': String(options.speedX) } : {}),
    ...(options?.scaleRange ? { 'data-cu-parallax-scale': String(options.scaleRange) } : {}),
    ...(options?.rotateRange ? { 'data-cu-parallax-rotate': String(options.rotateRange) } : {}),
    ...(options?.tiltXRange ? { 'data-cu-parallax-tiltx': String(options.tiltXRange) } : {}),
  };
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isLowPowerDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency ?? 4;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return cores <= 2 || Boolean(conn?.saveData);
}

export function ScrollUniverseProvider({
  children,
  rescanKey,
}: {
  children: ReactNode;
  rescanKey?: string;
}) {
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressHeadRef = useRef<HTMLDivElement>(null);
  const rescanRef = useRef<() => void>(() => {});

  const rescan = useCallback(() => {
    rescanRef.current();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const reduced = prefersReducedMotion();
    const lowPower = isLowPowerDevice();

    const revealElements = new Set<HTMLElement>();
    let parallaxNodes: Array<{
      el: HTMLElement;
      speedY: number;
      speedX: number;
      scaleRange: number;
      rotateRange: number;
      tiltXRange: number;
    }> = [];

    const markVisibleImmediateIfAboveOrInView = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.top < vh * 0.96 && rect.bottom > -vh * 0.08) {
        el.dataset.cuVisible = 'true';
      } else if (rect.bottom <= 0) {
        // Above viewport on deep initial hash jump: show cleanly so scrolling up still feels instant
        el.dataset.cuVisible = 'true';
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined' && !reduced
        ? new IntersectionObserver(
            (entries) => {
              const vh = window.innerHeight || 800;
              for (const entry of entries) {
                const el = entry.target as HTMLElement;
                if (entry.isIntersecting) {
                  el.dataset.cuVisible = 'true';
                  continue;
                }
                if (el.dataset.cuOnce === 'true') continue;
                const rect = entry.boundingClientRect;
                // Only reset when well clear of the viewport so content never flickers
                if (rect.top > vh * 1.12 || rect.bottom < -vh * 0.16) {
                  el.dataset.cuVisible = 'false';
                }
              }
            },
            {
              rootMargin: '0px 0px -5% 0px',
              threshold: [0, 0.05, 0.15],
            }
          )
        : null;

    const scanDom = () => {
      const revealEls = document.querySelectorAll<HTMLElement>('[data-cu-reveal]');
      revealEls.forEach((el) => {
        if (reduced || !observer) {
          el.dataset.cuVisible = 'true';
          return;
        }
        if (!revealElements.has(el)) {
          revealElements.add(el);
          markVisibleImmediateIfAboveOrInView(el);
          observer.observe(el);
        }
      });

      // Prune detached nodes
      for (const el of revealElements) {
        if (!el.isConnected) {
          observer?.unobserve(el);
          revealElements.delete(el);
        }
      }

      if (reduced || lowPower) {
        parallaxNodes = [];
      } else {
        const pEls = document.querySelectorAll<HTMLElement>('[data-cu-parallax]');
        const nextNodes: typeof parallaxNodes = [];
        pEls.forEach((el) => {
          const speedY = parseFloat(el.dataset.cuParallax || '0') || 0;
          const speedX = parseFloat(el.dataset.cuParallaxX || '0') || 0;
          const scaleRange = parseFloat(el.dataset.cuParallaxScale || '0') || 0;
          const rotateRange = parseFloat(el.dataset.cuParallaxRotate || '0') || 0;
          const tiltXRange = parseFloat(el.dataset.cuParallaxTiltx || '0') || 0;
          if (
            speedY !== 0 ||
            speedX !== 0 ||
            scaleRange !== 0 ||
            rotateRange !== 0 ||
            tiltXRange !== 0
          ) {
            nextNodes.push({ el, speedY, speedX, scaleRange, rotateRange, tiltXRange });
          }
        });
        parallaxNodes = nextNodes;
      }
    };

    let rafPending = false;
    let mutationRaf: number | null = null;
    let currentProgress = 0;

    const updateFrame = () => {
      rafPending = false;

      const docEl = document.documentElement;
      const scrollY = window.scrollY || docEl.scrollTop || 0;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const targetProgress = Math.max(0, Math.min(1, scrollY / maxScroll));

      // Smooth micro-damping without blocking direct updates
      currentProgress += (targetProgress - currentProgress) * (reduced ? 1 : 0.42);
      if (Math.abs(targetProgress - currentProgress) < 0.0008) {
        currentProgress = targetProgress;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${currentProgress.toFixed(4)})`;
        progressBarRef.current.style.opacity = currentProgress > 0.006 ? '0.72' : '0';
      }
      if (progressHeadRef.current) {
        const isRtl = docEl.dir === 'rtl';
        const pct = (currentProgress * 100).toFixed(2);
        progressHeadRef.current.style.opacity = currentProgress > 0.01 && currentProgress < 0.996 ? '0.9' : '0';
        if (isRtl) {
          progressHeadRef.current.style.right = `${pct}%`;
          progressHeadRef.current.style.left = 'auto';
        } else {
          progressHeadRef.current.style.left = `${pct}%`;
          progressHeadRef.current.style.right = 'auto';
        }
      }

      if (!reduced && !lowPower && parallaxNodes.length > 0) {
        const vh = window.innerHeight || 800;
        const vw = window.innerWidth || 1200;
        const ampScale = vw < 768 ? 0.35 : 1;

        for (let i = 0; i < parallaxNodes.length; i += 1) {
          const item = parallaxNodes[i];
          if (!item.el.isConnected) continue;
          const rect = item.el.getBoundingClientRect();
          if (rect.bottom < -vh * 0.45 || rect.top > vh * 1.45) continue;

          // Normalized offset from viewport center (-1 at top edge -> +1 at bottom edge)
          const centerY = rect.top + rect.height * 0.5;
          const norm = Math.max(-1.25, Math.min(1.25, (centerY - vh * 0.5) / (vh * 0.65)));

          const ty = norm * item.speedY * 120 * ampScale;
          const tx = norm * item.speedX * 95 * ampScale;
          const sc = 1 + (1 - Math.min(1, Math.abs(norm))) * item.scaleRange;
          const rot = norm * item.rotateRange * ampScale;
          const tiltX = norm * item.tiltXRange * ampScale;

          let transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
          if (rot !== 0) {
            transform += ` rotate(${rot.toFixed(2)}deg)`;
          }
          if (tiltX !== 0) {
            transform = `perspective(1100px) ${transform} rotateX(${tiltX.toFixed(2)}deg)`;
          }

          item.el.style.transform = transform;
        }
      }

      if (Math.abs(targetProgress - currentProgress) >= 0.0008) {
        rafPending = true;
        window.requestAnimationFrame(updateFrame);
      }
    };

    const scheduleFrame = () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(updateFrame);
      }
    };

    rescanRef.current = () => {
      scanDom();
      scheduleFrame();
    };

    scanDom();
    scheduleFrame();

    const onScroll = () => scheduleFrame();
    const onResize = () => {
      scanDom();
      scheduleFrame();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const mainTarget = document.querySelector('main') ?? document.body;
    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            if (mutationRaf !== null) return;
            mutationRaf = window.requestAnimationFrame(() => {
              mutationRaf = null;
              scanDom();
              scheduleFrame();
            });
          })
        : null;

    mutationObserver?.observe(mainTarget, { childList: true, subtree: true });

    const reducedMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onReducedChange = () => {
      scanDom();
      scheduleFrame();
    };
    reducedMq?.addEventListener?.('change', onReducedChange);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      reducedMq?.removeEventListener?.('change', onReducedChange);
      observer?.disconnect();
      mutationObserver?.disconnect();
      if (mutationRaf !== null) window.cancelAnimationFrame(mutationRaf);
      revealElements.clear();
      parallaxNodes = [];
    };
  }, []);

  useEffect(() => {
    const t = window.requestAnimationFrame(() => rescan());
    return () => window.cancelAnimationFrame(t);
  }, [rescanKey, rescan]);

  return (
    <ScrollUniverseContext.Provider value={{ rescan }}>
      {/* Subtle 1px Rose-Chrome & Silver Scroll Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-px overflow-visible bg-transparent"
      >
        <div
          ref={progressBarRef}
          style={{ transform: 'scaleX(0)', opacity: 0 }}
          className="h-full w-full origin-left bg-gradient-to-r from-transparent via-[var(--accent-secondary)]/70 via-75% to-[#FFF2F7] transition-opacity duration-300 will-change-transform rtl:origin-right"
        />
        <div
          ref={progressHeadRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute top-1/2 h-[3px] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFF7FB] shadow-[0_0_6px_1px_var(--accent-secondary)] transition-opacity duration-200 rtl:translate-x-1/2"
        />
      </div>
      {children}
    </ScrollUniverseContext.Provider>
  );
}
