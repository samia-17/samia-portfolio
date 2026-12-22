import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { Award, ExternalLink, Eye, GraduationCap, Plane, Sparkles, X } from 'lucide-react';
import { ASSETS, getEducation, getProfile, UI_COPY } from '../data/portfolioData';
import { usePreferences } from '../context/PreferencesContext';
import type { EducationItem } from '../types/portfolio';
import {
  BrandLogo,
  HighlightDurationText,
  MagneticWrap,
  ParallaxMediaFrame,
  ScrollKineticCard,
  SectionHeading,
  useIsDesktop,
} from './MotionPrimitives';

export function AboutSection() {
  const { lang, isRtl } = usePreferences();
  const profile = getProfile(lang);
  const copy = UI_COPY[lang].about;
  const reduced = useReducedMotion();
  const isDesktop = useIsDesktop();
  const [imgFailed, setImgFailed] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 92%', 'end 16%'],
  });
  const smoothAbout = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 24,
    restDelta: 0.001,
  });
  const cardRotateX = useTransform(smoothAbout, [0, 0.45, 1], [5, 0, -2.5]);
  const cardScale = useTransform(smoothAbout, [0, 0.45, 1], [0.955, 1, 0.985]);
  const cardY = useTransform(smoothAbout, [0, 0.45, 1], [20, 0, -10]);
  const leftColY = useTransform(smoothAbout, [0, 1], [16, -14]);
  const rightColY = useTransform(smoothAbout, [0, 1], [-10, 16]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="scroll-mt-20 overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-section-alt)] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p
            data-cu-reveal="editorial-line"
            className="font-mono text-xs font-medium tracking-[0.16em] text-[var(--accent-secondary)] uppercase"
          >
            {copy.index}. {copy.label}
          </p>
          <MagneticWrap strength={0.08} className="block">
            <div className="relative inline-block max-w-3xl">
              <h2
                data-cu-reveal="editorial-mask"
                style={{ '--cu-delay': '60ms' } as React.CSSProperties}
                className="mt-1.5 font-display text-2xl font-extrabold leading-snug tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-[2.1rem]"
              >
                {profile.aboutOpeningStatement}
              </h2>
              <span
                aria-hidden="true"
                data-cu-reveal="line-draw"
                style={{ '--cu-delay': '130ms' } as React.CSSProperties}
                className={`mt-2 block h-[2px] w-20 rounded-full bg-gradient-to-r from-[var(--accent-secondary)] via-[var(--lavender-accent)] to-transparent ${
                  isRtl ? 'origin-right' : 'origin-left'
                }`}
              />
            </div>
          </MagneticWrap>
        </div>

        <motion.article
          style={
            reduced
              ? undefined
              : {
                  rotateX: cardRotateX,
                  scale: cardScale,
                  y: cardY,
                  transformPerspective: 1200,
                }
          }
          className="hover-gradient-border metallic-card-sweep relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/86 p-5 shadow-[var(--card-shadow)] backdrop-blur-[2px] will-change-transform sm:rounded-3xl sm:p-7 lg:p-8 dark:bg-[var(--bg-card)]/82"
        >
          <div
            aria-hidden="true"
            data-cu-parallax="0.09"
            className="pointer-events-none -top-24 -end-24 absolute h-64 w-64 rounded-full bg-[radial-gradient(circle,var(--accent-glow)_0%,var(--lavender-glow)_52%,transparent_72%)] opacity-35 will-change-transform"
          />

          <div className="relative grid items-stretch gap-7 lg:grid-cols-[1.12fr_0.88fr] lg:gap-9">
            {/* Left Column: Editorial Narrative & Credentials */}
            <motion.div
              style={!reduced && isDesktop ? { y: leftColY } : undefined}
              className="flex flex-col justify-between gap-6 will-change-transform"
            >
              <div className="space-y-3.5">
                {profile.whoIAmParagraphs.map((para, idx) => (
                  <p
                    key={`${lang}-p-${idx}`}
                    data-cu-reveal="editorial-line"
                    style={{ '--cu-delay': `${90 + idx * 75}ms` } as React.CSSProperties}
                    className={
                      idx === 0
                        ? 'font-display text-base font-semibold leading-[1.65] text-[var(--text-primary)] sm:text-[1.15rem]'
                        : 'text-xs font-normal leading-[1.82] text-[var(--text-muted)] sm:text-sm'
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>

              <div
                data-cu-reveal="editorial-line"
                style={{ '--cu-delay': '220ms' } as React.CSSProperties}
                className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t border-[var(--border-subtle)] pt-4 text-[11px] font-medium text-[var(--text-muted)] sm:text-xs"
              >
                {profile.whoIAmBadges.map((item, idx) => (
                  <span key={item} className="inline-flex items-center gap-2.5">
                    <span className="text-[var(--accent-secondary)]">{item}</span>
                    {idx < profile.whoIAmBadges.length - 1 && (
                      <span aria-hidden="true" className="text-[var(--accent-main)]">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Right Column: Framed Artwork + Approach & Direct Invitation */}
            <motion.div
              style={!reduced && isDesktop ? { y: rightColY } : undefined}
              className="flex flex-col justify-between gap-4 will-change-transform"
            >
              <div
                data-cu-reveal="clip-iris"
                style={{ '--cu-delay': '120ms' } as React.CSSProperties}
                className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] shadow-[0_14px_34px_-16px_var(--accent-glow)]"
              >
                {imgFailed ? (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                    <BrandLogo className="h-14 w-14 object-contain" />
                    <p className="mt-2.5 font-mono text-xs tracking-[0.2em] text-[var(--accent-secondary)] uppercase">
                      {profile.whoIAmMotif}
                    </p>
                  </div>
                ) : (
                  <div data-cu-parallax="0.06" className="absolute inset-x-0 -top-[4%] h-[108%] w-full will-change-transform">
                    <img
                      src={ASSETS.whoIAmArtwork}
                      alt={profile.whoIAmArtworkAlt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover object-center saturate-[0.86] contrast-[1.06]"
                    />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050406]/92 via-[#050406]/32 to-[#A96F82]/10" />
                <div className="pointer-events-none absolute top-3 end-3 h-6 w-6 border-t border-e border-[var(--accent-secondary)]/55" />
                <div className="pointer-events-none absolute bottom-3 start-3 h-6 w-6 border-b border-s border-[var(--accent-secondary)]/55" />

                <div className="absolute inset-x-4 bottom-3 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="font-display text-base font-bold text-[#F5EEF0] sm:text-lg">
                      {profile.name}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#D8AAB8]">
                      <Plane className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{profile.whoIAmLocation}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div
                data-cu-reveal="editorial-card"
                style={{ '--cu-delay': '180ms' } as React.CSSProperties}
                className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] p-4 sm:p-5"
              >
                <h3 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.08em] text-[var(--accent-secondary)] uppercase">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--lavender-accent)]" aria-hidden="true" />
                  <span>{profile.howIWorkLabel}</span>
                </h3>
                <p className="mt-2 text-xs font-normal leading-[1.78] text-[var(--text-primary)]/90 sm:text-sm">
                  {profile.howIWorkText}
                </p>
              </div>

              <div
                data-cu-reveal="editorial-line"
                style={{ '--cu-delay': '240ms' } as React.CSSProperties}
                className="px-1 pt-0.5"
              >
                <p className="font-display text-sm font-bold text-[var(--text-primary)] sm:text-base">
                  {profile.aboutCtaHeading}
                </p>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[var(--accent-secondary)] sm:text-sm">
                  {profile.aboutCtaText}
                </p>
              </div>
            </motion.div>
          </div>
        </motion.article>
      </div>
    </section>
  );
}

function InstitutionLogo({
  src,
  alt,
  type,
}: {
  src: string;
  alt: string;
  type: EducationItem['type'];
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--accent-secondary)]">
        {type === 'degree' ? <GraduationCap className="h-5 w-5" /> : <Award className="h-5 w-5" />}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={48}
      height={48}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-12 w-12 shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[#F5EEF0] object-contain p-1.5"
    />
  );
}

export function EducationSection({
  onSelectCertificate,
}: {
  onSelectCertificate: (item: EducationItem) => void;
}) {
  const { lang, isRtl } = usePreferences();
  const copy = UI_COPY[lang].education;
  const items = getEducation(lang);
  const degree = items.find((i) => i.type === 'degree');
  const certificates = items.filter((i) => i.type === 'certificate');
  const [filterCat, setFilterCat] = useState<'all' | 'ai' | 'data'>('all');
  const [previewFailed, setPreviewFailed] = useState<Record<string, boolean>>({});
  const reduced = useReducedMotion();
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: timelineScroll } = useScroll({
    target: timelineRef,
    offset: ['start 84%', 'end 62%'],
  });
  const timelineScaleY = useSpring(timelineScroll, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const beaconTop = useTransform(timelineScaleY, [0, 1], ['0%', '100%']);

  const filteredCerts =
    filterCat === 'all' ? certificates : certificates.filter((c) => c.category === filterCat);

  return (
    <section
      id="education"
      className="scroll-mt-20 overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-section-main)] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading index={copy.index} label={copy.label} title={copy.title} />

        <div ref={timelineRef} className="relative ps-6 sm:ps-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 bottom-4 start-1.5 w-[2.5px] rounded-full bg-[var(--border-subtle)] sm:start-2.5"
          >
            <motion.div
              data-timeline-spine="true"
              style={reduced ? { scaleY: 1 } : { scaleY: timelineScaleY }}
              className="h-full w-full origin-top rounded-full bg-gradient-to-b from-[var(--accent-secondary)] via-[var(--accent-main)] to-[var(--accent-secondary)] shadow-[0_0_14px_var(--accent-glow)] will-change-transform"
            />
            {!reduced && (
              <motion.span
                style={{ top: beaconTop }}
                className="pointer-events-none absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F5EEF0] bg-[var(--accent-secondary)] shadow-[0_0_14px_3px_var(--accent-glow)]"
              />
            )}
          </div>

        {degree && (
          <ScrollKineticCard variant="editorial-card" className="mb-8">
            <div className="hover-gradient-border relative rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-5 shadow-[0_16px_40px_-20px_var(--accent-glow)] sm:p-6">
              <motion.span
                aria-hidden="true"
                initial={reduced ? undefined : { scale: 0.35, opacity: 0.3 }}
                whileInView={{ scale: [0.35, 1.25, 1], opacity: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute top-6 -start-[23px] h-3 w-3 rotate-45 border border-[#700D3B] bg-gradient-to-br from-[#FF85B8] via-[#D63384] to-[#A51F59] shadow-[0_2px_8px_rgba(165,31,89,0.45)] sm:-start-[27px] dark:border-[var(--accent-secondary)] dark:bg-none dark:bg-[var(--bg-main)] dark:shadow-[0_0_12px_var(--accent-glow)]"
              />
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <div className="flex items-start gap-4">
                  <InstitutionLogo src={degree.logo} alt={degree.institution} type="degree" />
                  <div>
                    <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[var(--accent-secondary)] uppercase">
                      {copy.academicHeading}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                      {degree.title}
                    </h3>
                    <p className="mt-0.5 text-sm font-medium text-[var(--text-muted)]">
                      {degree.institution}
                      {degree.facultyLabel ? ` · ${degree.facultyLabel}` : ''}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent-secondary)]">
                  {degree.period}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-medium text-[var(--text-primary)]">{degree.details}</p>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-muted)]">
                  <span className="font-mono text-[11px] font-semibold text-[var(--accent-secondary)]">
                    {copy.coreDomainLabel}:
                  </span>
                  {degree.tags.map((tag, idx) => (
                    <span key={tag} className="inline-flex items-center gap-2">
                      <span className="text-[var(--text-primary)]">{tag}</span>
                      {idx < degree.tags.length - 1 && (
                        <span aria-hidden="true" className="text-[var(--accent-main)]">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </ScrollKineticCard>
        )}

        <div className="relative mb-5 flex flex-wrap items-center justify-between gap-3">
          <motion.span
            aria-hidden="true"
            initial={reduced ? undefined : { scale: 0.35, opacity: 0.3 }}
            whileInView={{ scale: [0.35, 1.3, 1], opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute top-2.5 -start-[22px] h-2.5 w-2.5 rounded-full border border-[var(--accent-secondary)] bg-[var(--accent-strong)] shadow-[0_0_12px_var(--accent-glow)] sm:-start-[26px]"
          />
          <div>
            <h3 className="font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
              {copy.certificatesHeading}
            </h3>
            <p className="font-mono text-xs text-[var(--text-muted)]">
              {filteredCerts.length} {copy.credentialsCountSuffix}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={copy.certificatesHeading}
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1"
          >
            {copy.certCategories.map((cat) => {
              const active = filterCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilterCat(cat.id)}
                  className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--accent-strong)] text-[#F5EEF0]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {filteredCerts.map((cert, idx) => (
            <div
              key={cert.id}
              data-cu-parallax={idx % 2 === 0 ? '-0.025' : '0.025'}
              className="h-full will-change-transform"
            >
            <ScrollKineticCard
              variant={idx % 2 === 0 ? 'precision-left' : 'precision-right'}
              delayMs={idx * 70}
              className="h-full"
            >
              <article className="hover-gradient-border flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 transition-colors hover:border-[var(--accent-secondary)]">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <InstitutionLogo src={cert.logo} alt={cert.institution} type="certificate" />
                      <div>
                        <p className="font-mono text-[11px] font-medium text-[var(--accent-secondary)]">
                          <HighlightDurationText text={cert.period} />
                        </p>
                        <h4 className="mt-0.5 font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
                          {cert.title}
                        </h4>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-medium text-[var(--text-muted)]">
                            {cert.institution}
                          </span>
                          {cert.officialUrl && (
                            <a
                              href={cert.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--accent-secondary)] hover:underline"
                            >
                              <span>{cert.officialLabel ?? cert.officialUrl}</span>
                              <ExternalLink className="h-3 w-3 rtl:scale-x-[-1]" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                    {cert.details}
                  </p>

                  {cert.certificateImage && (
                    <button
                      type="button"
                      onClick={() => onSelectCertificate(cert)}
                      aria-label={`${copy.enlargeCert}: ${cert.title}`}
                      className="group relative mt-4 block w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-start transition-colors duration-150 hover:border-[var(--accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
                    >
                      <ParallaxMediaFrame className="aspect-[16/10] w-full" roundedClass="rounded-xl">
                        {previewFailed[cert.id] ? (
                          <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs text-[var(--text-muted)]">
                            {cert.title}
                          </div>
                        ) : (
                          <img
                            src={cert.certificateImage}
                            alt={`${cert.title} certificate preview`}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setPreviewFailed((prev) => ({ ...prev, [cert.id]: true }))
                            }
                            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.04]"
                          />
                        )}
                      </ParallaxMediaFrame>
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050406]/90 via-[#050406]/24 to-transparent" />
                      <span className="absolute end-3 bottom-3 z-20 inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[#050406]/85 px-3 py-1.5 text-xs font-medium text-[#F5EEF0] backdrop-blur-sm transition-transform duration-200 group-hover:-translate-y-0.5">
                        <Eye className="h-3.5 w-3.5 text-[#D8AAB8]" aria-hidden="true" />
                        <span>{copy.enlargeCert}</span>
                      </span>
                    </button>
                  )}
                </div>

                <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                  <p className="mb-1.5 font-mono text-[10px] font-semibold tracking-wide text-[var(--accent-secondary)] uppercase">
                    {copy.certKeyLearnings}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-muted)]">
                    {cert.tags.map((tag, i) => (
                      <span key={tag} className="inline-flex items-center gap-2">
                        <span className="text-[var(--text-primary)]">{tag}</span>
                        {i < cert.tags.length - 1 && (
                          <span aria-hidden="true" className="text-[var(--accent-main)]">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </ScrollKineticCard>
            </div>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}

export function CertificateModal({
  certificate,
  onClose,
}: {
  certificate: EducationItem | null;
  onClose: () => void;
}) {
  const { lang } = usePreferences();
  const copy = UI_COPY[lang].education;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [certificate]);

  useEffect(() => {
    if (!certificate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [certificate, onClose]);

  if (!certificate) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[var(--modal-scrim)] p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-5 shadow-[0_28px_72px_-16px_var(--accent-glow)] sm:p-6"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[var(--accent-secondary)]">{certificate.period}</p>
            <h3
              id="certificate-modal-title"
              className="mt-1 font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl"
            >
              {certificate.title}
            </h3>
            <p className="mt-0.5 text-sm text-[var(--text-muted)]">{certificate.institution}</p>
          </div>
          <div className="flex items-center gap-2">
            {certificate.certificateImage && (
              <a
                href={certificate.certificateImage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 text-xs font-semibold text-[var(--accent-secondary)] transition-colors hover:border-[var(--accent-secondary)]"
              >
                <span>{copy.openOriginal}</span>
                <ExternalLink className="h-3.5 w-3.5 rtl:scale-x-[-1]" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeCertModal}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {certificate.certificateImage && !imgFailed ? (
          <img
            src={certificate.certificateImage}
            alt={certificate.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full rounded-xl border border-[var(--border-subtle)] object-contain"
          />
        ) : (
          <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-6 text-center text-sm text-[var(--text-muted)]">
            {copy.certImgFallback}
          </div>
        )}
      </motion.div>
    </div>
  );
}
