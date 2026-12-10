import { useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowUpRight, BarChart3, Cpu, Database, ExternalLink, LineChart, Sparkles } from 'lucide-react';
import { getExperience, getServices, UI_COPY } from '../data/portfolioData';
import { usePreferences } from '../context/PreferencesContext';
import type { ExperienceItem } from '../types/portfolio';
import {
  HighlightDurationText,
  MagneticWrap,
  RippleSurface,
  SectionHeading,
  TiltCard3D,
  useIsDesktop,
} from './MotionPrimitives';

function OrgLogo({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-xs font-bold text-[var(--accent-secondary)]">
        {alt.slice(0, 3).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={44}
      height={44}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-10 w-10 shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[#F5EEF0] object-contain p-1"
    />
  );
}

function ExperienceCard({ exp, index }: { exp: ExperienceItem; index: number }) {
  const { lang, isRtl } = usePreferences();
  const copy = UI_COPY[lang].experience;

  return (
    <article
      dir={isRtl ? 'rtl' : 'ltr'}
      className="hover-gradient-border relative flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 transition-[border-color,box-shadow] duration-200 hover:border-[var(--accent-secondary)] hover:shadow-[0_14px_34px_-14px_var(--accent-glow)] sm:p-5"
    >
      <span
        aria-hidden="true"
        className="absolute -top-[19px] left-1/2 hidden h-3.5 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[var(--accent-secondary)] to-[var(--accent-main)]/35 lg:block"
      />
      <span
        aria-hidden="true"
        className="absolute -top-[23px] left-1/2 hidden h-2.5 w-2.5 -translate-x-1/2 rotate-45 border border-[#700D3B] bg-gradient-to-br from-[#FF85B8] via-[#D63384] to-[#A51F59] shadow-[0_2px_8px_rgba(165,31,89,0.45)] lg:block dark:border-[var(--accent-secondary)] dark:bg-none dark:bg-[var(--bg-main)] dark:shadow-[0_0_10px_var(--accent-glow)]"
      />

      <div>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3.5">
            <OrgLogo src={exp.logo} alt={exp.organization} />
            <div>
              <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
                {copy.scenePrefix} 0{index + 1} · {copy.trainingTag}
              </span>
              <h3 className="mt-0.5 font-display text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
                {exp.title}
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium text-[var(--text-muted)]">{exp.organization}</p>
                {exp.officialUrl && (
                  <a
                    href={exp.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[var(--accent-secondary)] hover:underline"
                  >
                    <span>{exp.officialLabel ?? exp.officialUrl}</span>
                    <ExternalLink className="h-2.5 w-2.5 rtl:scale-x-[-1]" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
          <span className="font-mono text-xs font-medium text-[var(--accent-secondary)]">
            <HighlightDurationText text={exp.meta} />
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
            <p className="font-mono text-xs font-semibold tracking-[0.08em] text-[var(--accent-secondary)] uppercase">
              {copy.challengeLabel}
            </p>
            <p className="mt-1.5 text-xs font-normal leading-relaxed text-[var(--text-muted)] sm:text-sm">
              {exp.challenge}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
            <p className="font-mono text-xs font-semibold tracking-[0.08em] text-[var(--accent-main)] uppercase">
              {copy.actionLabel}
            </p>
            <ul className="mt-1.5 list-disc space-y-1.5 ps-4 text-xs font-normal leading-relaxed text-[var(--text-muted)] sm:text-sm">
              {exp.action.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] p-3.5">
            <p className="font-mono text-xs font-semibold tracking-[0.08em] text-[var(--text-primary)] uppercase">
              {copy.resultLabel}
            </p>
            <p className="mt-1.5 text-xs font-normal leading-relaxed text-[var(--text-muted)] sm:text-sm">
              <HighlightDurationText text={exp.result} />
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[var(--border-subtle)] pt-3.5 text-xs font-medium text-[var(--text-muted)]">
        {exp.tools.map((tool, i) => (
          <span key={tool} className="inline-flex items-center gap-2.5">
            <span className="text-[var(--text-primary)]">{tool}</span>
            {i < exp.tools.length - 1 && (
              <span aria-hidden="true" className="text-[var(--accent-main)]">
                ·
              </span>
            )}
          </span>
        ))}
      </div>
    </article>
  );
}

export function ExperienceSection() {
  const { lang, isRtl } = usePreferences();
  const copy = UI_COPY[lang].experience;
  const items = getExperience(lang);
  const reduced = useReducedMotion();
  const isDesktop = useIsDesktop();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 86%', 'end 58%'],
  });
  const railProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });
  const railBeaconPos = useTransform(railProgress, [0, 1], ['0%', '100%']);

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="scroll-mt-20 overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-section-main)] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index={copy.index}
          label={copy.label}
          title={copy.title}
          subtitle={copy.subtitle}
        />

        <div className="relative mb-6 hidden items-center justify-between border-b border-[var(--border-subtle)] pb-2.5 lg:flex">
          <span className="font-mono text-xs font-semibold tracking-wider text-[var(--accent-secondary)] uppercase">
            {copy.railLabel}
          </span>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            0{items.length} / {copy.trainingTag}
          </span>
          {!reduced && (
            <>
              <motion.span
                aria-hidden="true"
                style={{
                  scaleX: railProgress,
                  transformOrigin: isRtl ? '100% 50%' : '0% 50%',
                }}
                className="pointer-events-none absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full bg-gradient-to-r from-[var(--accent-main)] via-[var(--accent-secondary)] to-[var(--accent-main)] shadow-[0_0_12px_var(--accent-glow)]"
              />
              <motion.span
                aria-hidden="true"
                style={isRtl ? { right: railBeaconPos } : { left: railBeaconPos }}
                className="pointer-events-none absolute -bottom-[5px] h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-[#F5EEF0] bg-[var(--accent-secondary)] shadow-[0_0_12px_2px_var(--accent-glow)]"
              />
            </>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-2" style={{ perspective: '1100px' }}>
          {items.map((exp, idx) => {
            const xOffset = isDesktop ? (idx === 0 ? -42 : 42) * (isRtl ? -1 : 1) : 0;
            const yRot = isDesktop ? (idx === 0 ? 6 : -6) * (isRtl ? -1 : 1) : 0;
            return (
              <motion.div
                key={exp.id}
                initial={
                  reduced
                    ? { opacity: 1 }
                    : { opacity: 0, x: xOffset, y: isDesktop ? 16 : 26, rotateY: yRot, scale: 0.95 }
                }
                whileInView={{ opacity: 1, x: 0, y: 0, rotateY: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.58, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <ExperienceCard exp={exp} index={idx} />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ServiceVisual({ index }: { index: string }) {
  const reduced = useReducedMotion();

  if (index === '01') {
    return (
      <svg viewBox="0 0 180 64" fill="none" className="h-12 w-32 shrink-0" aria-hidden="true">
        {[
          [16, 16],
          [34, 48],
          [52, 22],
          [70, 50],
          [88, 30],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r="3"
            fill="var(--accent-secondary)"
            fillOpacity="0.45"
          />
        ))}
        <motion.path
          d="M96 32 L114 32"
          stroke="var(--accent-secondary)"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={reduced ? undefined : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
        />
        {[128, 146, 164].map((cx) =>
          [18, 32, 46].map((cy) => (
            <circle
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              r="2.8"
              fill="var(--accent-secondary)"
            />
          ))
        )}
      </svg>
    );
  }

  if (index === '02') {
    return (
      <svg viewBox="0 0 180 64" fill="none" className="h-12 w-32 shrink-0" aria-hidden="true">
        {[
          { x: 20, h: 22 },
          { x: 46, h: 36 },
          { x: 72, h: 28 },
          { x: 98, h: 44 },
          { x: 124, h: 34 },
          { x: 150, h: 48 },
        ].map((bar, idx) => (
          <motion.rect
            key={bar.x}
            x={bar.x}
            y={56 - bar.h}
            width="12"
            height={bar.h}
            rx="3"
            fill="var(--accent-main)"
            fillOpacity="0.35"
            initial={reduced ? undefined : { scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            style={{ originY: 1 }}
            transition={{ duration: 0.6, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
        <motion.path
          d="M16 44 Q58 14 96 34 T158 14"
          stroke="var(--accent-secondary)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={reduced ? undefined : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
    );
  }

  if (index === '03') {
    return (
      <svg viewBox="0 0 180 64" fill="none" className="h-12 w-32 shrink-0" aria-hidden="true">
        <motion.path
          d="M24 16 L90 32 M24 48 L90 32 M90 16 L156 32 M90 48 L156 32 M90 32 L156 32"
          stroke="var(--accent-main)"
          strokeOpacity="0.65"
          strokeWidth="1.4"
          initial={reduced ? undefined : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
        {[
          [24, 16],
          [24, 48],
          [90, 16],
          [90, 32],
          [90, 48],
          [156, 32],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={idx === 5 ? 6 : 4.5}
            fill={idx === 5 ? 'var(--accent-secondary)' : 'var(--bg-main)'}
            stroke="var(--accent-secondary)"
            strokeWidth="1.6"
          />
        ))}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 64" fill="none" className="h-12 w-32 shrink-0" aria-hidden="true">
      <line
        x1="16"
        y1="54"
        x2="164"
        y2="10"
        stroke="var(--accent-secondary)"
        strokeOpacity="0.42"
        strokeDasharray="3 3"
      />
      <motion.path
        d="M16 54 Q42 12 164 10"
        stroke="var(--accent-secondary)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={reduced ? undefined : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.path
        d="M16 54 Q76 22 164 14"
        stroke="var(--accent-main)"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={reduced ? undefined : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.95, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
}

function ServiceScrollWrapper({
  idx,
  isRtl,
  reduced,
  children,
}: {
  idx: number;
  isRtl: boolean;
  reduced: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 96%', 'center 55%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 125, damping: 24, restDelta: 0.001 });
  const rotateX = useTransform(smooth, [0, 1], [14, 0]);
  const rotateY = useTransform(smooth, [0, 1], [(idx % 2 === 0 ? 5.5 : -5.5) * (isRtl ? -1 : 1), 0]);
  const y = useTransform(smooth, [0, 1], [42, 0]);
  const scale = useTransform(smooth, [0, 1], [0.92, 1]);

  return (
    <div ref={ref} style={{ perspective: '1100px' }} className="h-full">
      <motion.div
        style={
          reduced
            ? undefined
            : {
                rotateX,
                rotateY,
                y,
                scale,
                transformOrigin: '50% 65%',
                transformPerspective: 1100,
              }
        }
        className="h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

const SERVICE_ICONS: Record<string, typeof BarChart3> = {
  'data-cleaning': Database,
  'exploratory-analysis': BarChart3,
  'predictive-modeling': Cpu,
  'model-evaluation': LineChart,
};

export function ServicesSection({ onOpenPricing }: { onOpenPricing?: () => void } = {}) {
  const { lang, isRtl } = usePreferences();
  const copy = UI_COPY[lang].services;
  const items = getServices(lang);
  const reduced = !!useReducedMotion();

  return (
    <section
      id="services"
      className="scroll-mt-20 overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-section-alt)] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index={copy.index}
          label={copy.label}
          title={copy.title}
          subtitle={copy.subtitle}
        />

        <div className="grid gap-5 md:grid-cols-2" style={{ perspective: '1100px' }}>
          {items.map((service, idx) => {
            const ServiceIcon = SERVICE_ICONS[service.id] ?? Sparkles;
            return (
              <ServiceScrollWrapper
                key={service.id}
                idx={idx}
                isRtl={isRtl}
                reduced={reduced}
              >
                <TiltCard3D maxTilt={3.5} className="h-full">
                  <motion.article
                    initial={reduced ? { opacity: 1 } : { opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.45, delay: idx * 0.06 }}
                    data-testid={`service-card-${service.id}`}
                    className="hover-gradient-border group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 transition-[border-color,box-shadow] duration-200 hover:border-[var(--accent-secondary)] hover:shadow-[0_16px_36px_-14px_var(--accent-glow)] sm:p-6"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-12 -end-12 h-28 w-28 rounded-full bg-[radial-gradient(circle,var(--accent-glow)_0%,transparent_72%)] opacity-35 transition-opacity duration-300 group-hover:opacity-65"
                    />

                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] text-[var(--accent-secondary)] transition-transform duration-200 group-hover:scale-105">
                            <ServiceIcon className="h-4.5 w-4.5" aria-hidden="true" />
                          </div>
                          <span className="font-display text-2xl font-extrabold leading-none tabular-nums text-[var(--accent-secondary)] sm:text-3xl">
                            {service.index}
                          </span>
                        </div>
                        <ServiceVisual index={service.index} />
                      </div>

                      <h3 className="mt-3.5 font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                        {service.title}
                      </h3>
                      <p className="mt-1.5 text-xs font-normal leading-relaxed text-[var(--text-muted)] sm:text-sm">
                        {service.description}
                      </p>

                      <div className="mt-4 grid gap-3">
                        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
                          <p className="font-mono text-xs font-semibold tracking-[0.08em] text-[var(--accent-secondary)] uppercase">
                            {copy.problemLabel}
                          </p>
                          <p className="mt-1.5 text-xs font-normal leading-relaxed text-[var(--text-muted)] sm:text-sm">
                            {service.problem}
                          </p>
                        </div>

                        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] p-3.5">
                          <p className="font-mono text-xs font-semibold tracking-[0.08em] text-[var(--text-primary)] uppercase">
                            {copy.resultLabel}
                          </p>
                          <p className="mt-1.5 text-xs font-normal leading-relaxed text-[var(--text-muted)] sm:text-sm">
                            {service.result}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[var(--border-subtle)] pt-3.5 text-xs font-medium text-[var(--text-muted)]">
                      {service.tools.map((tool, i) => (
                        <span key={tool} className="inline-flex items-center gap-2.5">
                          <span className="text-[var(--text-primary)]">{tool}</span>
                          {i < service.tools.length - 1 && (
                            <span aria-hidden="true" className="text-[var(--accent-main)]">
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </motion.article>
                </TiltCard3D>
              </ServiceScrollWrapper>
            );
          })}
        </div>

        <div className="mt-7 flex justify-center sm:mt-8">
          <MagneticWrap strength={0.14}>
            <RippleSurface className="rounded-full">
              <button
                type="button"
                onClick={onOpenPricing}
                data-testid="view-pricing-plans-btn"
                className="animate-sheen-hover group relative inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] px-6 py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-[0_10px_24px_-10px_var(--accent-glow)] transition-all duration-200 hover:border-[var(--accent-secondary)] hover:bg-[var(--accent-strong)] hover:text-[#F5EEF0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:text-sm"
              >
                <span
                  aria-hidden="true"
                  className="sheen-bar pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[140%] bg-gradient-to-r from-transparent via-white/20 to-transparent"
                />
                <span className="relative z-10">{copy.viewPricingBtn}</span>
                <ArrowUpRight
                  className="relative z-10 h-4 w-4 text-[var(--accent-secondary)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F5EEF0] rtl:scale-x-[-1]"
                  aria-hidden="true"
                />
              </button>
            </RippleSurface>
          </MagneticWrap>
        </div>
      </div>
    </section>
  );
}
