import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Cpu,
  ExternalLink,
  Linkedin,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Plane,
  Quote,
  Send,
  Sparkles,
  Star,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  CONTACT_INFO,
  FREELANCE_PLATFORMS,
  getProfile,
  getTestimonials,
  MILESTONES_DATA,
  UI_COPY,
} from '../data/portfolioData';
import { usePreferences } from '../context/PreferencesContext';
import type { TestimonialItem } from '../types/portfolio';
import {
  BrandLogo,
  HighlightDurationText,
  MagneticWrap,
  ScrollKineticCard,
  SectionHeading,
} from './MotionPrimitives';
import { FreelancePlatformsPopover } from './FreelancePlatformsPopover';

const MILESTONE_ICONS: Record<string, LucideIcon> = {
  'iti-milestone': Cpu,
  'nti-milestone': BarChart3,
  'cisco-milestone': Award,
  'aviation-milestone': Plane,
};

export function AchievementsSection() {
  const { lang, isRtl } = usePreferences();
  const copy = UI_COPY[lang].milestones;
  const items = MILESTONES_DATA[lang];
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 86%', 'end 62%'],
  });
  const routeFill = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const routeBeaconPos = useTransform(routeFill, [0, 1], ['0%', '100%']);

  return (
    <section
      ref={sectionRef}
      id="achievements"
      className="scroll-mt-20 overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-section-alt)] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index={copy.index}
          label={copy.label}
          title={copy.title}
          subtitle={copy.subtitle}
        />

        <div className="relative">
          {!reduced && (
            <div
              aria-hidden="true"
              className="pointer-events-none relative mb-5 hidden h-[2.5px] w-full rounded-full bg-[var(--border-subtle)] sm:block"
            >
              <motion.div
                style={{
                  scaleX: routeFill,
                  transformOrigin: isRtl ? '100% 50%' : '0% 50%',
                }}
                className="h-full w-full rounded-full bg-gradient-to-r from-[var(--accent-main)] via-[var(--accent-secondary)] to-[var(--accent-main)] shadow-[0_0_12px_var(--accent-glow)]"
              />
              <motion.span
                style={isRtl ? { right: routeBeaconPos } : { left: routeBeaconPos }}
                className="pointer-events-none absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-[#FFF2F7] bg-[var(--accent-secondary)] shadow-[0_0_12px_2px_var(--accent-glow)]"
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item, idx) => {
            const Icon = MILESTONE_ICONS[item.id] ?? Sparkles;
            return (
              <div
                key={item.id}
                data-cu-parallax={idx % 2 === 0 ? '-0.024' : '0.024'}
                className="h-full will-change-transform"
              >
                <ScrollKineticCard
                  variant="milestone-reveal"
                  delayMs={idx * 75}
                  className="h-full"
                >
                  <article className="hover-gradient-border metallic-card-sweep group h-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-secondary)] hover:shadow-[0_14px_34px_-14px_var(--accent-glow)]">
                    <div className="flex items-start gap-3.5">
                      <motion.div
                        initial={reduced ? undefined : { scale: 0.65, rotate: -14 }}
                        whileInView={reduced ? undefined : { scale: 1, rotate: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: idx * 0.06 + 0.1 }}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--accent-secondary)] transition-transform duration-200 group-hover:scale-105"
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </motion.div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-mono text-[10px] font-semibold tracking-[0.1em] text-[var(--accent-secondary)] uppercase">
                            {item.org}
                          </p>
                          {item.officialUrl && (
                            <a
                              href={item.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[var(--accent-secondary)] hover:underline"
                            >
                              <span>{item.officialLabel ?? item.officialUrl}</span>
                              <ExternalLink className="h-2.5 w-2.5 rtl:scale-x-[-1]" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                        <h3 className="mt-1 font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
                          <HighlightDurationText text={item.title} />
                        </h3>
                        <p className="mt-1.5 text-xs font-normal leading-relaxed text-[var(--text-muted)] sm:text-sm">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </article>
                </ScrollKineticCard>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function TestimonialCard({ item }: { item: TestimonialItem }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const showPhoto = Boolean(item.photo) && !photoFailed;
  const metaLine = item.company ? `${item.role} · ${item.company}` : item.role;

  return (
    <article className="hover-gradient-border metallic-card-sweep relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 text-start shadow-[var(--card-shadow)] transition-[border-color,box-shadow] duration-200 hover:border-[var(--accent-secondary)] sm:p-7 dark:bg-[var(--bg-card)]/95">
      <div>
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] text-[var(--accent-secondary)]">
          <Quote className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
        <blockquote className="text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
          “{item.testimonialText}”
        </blockquote>
      </div>

      <div className="mt-6 flex items-center gap-3.5 border-t border-[var(--border-subtle)] pt-4">
        {showPhoto ? (
          <img
            src={item.photo}
            alt={item.clientName}
            loading="lazy"
            decoding="async"
            onError={() => setPhotoFailed(true)}
            className="h-11 w-11 shrink-0 rounded-full border border-[var(--border-strong)] object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-inset)] font-display text-sm font-bold text-[var(--accent-secondary)]"
          >
            {getInitials(item.clientName)}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold text-[var(--text-primary)] sm:text-base">
            {item.clientName}
          </p>
          <p className="truncate text-xs text-[var(--text-muted)]">{metaLine}</p>
        </div>
      </div>
    </article>
  );
}

export function TestimonialsSection() {
  const { lang, isRtl } = usePreferences();
  const copy = UI_COPY[lang].testimonials;
  const testimonials = getTestimonials(lang);
  const reduced = useReducedMotion();

  const [isDesktop, setIsDesktop] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const cardsPerSlide = isDesktop && testimonials.length > 1 ? 2 : 1;
  const totalSlides =
    testimonials.length > 0 ? Math.ceil(testimonials.length / cardsPerSlide) : 0;
  const safeSlide = totalSlides > 0 ? Math.min(activeSlide, totalSlides - 1) : 0;
  const visibleTestimonials = testimonials.slice(
    safeSlide * cardsPerSlide,
    safeSlide * cardsPerSlide + cardsPerSlide
  );

  const goToSlide = (nextIdx: number, direction: number) => {
    if (totalSlides <= 1) return;
    const normalized = (nextIdx + totalSlides) % totalSlides;
    setSlideDirection(direction);
    setActiveSlide(normalized);
  };

  const handleCarouselKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (totalSlides <= 1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(isRtl ? safeSlide - 1 : safeSlide + 1, isRtl ? -1 : 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(isRtl ? safeSlide + 1 : safeSlide - 1, isRtl ? 1 : -1);
    }
  };

  const [formOpen, setFormOpen] = useState(false);
  const [clientName, setClientName] = useState('');
  const [email, setEmail] = useState('');
  const [serviceOrProject, setServiceOrProject] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{
    clientName?: string;
    email?: string;
    serviceOrProject?: string;
    rating?: string;
    message?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [mailConfigured, setMailConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    if (!formOpen || mailConfigured !== null) return;
    let cancelled = false;
    fetch('/api/testimonials/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (!cancelled && data && typeof data.configured === 'boolean') {
          setMailConfigured(data.configured);
        }
      })
      .catch(() => {
        if (!cancelled) setMailConfigured(false);
      });
    return () => {
      cancelled = true;
    };
  }, [formOpen, mailConfigured]);

  const handleToggleForm = () => {
    setFormOpen((prev) => {
      const next = !prev;
      if (next) {
        setSubmitError(null);
      }
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmittedSuccess(false);

    const nextErrors: typeof errors = {};
    const trimmedName = clientName.trim();
    const trimmedEmail = email.trim();
    const trimmedTarget = serviceOrProject.trim();
    const trimmedMsg = message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      nextErrors.clientName = copy.errName;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = copy.errEmail;
    }
    if (trimmedTarget.length < 2 || trimmedTarget.length > 160) {
      nextErrors.serviceOrProject = copy.errServiceProject;
    }
    if (rating < 1 || rating > 5) {
      nextErrors.rating = copy.errRating;
    }
    if (trimmedMsg.length < 10 || trimmedMsg.length > 2000) {
      nextErrors.message = copy.errMessage;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: trimmedName,
          email: trimmedEmail,
          serviceOrProject: trimmedTarget,
          rating,
          message: trimmedMsg,
        }),
      });

      const payload = (await res.json().catch(() => null)) as {
        ok?: boolean;
        code?: string;
        error?: string;
        fieldErrors?: typeof errors;
      } | null;

      if (!res.ok || !payload?.ok) {
        if (payload?.code === 'EMAIL_SERVICE_NOT_CONFIGURED') {
          setMailConfigured(false);
        }
        if (payload?.fieldErrors) {
          setErrors(payload.fieldErrors);
        }
        setSubmitError(payload?.error || copy.errDeliveryFallback);
        return;
      }

      setSubmittedSuccess(true);
      setClientName('');
      setEmail('');
      setServiceOrProject('');
      setRating(0);
      setHoverRating(0);
      setMessage('');
    } catch {
      setSubmitError(copy.errDeliveryFallback);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="testimonials"
      className="scroll-mt-20 overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-section-main)] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-1 sm:mb-2 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <SectionHeading
              index={copy.index}
              label={copy.label}
              title={copy.title}
              subtitle={copy.subtitle}
            />
          </div>

          <div className="shrink-0 sm:mb-8">
            <MagneticWrap strength={0.16}>
              <button
                type="button"
                onClick={handleToggleForm}
                aria-expanded={formOpen}
                aria-controls="testimonial-submission-form"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--accent-strong)] px-5 py-2.5 text-xs font-semibold text-[#F5EEF0] shadow-[0_8px_22px_-8px_var(--accent-glow)] transition-colors duration-200 hover:bg-[var(--accent-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:text-sm"
              >
                {formOpen ? (
                  <>
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.closeFormBtn}</span>
                  </>
                ) : (
                  <>
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.leaveBtn}</span>
                  </>
                )}
              </button>
            </MagneticWrap>
          </div>
        </div>

        {formOpen && (
          <motion.div
            id="testimonial-submission-form"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mb-8 max-w-3xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-5 shadow-[0_18px_42px_-18px_var(--accent-glow)] sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-3.5">
              <div>
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                  {copy.formHeading}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                  {copy.formNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label={copy.closeFormBtn}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {mailConfigured === false && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-primary)]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <div>
                  <span className="mr-1.5 inline-block rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-amber-800 uppercase dark:text-amber-300">
                    {copy.pendingConfigBadge}
                  </span>
                  <span>{copy.pendingConfigNote}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="testimonial-name"
                    className="mb-1.5 block font-mono text-[11px] font-semibold text-[var(--accent-secondary)]"
                  >
                    {copy.nameLabel} *
                  </label>
                  <input
                    id="testimonial-name"
                    type="text"
                    value={clientName}
                    onChange={(e) => {
                      setClientName(e.target.value);
                      if (errors.clientName) {
                        setErrors((prev) => ({ ...prev, clientName: undefined }));
                      }
                    }}
                    placeholder={copy.namePlaceholder}
                    aria-invalid={!!errors.clientName}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-secondary)] focus:outline-none"
                  />
                  {errors.clientName && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.clientName}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="testimonial-email"
                    className="mb-1.5 block font-mono text-[11px] font-semibold text-[var(--text-muted)]"
                  >
                    {copy.emailLabel}
                  </label>
                  <input
                    id="testimonial-email"
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder={copy.emailPlaceholder}
                    aria-invalid={!!errors.email}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-secondary)] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="testimonial-service-project"
                    className="mb-1.5 block font-mono text-[11px] font-semibold text-[var(--accent-secondary)]"
                  >
                    {copy.serviceProjectLabel} *
                  </label>
                  <input
                    id="testimonial-service-project"
                    type="text"
                    maxLength={160}
                    value={serviceOrProject}
                    onChange={(e) => {
                      setServiceOrProject(e.target.value);
                      if (errors.serviceOrProject) {
                        setErrors((prev) => ({ ...prev, serviceOrProject: undefined }));
                      }
                    }}
                    placeholder={copy.serviceProjectPlaceholder}
                    aria-invalid={!!errors.serviceOrProject}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-secondary)] focus:outline-none"
                  />
                  {errors.serviceOrProject && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.serviceOrProject}</span>
                    </p>
                  )}
                </div>

                <div>
                  <span className="mb-1.5 block font-mono text-[11px] font-semibold text-[var(--accent-secondary)]">
                    {copy.ratingLabel} *
                  </span>
                  <div
                    role="radiogroup"
                    aria-label={copy.ratingLabel}
                    className="flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5"
                  >
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (hoverRating || rating);
                      return (
                        <button
                          key={star}
                          type="button"
                          role="radio"
                          aria-checked={rating === star}
                          aria-label={`${copy.ratingAriaPrefix} ${star} ${copy.ratingStarsSuffix}`}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => {
                            setRating(star);
                            if (errors.rating) setErrors((prev) => ({ ...prev, rating: undefined }));
                          }}
                          className="rounded-md p-1 transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
                        >
                          <Star
                            className={`h-5 w-5 transition-colors ${
                              active
                                ? 'fill-[var(--accent-secondary)] text-[var(--accent-secondary)]'
                                : 'text-[var(--text-subtle)]'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                    {rating > 0 && (
                      <span className="ms-auto font-mono text-xs font-semibold tabular-nums text-[var(--accent-secondary)]">
                        {rating}/5
                      </span>
                    )}
                  </div>
                  {errors.rating && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.rating}</span>
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="testimonial-message"
                  className="mb-1.5 block font-mono text-[11px] font-semibold text-[var(--accent-secondary)]"
                >
                  {copy.messageLabel} *
                </label>
                <textarea
                  id="testimonial-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  placeholder={copy.messagePlaceholder}
                  aria-invalid={!!errors.message}
                  className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-secondary)] focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.message}</span>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  disabled={submitting}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-2 text-xs font-semibold text-[var(--text-muted)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)] disabled:opacity-60"
                >
                  {copy.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[var(--accent-strong)] px-5 py-2 text-xs font-bold text-[#F5EEF0] shadow-[0_8px_22px_-8px_var(--accent-glow)] transition-colors hover:bg-[var(--accent-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] disabled:cursor-not-allowed disabled:opacity-65 sm:text-sm"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>{copy.submittingBtn}</span>
                    </>
                  ) : (
                    <>
                      <span>{copy.submitBtn}</span>
                      <Send className="h-3.5 w-3.5 rtl:scale-x-[-1]" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-rose-800 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              {submittedSuccess && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-primary)]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{copy.successTitle}</p>
                    <p className="mt-0.5 text-[var(--text-muted)]">{copy.successNote}</p>
                  </div>
                </div>
              )}
            </form>
          </motion.div>
        )}

        {testimonials.length > 0 ? (
          <ScrollKineticCard variant="editorial-card">
            <div
              role="region"
              aria-roledescription="carousel"
              aria-label={copy.title}
              tabIndex={totalSlides > 1 ? 0 : undefined}
              onKeyDown={handleCarouselKeyDown}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] focus-visible:rounded-2xl"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${lang}-${safeSlide}-${cardsPerSlide}`}
                  initial={
                    reduced
                      ? { opacity: 1 }
                      : {
                          opacity: 0,
                          x: slideDirection * (isRtl ? -24 : 24),
                        }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    reduced
                      ? { opacity: 1 }
                      : {
                          opacity: 0,
                          x: slideDirection * (isRtl ? 24 : -24),
                        }
                  }
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className={
                    cardsPerSlide === 2
                      ? 'grid gap-5 md:grid-cols-2'
                      : 'mx-auto max-w-2xl'
                  }
                >
                  {visibleTestimonials.map((item) => (
                    <TestimonialCard key={item.id} item={item} />
                  ))}
                </motion.div>
              </AnimatePresence>

              {totalSlides > 1 && (
                <div className="mt-6 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => goToSlide(safeSlide - 1, -1)}
                    aria-label={copy.prevSlideLabel}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
                  >
                    <ChevronLeft className="h-4.5 w-4.5 rtl:scale-x-[-1]" aria-hidden="true" />
                  </button>

                  <div className="flex items-center gap-2" role="tablist" aria-label={copy.title}>
                    {Array.from({ length: totalSlides }).map((_, idx) => {
                      const isActive = idx === safeSlide;
                      return (
                        <button
                          key={idx}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`${copy.slideIndicatorPrefix} ${idx + 1}`}
                          onClick={() => goToSlide(idx, idx > safeSlide ? 1 : -1)}
                          className={`h-2.5 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] ${
                            isActive
                              ? 'w-7 bg-[var(--accent-secondary)]'
                              : 'w-2.5 bg-[var(--border-strong)] hover:bg-[var(--accent-main)]'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => goToSlide(safeSlide + 1, 1)}
                    aria-label={copy.nextSlideLabel}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
                  >
                    <ChevronRight className="h-4.5 w-4.5 rtl:scale-x-[-1]" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </ScrollKineticCard>
        ) : (
          <ScrollKineticCard variant="editorial-card" className="mx-auto max-w-3xl">
            <div className="hover-gradient-border relative flex flex-col items-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-7 text-center shadow-[var(--card-shadow)] sm:rounded-3xl sm:p-10 dark:bg-[var(--bg-card)]/92">
              <motion.div
                initial={reduced ? undefined : { scale: 0.72, opacity: 0 }}
                whileInView={reduced ? undefined : { scale: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ type: 'spring', stiffness: 250, damping: 20, delay: 0.1 }}
                className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-inset)] text-[var(--accent-secondary)] shadow-[0_0_20px_-6px_var(--accent-glow)]"
              >
                <Quote className="h-5 w-5" aria-hidden="true" />
              </motion.div>
              <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
                {copy.comingSoonBadge}
              </span>
              <h3 className="mt-3 font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                {copy.comingSoonTitle}
              </h3>
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                {copy.comingSoonBody}
              </p>
            </div>
          </ScrollKineticCard>
        )}
      </div>
    </section>
  );
}

const RUNWAY_MARKERS = [
  { xLeft: 440, xRight: 760, y: 120, delay: 0 },
  { xLeft: 375, xRight: 825, y: 195, delay: 0.25 },
  { xLeft: 300, xRight: 900, y: 280, delay: 0.5 },
  { xLeft: 215, xRight: 985, y: 375, delay: 0.75 },
] as const;

function ContactLightField({ targetRef }: { targetRef: RefObject<HTMLElement | null> }) {
  const inView = useInView(targetRef, { amount: 0.08 });
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start 96%', 'end 88%'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const glowScale = useTransform(smoothScroll, [0, 1], [0.75, 1.18]);
  const glowOpacity = useTransform(smoothScroll, [0, 1], [0.25, 1]);
  const runwayProgress = useTransform(smoothScroll, [0.05, 0.9], [0, 1]);
  const arcPrimary = useTransform(smoothScroll, [0, 0.85], [0, 1]);
  const arcSecondary = useTransform(smoothScroll, [0.1, 1], [0, 1]);
  const parallaxDrift = useTransform(smoothScroll, [0, 1], [24, -14]);

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <motion.div
        style={{
          scale: glowScale,
          opacity: glowOpacity,
        }}
        className="absolute -bottom-24 left-1/2 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(226,184,200,0.28)_0%,rgba(196,181,253,0.18)_46%,transparent_76%)] blur-3xl will-change-transform dark:bg-[radial-gradient(ellipse_at_center,rgba(216,170,184,0.2)_0%,rgba(196,181,253,0.14)_46%,transparent_76%)]"
      />
      <motion.div
        style={{
          scale: glowScale,
          opacity: glowOpacity,
        }}
        className="pointer-events-none absolute top-[18%] left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,240,246,0.24)_0%,rgba(216,170,184,0.16)_38%,rgba(196,181,253,0.1)_60%,transparent_76%)] blur-2xl will-change-transform"
      />
      <motion.svg
        viewBox="0 0 1200 420"
        fill="none"
        preserveAspectRatio="none"
        style={{ y: parallaxDrift }}
        className="absolute inset-0 h-full w-full opacity-75 will-change-transform dark:opacity-80"
      >
        <defs>
          <linearGradient id="contact-arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--accent-secondary)" stopOpacity="0.65" />
            <stop offset="100%" stopColor="var(--accent-main)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="runway-edge-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-main)" stopOpacity="0.18" />
            <stop offset="60%" stopColor="var(--accent-secondary)" stopOpacity="0.58" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Converging Runway Approach Corridor */}
        <motion.path
          d="M 480 48 L 165 415"
          stroke="url(#runway-edge-grad)"
          strokeWidth="1.5"
          style={{ pathLength: runwayProgress }}
        />
        <motion.path
          d="M 720 48 L 1035 415"
          stroke="url(#runway-edge-grad)"
          strokeWidth="1.5"
          style={{ pathLength: runwayProgress }}
        />
        <motion.path
          d="M 600 44 L 600 416"
          stroke="var(--accent-secondary)"
          strokeOpacity="0.48"
          strokeWidth="1.4"
          strokeDasharray="10 12"
          style={{ pathLength: runwayProgress }}
        />

        {/* Progressive Approach Guidance Arcs */}
        <motion.path
          d="M 40 360 Q 600 180 1160 320"
          stroke="url(#contact-arc-grad)"
          strokeWidth="1.4"
          strokeDasharray="6 6"
          style={{ pathLength: arcPrimary }}
        />
        <motion.path
          d="M 140 80 Q 600 260 1080 95"
          stroke="url(#contact-arc-grad)"
          strokeWidth="1.15"
          style={{ pathLength: arcSecondary }}
        />

        {/* Subtle luminous focal convergence core at runway apex */}
        <motion.circle
          cx="600"
          cy="110"
          r="44"
          stroke="var(--lavender-accent)"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="4 6"
          animate={inView ? { scale: [0.94, 1.06, 0.94], opacity: [0.3, 0.72, 0.3] } : undefined}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '600px', originY: '110px' }}
        />
        <motion.circle
          cx="600"
          cy="110"
          r="5"
          fill="var(--accent-secondary)"
          animate={inView ? { scale: [0.9, 1.25, 0.9], opacity: [0.55, 0.95, 0.55] } : undefined}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '600px', originY: '110px' }}
        />

        {/* Sequentially Illuminated Runway Edge Marker Lights */}
        {RUNWAY_MARKERS.map((pair, idx) => (
          <g key={idx}>
            <motion.circle
              cx={pair.xLeft}
              cy={pair.y}
              r="3.2"
              fill="var(--accent-secondary)"
              animate={
                inView
                  ? { opacity: [0.22, 0.92, 0.22], scale: [0.85, 1.35, 0.85] }
                  : { opacity: 0.2 }
              }
              transition={{
                duration: 2.8,
                repeat: Infinity,
                delay: pair.delay,
                ease: 'easeInOut',
              }}
              style={{ originX: `${pair.xLeft}px`, originY: `${pair.y}px` }}
            />
            <motion.circle
              cx={pair.xRight}
              cy={pair.y}
              r="3.2"
              fill="var(--accent-secondary)"
              animate={
                inView
                  ? { opacity: [0.22, 0.92, 0.22], scale: [0.85, 1.35, 0.85] }
                  : { opacity: 0.2 }
              }
              transition={{
                duration: 2.8,
                repeat: Infinity,
                delay: pair.delay,
                ease: 'easeInOut',
              }}
              style={{ originX: `${pair.xRight}px`, originY: `${pair.y}px` }}
            />
          </g>
        ))}
      </motion.svg>
    </div>
  );
}

export function ContactAndFooter({
  selectedPlanRequest,
}: {
  selectedPlanRequest?: { subject: string; nonce: number } | null;
} = {}) {
  const { lang } = usePreferences();
  const copy = UI_COPY[lang].contact;
  const footerCopy = UI_COPY[lang].footer;
  const profile = getProfile(lang);
  const reduced = useReducedMotion();
  const contactRef = useRef<HTMLElement>(null);

  const [emailCopied, setEmailCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!selectedPlanRequest?.subject) return;
    setSubject(selectedPlanRequest.subject);
    setSubmittedDraft(null);
  }, [selectedPlanRequest]);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});
  const [submittedDraft, setSubmittedDraft] = useState<{
    name: string;
    email: string;
    subject: string;
    message: string;
    bodyText: string;
    mailtoHref: string;
  } | null>(null);
  const [draftCopied, setDraftCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deliveryStatus, setDeliveryStatus] = useState<'sent' | 'fallback' | null>(null);
  const [platformNotice, setPlatformNotice] = useState<string | null>(null);

  const buildDraftBody = () => {
    const labelName = lang === 'ar' ? 'الاسم' : 'Name';
    const labelEmail = lang === 'ar' ? 'البريد الإلكتروني' : 'Email';
    return `${labelName}: ${name.trim()}\n${labelEmail}: ${email.trim()}\n\n${message.trim()}`;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      setEmailCopied(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const nextErrors: typeof errors = {};
    if (name.trim().length < 2) nextErrors.name = copy.errName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = copy.errEmail;
    if (message.trim().length < 10) nextErrors.message = copy.errMessage;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmittedDraft(null);
      setDeliveryStatus(null);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setDeliveryStatus(null);
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const effectiveSubject = subject.trim() || `${copy.defaultSubjectPrefix} ${trimmedName}`;
    const trimmedMessage = message.trim();
    const bodyText = buildDraftBody();
    const mailtoHref = `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(effectiveSubject)}&body=${encodeURIComponent(bodyText)}`;

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: effectiveSubject,
          message: trimmedMessage,
        }),
      });
      const json = (await res.json().catch(() => null)) as { ok?: boolean } | null;

      if (res.ok && json?.ok) {
        setSubmittedDraft({
          name: trimmedName,
          email: trimmedEmail,
          subject: effectiveSubject,
          message: trimmedMessage,
          bodyText,
          mailtoHref,
        });
        setDeliveryStatus('sent');
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
        return;
      }
    } catch {
      // Fall back to mailto draft cleanly below
    } finally {
      setSubmitting(false);
    }

    setSubmittedDraft({
      name: trimmedName,
      email: trimmedEmail,
      subject: effectiveSubject,
      message: trimmedMessage,
      bodyText,
      mailtoHref,
    });
    setDeliveryStatus('fallback');
    window.location.href = mailtoHref;
  };

  return (
    <>
      <section
        ref={contactRef}
        id="contact"
        className="relative z-30 scroll-mt-20 overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-section-alt)] py-10 sm:py-14"
      >
        <ContactLightField targetRef={contactRef} />
        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            index={copy.index}
            label={copy.label}
            title={copy.title}
            subtitle={copy.subtitle}
          />

          <div className="grid items-stretch gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div
              data-cu-reveal="finale-card"
              style={{ '--cu-delay': '40ms' } as React.CSSProperties}
              className="flex flex-col justify-between gap-3.5"
            >
              <div className="hover-gradient-border rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--accent-secondary)]">
                      <Mail className="h-4.5 w-4.5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-semibold text-[var(--accent-secondary)] uppercase">
                        {copy.emailLabel}
                      </p>
                      <a
                        href={`mailto:${CONTACT_INFO.email}`}
                        dir="ltr"
                        className="block truncate text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-secondary)]"
                      >
                        {CONTACT_INFO.email}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label={copy.copyEmailAria}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]"
                  >
                    {emailCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                        <span>{copy.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                        <span>{copy.copy}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <a
                href={`tel:${CONTACT_INFO.phoneIntl}`}
                className="hover-gradient-border flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--accent-secondary)]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--accent-secondary)]">
                  <Phone className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-[10px] font-semibold text-[var(--accent-secondary)] uppercase">
                    {copy.phoneLabel}
                  </p>
                  <p dir="ltr" className="text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                    {CONTACT_INFO.phoneDisplay}
                  </p>
                </div>
              </a>

              <a
                href={CONTACT_INFO.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="hover-gradient-border flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--accent-secondary)]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--accent-secondary)]">
                    <MessageSquare className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] font-semibold text-[var(--accent-secondary)] uppercase">
                      {copy.whatsappLabel}
                    </p>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{copy.whatsappCta}</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-[var(--accent-secondary)] rtl:scale-x-[-1]" />
              </a>

              <a
                href={CONTACT_INFO.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover-gradient-border flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--accent-secondary)]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--accent-secondary)]">
                    <Linkedin className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] font-semibold text-[var(--accent-secondary)] uppercase">
                      {copy.linkedinLabel}
                    </p>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">samia-hassan17</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-[var(--accent-secondary)] rtl:scale-x-[-1]" />
              </a>

              <FreelancePlatformsPopover />
            </div>

            <div
              data-cu-reveal="finale-form"
              style={{ '--cu-delay': '110ms' } as React.CSSProperties}
              className="hover-gradient-border relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-[var(--card-shadow)] sm:p-6"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[var(--lavender-accent)]/60 to-transparent"
              />
              <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col gap-3.5 sm:gap-4">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
                  <div>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder={copy.nameLabel}
                      aria-label={copy.nameLabel}
                      aria-invalid={!!errors.name}
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-secondary)] focus:outline-none"
                    />
                    {errors.name && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <input
                      id="contact-email"
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder={copy.emailInputLabel}
                      aria-label={copy.emailInputLabel}
                      aria-invalid={!!errors.email}
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-secondary)] focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={copy.subjectLabel}
                    aria-label={copy.subjectLabel}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-secondary)] focus:outline-none"
                  />
                </div>

                <div className="flex flex-1 flex-col">
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder={copy.messageLabel}
                    aria-label={copy.messageLabel}
                    aria-invalid={!!errors.message}
                    className="min-h-[140px] w-full flex-1 resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-secondary)] focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.message}</span>
                    </p>
                  )}
                </div>

                <MagneticWrap strength={0.12} className="w-full">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-strong)] py-3 text-sm font-bold text-[#F5EEF0] shadow-[0_8px_24px_-8px_var(--accent-glow)] transition-all duration-200 hover:bg-[var(--accent-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? lang === 'ar'
                          ? 'جارٍ الإرسال...'
                          : 'Sending...'
                        : copy.submitBtn}
                    </span>
                    <Send className="h-4 w-4 rtl:scale-x-[-1]" aria-hidden="true" />
                  </button>
                </MagneticWrap>

                {submittedDraft && (
                  <div className="space-y-2.5 pt-1">
                    <div
                      role="status"
                      className="space-y-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3.5 py-3 text-xs leading-relaxed text-[var(--text-primary)]"
                    >
                      <div className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]"
                          aria-hidden="true"
                        />
                        <span>
                          {deliveryStatus === 'sent'
                            ? lang === 'ar'
                              ? 'تم إرسال رسالتك بنجاح إلى سامية حسن.'
                              : 'Your message has been delivered directly to Samia Hassan.'
                            : copy.successNote}
                        </span>
                      </div>

                      <div
                        data-testid="contact-submitted-summary"
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)]/75 px-3 py-2.5 text-[11px] leading-relaxed text-[var(--text-muted)]"
                      >
                        <p className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--accent-secondary)] uppercase">
                          {copy.submittedSummaryHeading}
                        </p>
                        <dl className="space-y-1">
                          <div className="flex flex-wrap gap-x-1.5">
                            <dt className="font-semibold text-[var(--text-primary)]">{copy.nameLabel}:</dt>
                            <dd>{submittedDraft.name}</dd>
                          </div>
                          <div className="flex flex-wrap gap-x-1.5">
                            <dt className="font-semibold text-[var(--text-primary)]">{copy.emailInputLabel}:</dt>
                            <dd dir="ltr">{submittedDraft.email}</dd>
                          </div>

                          <div className="flex flex-wrap gap-x-1.5">
                            <dt className="font-semibold text-[var(--text-primary)]">{copy.subjectLabel}:</dt>
                            <dd>{submittedDraft.subject}</dd>
                          </div>
                          <div className="pt-0.5">
                            <dt className="font-semibold text-[var(--text-primary)]">{copy.messageLabel}:</dt>
                            <dd className="whitespace-pre-wrap text-[var(--text-muted)]">{submittedDraft.message}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <a
                        href={submittedDraft.mailtoHref}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-secondary)] hover:underline"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.openMailDraftBtn}</span>
                      </a>

                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              `To: ${CONTACT_INFO.email}\nSubject: ${submittedDraft.subject}\n${submittedDraft.bodyText}`
                            );
                            setDraftCopied(true);
                            window.setTimeout(() => setDraftCopied(false), 2200);
                          } catch {
                            setDraftCopied(false);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-secondary)] hover:underline"
                      >
                        {draftCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{copy.copiedDraft}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{copy.copyDraftBtn}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-20 w-full border-t border-[var(--border-subtle)] bg-[var(--bg-band-deep)]/95 text-[var(--text-primary)] shadow-[0_-18px_48px_-24px_var(--accent-glow)] backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-3.5 pt-8 pb-6 sm:gap-8 sm:px-6 sm:pt-12 sm:pb-8 lg:px-8">
          <div className="grid grid-cols-3 items-center gap-2.5 sm:gap-6 lg:gap-12">
            <div className="flex min-w-0 flex-col items-start text-start">
              <span className="mb-1.5 font-mono text-[9px] font-bold tracking-wider text-[var(--accent-secondary)] uppercase sm:mb-3 sm:text-xs sm:tracking-widest md:text-sm">
                {lang === 'ar' ? 'لنتواصل معًا' : "LET'S CONNECT"}
              </span>
              <p className="max-w-sm text-[8.5px] leading-tight text-[var(--text-muted)] sm:text-xs sm:leading-relaxed md:text-sm">
                {footerCopy.connectPitch}
              </p>
            </div>

            <div className="-my-3 flex min-w-0 flex-col items-center justify-center text-center sm:-my-6 lg:-my-8">
              <motion.div
                whileHover={reduced ? undefined : { scale: 1.06, rotate: -4 }}
                transition={{ duration: 0.25 }}
                className="flex items-center justify-center"
              >
                <BrandLogo className="aspect-square w-full max-w-[132px] sm:h-48 sm:w-48 sm:max-w-none md:h-56 md:w-56 lg:h-64 lg:w-64 drop-shadow-[0_0_18px_var(--accent-glow)]" />
              </motion.div>
            </div>

            <div className="flex min-w-0 flex-col items-end text-end">
              <span className="mb-1.5 font-mono text-[9px] font-bold tracking-wider text-[var(--accent-main)] uppercase sm:mb-3 sm:text-xs sm:tracking-widest md:text-sm">
                {profile.whoIAmHeading}
                {lang === 'ar' ? '؟' : '?'}
              </span>
              <p className="max-w-sm text-[8.5px] leading-tight text-[var(--text-muted)] sm:text-xs sm:leading-relaxed md:text-sm">
                {footerCopy.brandSummary}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2.5 border-t border-[var(--border-subtle)] pt-5 sm:pt-6">
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              {FREELANCE_PLATFORMS.map((platform) => {
                const label = lang === 'ar' ? platform.nameAr : platform.nameEn;
                const cls = `group relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] ${platform.bgClass} shadow-[0_4px_14px_rgba(0,0,0,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-secondary)] hover:shadow-[0_6px_18px_-4px_var(--accent-glow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:h-10 sm:w-10`;
                const img = (
                  <img
                    src={platform.logo}
                    alt={label}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`h-full w-full ${platform.imgClass} transition-transform duration-200 group-hover:scale-105`}
                  />
                );
                return platform.profileUrl ? (
                  <a
                    key={platform.id}
                    href={platform.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className={cls}
                  >
                    {img}
                  </a>
                ) : (
                  <button
                    key={platform.id}
                    type="button"
                    aria-label={label}
                    title={label}
                    onClick={() => setPlatformNotice((prev) => (prev === label ? null : label))}
                    className={cls}
                  >
                    {img}
                  </button>
                );
              })}
            </div>

            {platformNotice && (
              <p role="status" className="text-center text-[11px] text-[var(--accent-secondary)]">
                {lang === 'ar'
                  ? `سيتم ربط حساب ${platformNotice} بالملف الشخصي فور إنشائه.`
                  : `${platformNotice} profile link will be linked once the account is live.`}
              </p>
            )}
          </div>

          <div className="flex items-center justify-center border-t border-[var(--border-subtle)] pt-5 sm:pt-6">
            <p className="text-center font-mono text-[11px] tracking-wide text-[var(--text-subtle)] sm:text-xs">
              {footerCopy.copyright}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
