import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BriefcaseBusiness, ChevronDown, ExternalLink } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';

interface FreelanceLinkItem {
  id: string;
  nameEn: string;
  nameAr: string;
  url: string;
  logo: string;
  bgClass: string;
  imgClass: string;
}

const FREELANCE_PLATFORM_LINKS: FreelanceLinkItem[] = [
  {
    id: 'mostaql',
    nameEn: 'Mostaql',
    nameAr: 'مستقل',
    url: 'https://mostaql.com/u/Samia_ALwarwary',
    logo: '/assets/aistudio/IMG_d01d80e9-866a-49b2-acb1-f7465900294e_4d0d42c5.png',
    bgClass: 'bg-[#3897d3]',
    imgClass: 'object-cover',
  },
  {
    id: 'nafezly',
    nameEn: 'Nafezly',
    nameAr: 'نفذلي',
    url: 'https://nafezly.com/u/Samia_Alwarwari',
    logo: '/assets/aistudio/IMG_ea8ea415-b7c7-42dd-890f-d01036c1c7db_ab1a161a.png',
    bgClass: 'bg-[#0098ff]',
    imgClass: 'object-contain p-0.5',
  },
  {
    id: 'khamsat',
    nameEn: 'Khamsat',
    nameAr: 'خمسات',
    url: 'https://khamsat.com/user/samia_alwarwari',
    logo: '/assets/aistudio/IMG_c07aa480-d77f-4f0d-ba4f-7ded3a33b5f0_a3bea29a.jpg',
    bgClass: 'bg-white',
    imgClass: 'object-contain p-0.5',
  },
  {
    id: 'kafiil',
    nameEn: 'Kafiil',
    nameAr: 'كفيل',
    url: '',
    logo: '/assets/kafiil_logo.svg',
    bgClass: 'bg-white',
    imgClass: 'object-contain p-1',
  },
];

export function FreelancePlatformsPopover() {
  const { lang } = usePreferences();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const labelTitle = lang === 'ar' ? 'منصات العمل الحر' : 'Freelance Platforms';
  const labelSubtitle =
    lang === 'ar' ? 'استعراض الحسابات الموثقة' : 'Explore freelance profiles';

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls="freelance-platforms-popover"
        aria-label={labelTitle}
        className="hover-gradient-border group flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-start transition-colors hover:border-[var(--accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
      >
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={reduced ? undefined : { scale: 1.09, rotate: -6 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--accent-secondary)] transition-[border-color,box-shadow] duration-200 group-hover:border-[var(--accent-secondary)] group-hover:shadow-[0_0_16px_-4px_var(--accent-glow)]"
          >
            <BriefcaseBusiness className="h-4.5 w-4.5" aria-hidden="true" />
          </motion.div>
          <div>
            <p className="font-mono text-[10px] font-semibold text-[var(--accent-secondary)] uppercase">
              {labelTitle}
            </p>
            <p className="text-sm font-semibold text-[var(--text-primary)]">{labelSubtitle}</p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--accent-secondary)] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="freelance-platforms-popover"
            role="menu"
            aria-label={labelTitle}
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: reduced ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-full start-0 z-40 mt-2 w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-2 shadow-[0_20px_48px_-14px_rgba(0,0,0,0.6),0_0_24px_-10px_var(--accent-glow)] sm:max-w-xs"
          >
            <div className="flex flex-col gap-1">
              {FREELANCE_PLATFORM_LINKS.map((platform) => {
                const name = lang === 'ar' ? platform.nameAr : platform.nameEn;
                const rowContent = (
                  <>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/15 ${platform.bgClass}`}
                      >
                        <img
                          src={platform.logo}
                          alt={name}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className={`h-full w-full ${platform.imgClass}`}
                        />
                      </span>
                      <span className="text-sm font-semibold text-[var(--text-primary)] group-hover/item:text-[var(--accent-secondary)]">
                        {name}
                      </span>
                    </div>
                    {platform.url ? (
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0 text-[var(--text-subtle)] transition-colors group-hover/item:text-[var(--accent-secondary)] rtl:scale-x-[-1]"
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="font-mono text-[10px] font-medium text-[var(--text-subtle)]">
                        {lang === 'ar' ? 'قريبًا' : 'Soon'}
                      </span>
                    )}
                  </>
                );

                return platform.url ? (
                  <a
                    key={platform.id}
                    role="menuitem"
                    href={platform.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="group/item flex items-center justify-between gap-3 rounded-xl border border-transparent px-2.5 py-2 transition-colors duration-150 hover:border-[var(--border-subtle)] hover:bg-[var(--bg-inset)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
                  >
                    {rowContent}
                  </a>
                ) : (
                  <div
                    key={platform.id}
                    role="menuitem"
                    aria-disabled="true"
                    className="flex items-center justify-between gap-3 rounded-xl border border-transparent px-2.5 py-2 opacity-70"
                  >
                    {rowContent}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
