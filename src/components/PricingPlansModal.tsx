import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, BarChart3, Check, Cpu, Database, X } from 'lucide-react';
import { getPricingPlans, UI_COPY } from '../data/portfolioData';
import { usePreferences } from '../context/PreferencesContext';
import type { PricingPlanItem } from '../types/portfolio';
import { MagneticWrap, RippleSurface } from './MotionPrimitives';

const PLAN_ICONS: Record<PricingPlanItem['id'], typeof Database> = {
  'data-cleaning-eda': Database,
  'advanced-data-analysis': BarChart3,
  'machine-learning': Cpu,
};

function ModalPricingCard({
  plan,
  index,
  isRtl,
  reduced,
  onChoosePlan,
}: {
  plan: PricingPlanItem;
  index: number;
  isRtl: boolean;
  reduced: boolean;
  onChoosePlan: (subjectPrefill: string) => void;
}) {
  const Icon = PLAN_ICONS[plan.id];
  const isFeatured = !!plan.featured;

  return (
    <motion.article
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid={`pricing-card-${plan.id}`}
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.36, delay: reduced ? 0 : 0.06 + index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-5 backdrop-blur-xl transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 sm:p-6 ${
        index === 2
          ? 'md:col-span-2 md:mx-auto md:w-full md:max-w-md lg:col-span-1 lg:max-w-none'
          : ''
      } ${
        isFeatured
          ? 'border-[#D8AAB8]/45 bg-[linear-gradient(165deg,rgba(45,35,50,0.92)_0%,rgba(24,21,29,0.95)_55%,rgba(34,26,42,0.94)_100%)] shadow-[0_18px_48px_-16px_rgba(192,132,252,0.22),0_12px_32px_-16px_rgba(216,170,184,0.28)] hover:border-[#E7C6D1]/70'
          : 'border-[#F5EEF0]/14 bg-[linear-gradient(165deg,rgba(33,29,39,0.88)_0%,rgba(22,19,27,0.94)_100%)] shadow-[0_14px_34px_-18px_rgba(0,0,0,0.65)] hover:border-[#D8AAB8]/45 hover:shadow-[0_18px_42px_-18px_rgba(192,132,252,0.2)]'
      }`}
    >
      {/* Subtle Liquid Chrome & Electric Lavender rim line on highlighted package */}
      {isFeatured && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#E5D4F8] to-transparent opacity-85"
        />
      )}

      {/* Subtle corner rose + electric lavender aura */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-16 -end-16 h-40 w-40 rounded-full blur-2xl transition-opacity duration-300 ${
          isFeatured
            ? 'bg-[radial-gradient(circle,rgba(192,132,252,0.22)_0%,rgba(216,170,184,0.16)_45%,transparent_72%)] opacity-75 group-hover:opacity-100'
            : 'bg-[radial-gradient(circle,rgba(216,170,184,0.18)_0%,rgba(192,132,252,0.1)_45%,transparent_72%)] opacity-45 group-hover:opacity-80'
        }`}
      />

      <div className="relative z-10 flex flex-1 flex-col">
        {/* Clean typographic metadata header (no static pill capsules) */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-[#120f17]/80 transition-transform duration-200 group-hover:scale-105 ${
                isFeatured
                  ? 'border-[#D8AAB8]/45 text-[#E8C5D1] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                  : 'border-[#F5EEF0]/15 text-[#D8AAB8] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase">
              <span className="text-[#D8AAB8]">{plan.code}</span>
              {plan.pricingLabel && (
                <>
                  <span aria-hidden="true" className="text-[#C084FC]/70">
                    ·
                  </span>
                  <span className="text-[#D9B8FF]">{plan.pricingLabel}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <h3 className="mt-4 font-display text-lg font-bold leading-snug text-[#F5EEF0] sm:text-xl">
          {plan.title}
        </h3>

        <div className="mt-3 flex flex-wrap items-baseline gap-2 border-b border-[#F5EEF0]/12 pb-4">
          {plan.pricePrefix && (
            <span className="font-mono text-xs font-medium text-[#D2C3C9]">{plan.pricePrefix}</span>
          )}
          <span
            dir="ltr"
            className={`font-display text-3xl font-extrabold tracking-tight tabular-nums sm:text-[2.2rem] ${
              isFeatured
                ? 'bg-gradient-to-r from-[#F5EEF0] via-[#E8C5D1] to-[#DEC2FA] bg-clip-text text-transparent'
                : 'text-[#F5EEF0]'
            }`}
          >
            {plan.price}
          </span>
        </div>

        <ul className="mt-4 space-y-2.5">
          {plan.features.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-xs leading-relaxed text-[#D8CDD2] sm:text-[13px]"
            >
              <Check
                className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                  isFeatured ? 'text-[#D9B8FF]' : 'text-[#D8AAB8]'
                }`}
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10 mt-6 pt-2">
        <MagneticWrap strength={0.1} className="w-full">
          <RippleSurface className="w-full rounded-xl">
            <button
              type="button"
              onClick={() => onChoosePlan(plan.subjectPrefill)}
              data-testid={`pricing-cta-${plan.id}`}
              className={`group/btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B8FF] sm:text-sm ${
                isFeatured
                  ? 'bg-gradient-to-r from-[#925B6D] via-[#A96F82] to-[#8F5B9E] text-[#F5EEF0] shadow-[0_10px_26px_-8px_rgba(192,132,252,0.45)] hover:brightness-110'
                  : 'border border-[#F5EEF0]/22 bg-[#231e2b]/85 text-[#F5EEF0] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] hover:border-[#D8AAB8]/70 hover:bg-gradient-to-r hover:from-[#925B6D] hover:to-[#A96F82] hover:shadow-[0_10px_24px_-10px_rgba(216,170,184,0.45)]'
              }`}
            >
              <span>{plan.ctaLabel}</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 rtl:scale-x-[-1]"
                aria-hidden="true"
              />
            </button>
          </RippleSurface>
        </MagneticWrap>
      </div>
    </motion.article>
  );
}

export function PricingPlansModal({
  open,
  onClose,
  onSelectPlan,
}: {
  open: boolean;
  onClose: () => void;
  onSelectPlan: (subjectPrefill: string) => void;
}) {
  const { lang, isRtl } = usePreferences();
  const copy = UI_COPY[lang].pricing;
  const plans = getPricingPlans(lang);
  const reduced = !!useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const handleChoosePlan = (subjectPrefill: string) => {
    onSelectPlan(subjectPrefill);
    onClose();
    window.setTimeout(() => {
      const target = document.getElementById('contact');
      if (target) {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        window.history.replaceState(null, '', '#contact');
      }
    }, 80);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="pricing-modal-backdrop"
          data-testid="pricing-plans-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pricing-modal-title"
          dir={isRtl ? 'rtl' : 'ltr'}
          initial={reduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-[#0d0b12]/80 p-3 backdrop-blur-md sm:p-5"
        >
          <motion.div
            key="pricing-modal-panel"
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto overscroll-contain rounded-3xl border border-[#F5EEF0]/18 bg-[linear-gradient(155deg,rgba(28,24,34,0.95)_0%,rgba(20,18,25,0.96)_52%,rgba(29,22,36,0.95)_100%)] p-5 text-[#F5EEF0] shadow-[0_32px_88px_-18px_rgba(192,132,252,0.28),0_20px_60px_-20px_rgba(169,111,130,0.35),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl sm:p-7"
          >
            {/* Ambient Liquid Chrome top sheen + subtle Electric Lavender halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#F5EEF0]/65 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 start-1/3 h-48 w-72 rounded-full bg-[radial-gradient(circle,rgba(192,132,252,0.14)_0%,rgba(216,170,184,0.1)_48%,transparent_75%)] blur-2xl"
            />

            <div className="relative z-10">
              <div className="flex items-start justify-between gap-4 border-b border-[#F5EEF0]/12 pb-5">
                <div>
                  <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#D8AAB8] uppercase">
                    {copy.label}
                  </p>
                  <h2
                    id="pricing-modal-title"
                    className="mt-1.5 font-display text-2xl font-bold text-balance text-[#F5EEF0] sm:text-3xl"
                  >
                    {copy.title}
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#D2C3C9] sm:text-sm">
                    {copy.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  data-testid="pricing-modal-close-btn"
                  aria-label={copy.closeModal}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F5EEF0]/18 bg-[#25202e]/85 text-[#F5EEF0] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors hover:border-[#D9B8FF]/65 hover:bg-[#31283c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B8FF]"
                >
                  <X className="h-4.5 w-4.5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:items-stretch lg:gap-5">
                {plans.map((plan, idx) => (
                  <ModalPricingCard
                    key={plan.id}
                    plan={plan}
                    index={idx}
                    isRtl={isRtl}
                    reduced={reduced}
                    onChoosePlan={handleChoosePlan}
                  />
                ))}
              </div>

              <p className="mt-5 border-t border-[#F5EEF0]/10 pt-4 text-center text-xs leading-relaxed text-[#B9A9B1]">
                {copy.scopeFootnote}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
