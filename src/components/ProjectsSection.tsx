import { useEffect, useRef, useState } from 'react';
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
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Fuel,
  LayoutDashboard,
  LayoutGrid,
  Maximize2,
  MoveHorizontal,
  Plane,
  Radar,
} from 'lucide-react';
import { getProjects, UI_COPY } from '../data/portfolioData';
import { usePreferences } from '../context/PreferencesContext';
import type { Language, ProjectItem, ProjectTrack } from '../types/portfolio';
import {
  MagneticWrap,
  ParallaxMediaFrame,
  RippleSurface,
  ScrollKineticCard,
  SectionHeading,
  TechIcon,
  TiltCard3D,
  useInteractive3D,
} from './MotionPrimitives';
import { useScrollUniverse } from '../lib/scrollUniverse';
import { InteractiveProjectDashboard } from './InteractiveProjectDashboard';

function GitHubIcon({ className = 'h-3.5 w-3.5 shrink-0' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
    </svg>
  );
}

const RADAR_ORBIT = [
  { id: 'aircraft-fuel-stability', angleDeg: 270, radiusPct: 26, ringLabel: 'Aviation Core' },
  { id: 'airlines', angleDeg: 312, radiusPct: 58, ringLabel: 'Aviation Data' },
  { id: 'aerotrust', angleDeg: 348, radiusPct: 74, ringLabel: 'Digital Twin' },
  { id: 'smartdoc-ai', angleDeg: 20, radiusPct: 48, ringLabel: 'AI Systems' },
  { id: 'adult-census-income-prediction', angleDeg: 58, radiusPct: 76, ringLabel: 'ML & EDA' },
  { id: 'income-prediction', angleDeg: 95, radiusPct: 50, ringLabel: 'ML Core' },
  { id: 'dry-bean-dataset', angleDeg: 132, radiusPct: 78, ringLabel: 'Classification' },
  { id: 'retail-churn', angleDeg: 168, radiusPct: 54, ringLabel: 'ML Retention' },
  { id: 'online-retail-ii', angleDeg: 202, radiusPct: 76, ringLabel: 'Data EDA' },
  { id: 'home-credit-default-risk-eda', angleDeg: 234, radiusPct: 48, ringLabel: 'Feature Eng.' },
];

function IntelligenceRadar({
  projects,
  onSelectProject,
}: {
  projects: ProjectItem[];
  onSelectProject: (p: ProjectItem) => void;
}) {
  const { lang } = usePreferences();
  const copy = UI_COPY[lang].projects;
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { amount: 0.1 });
  const { reduced } = useInteractive3D();
  const [selectedId, setSelectedId] = useState(projects[0]?.id ?? 'aircraft-fuel-stability');
  const activeProject = projects.find((p) => p.id === selectedId) ?? projects[0] ?? null;

  if (!activeProject) return null;

  return (
    <div
      ref={containerRef}
      className="mb-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 p-5 shadow-[0_14px_38px_-18px_var(--accent-glow)] sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.12em] text-[var(--accent-secondary)] uppercase">
            <Radar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.radarPrompt}</span>
          </p>
          <h3 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
            {copy.radarTitle}
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)] sm:text-sm">{copy.radarSubtitle}</p>
        </div>
      </div>

      <div className="grid items-center gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative mx-auto w-full max-w-[340px]" dir="ltr">
          <svg viewBox="0 0 360 360" className="h-auto w-full overflow-visible" fill="none">
            <g>
              {[46, 86, 126, 154].map((r) => (
                <circle
                  key={r}
                  cx="180"
                  cy="180"
                  r={r}
                  stroke="var(--border-subtle)"
                  strokeDasharray={r === 154 ? '8 6' : '4 4'}
                />
              ))}
              <line x1="180" y1="26" x2="180" y2="334" stroke="var(--border-subtle)" />
              <line x1="26" y1="180" x2="334" y2="180" stroke="var(--border-subtle)" />
            </g>

            <text
              x="180"
              y="16"
              textAnchor="middle"
              fill="var(--accent-secondary)"
              fontSize="10"
              fontWeight="700"
              fontFamily="var(--font-mono)"
            >
              {copy.radarAxes[0]}
            </text>
            <text
              x="314"
              y="272"
              textAnchor="middle"
              fill="var(--accent-secondary)"
              fontSize="10"
              fontWeight="700"
              fontFamily="var(--font-mono)"
            >
              {copy.radarAxes[1]}
            </text>
            <text
              x="46"
              y="272"
              textAnchor="middle"
              fill="var(--accent-secondary)"
              fontSize="10"
              fontWeight="700"
              fontFamily="var(--font-mono)"
            >
              {copy.radarAxes[2]}
            </text>

            <circle
              cx="180"
              cy="180"
              r="18"
              fill="var(--bg-card)"
              stroke="var(--accent-secondary)"
              strokeWidth="1.5"
            />
            <circle cx="180" cy="180" r="5" fill="var(--accent-secondary)" />

            {projects.map((p, idx) => {
              const orbit = RADAR_ORBIT.find((o) => o.id === p.id) ?? {
                id: p.id,
                angleDeg: idx * 40,
                radiusPct: 60,
                ringLabel: p.initials,
              };
              const rad = (orbit.angleDeg * Math.PI) / 180;
              const dist = (orbit.radiusPct / 100) * 146;
              const cx = 180 + Math.cos(rad) * dist;
              const cy = 180 + Math.sin(rad) * dist;
              const isActive = p.id === activeProject.id;

              return (
                <g
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${p.title} (${p.category})`}
                  aria-pressed={isActive}
                  onClick={() => setSelectedId(p.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(p.id);
                    }
                  }}
                  style={{ pointerEvents: 'all' }}
                  className="cursor-pointer outline-none"
                >
                  <circle cx={cx} cy={cy} r="18" fill="transparent" />
                  {isActive && !reduced && inView && (
                    <motion.circle
                      cx={cx}
                      cy={cy}
                      r="16"
                      stroke="var(--accent-secondary)"
                      strokeWidth="1.2"
                      pointerEvents="none"
                      initial={{ scale: 0.7, opacity: 0.8 }}
                      animate={{ scale: 1.45, opacity: 0 }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                      style={{ originX: `${cx}px`, originY: `${cy}px`, pointerEvents: 'none' }}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isActive ? 15 : 12.5}
                    fill={isActive ? 'var(--accent-strong)' : 'var(--bg-card)'}
                    stroke={isActive ? 'var(--accent-secondary)' : 'var(--border-strong)'}
                    strokeWidth={isActive ? 1.8 : 1.1}
                  />
                  <text
                    x={cx}
                    y={cy + 3.5}
                    textAnchor="middle"
                    pointerEvents="none"
                    fill={isActive ? '#F5EEF0' : 'var(--text-primary)'}
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="var(--font-mono)"
                  >
                    {p.initials}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-[var(--accent-secondary)]">
                {activeProject.initials} · {activeProject.category}
              </span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {activeProject.status ?? copy.completedStatus}
              </span>
            </div>

            <h4 className="mt-2 font-display text-xl font-bold text-[var(--text-primary)]">
              {activeProject.title}
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
              {activeProject.summary}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[var(--accent-secondary)]">
              {activeProject.tags.map((t, i) => (
                <span key={t} className="inline-flex items-center gap-2">
                  <span>{t}</span>
                  {i < activeProject.tags.length - 1 && (
                    <span aria-hidden="true" className="text-[var(--accent-main)]">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={() => onSelectProject(activeProject)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent-strong)] px-4 py-2 text-xs font-semibold text-[#F5EEF0] transition-colors hover:bg-[var(--accent-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.radarOpenStudy}</span>
            </button>

            {activeProject.extras.githubUrl && (
              <a
                href={activeProject.extras.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]"
              >
                <GitHubIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{copy.viewOnGithub}</span>
                <ArrowUpRight className="h-3.5 w-3.5 rtl:scale-x-[-1]" aria-hidden="true" />
              </a>
            )}

            {activeProject.extras.driveUrl && (
              <a
                href={activeProject.extras.driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]"
              >
                <span>{copy.viewOnDrive}</span>
                <ExternalLink className="h-3.5 w-3.5 rtl:scale-x-[-1]" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectCover({
  project,
  featured = false,
}: {
  project: ProjectItem;
  featured?: boolean;
}) {
  const { lang } = usePreferences();
  const copy = UI_COPY[lang].projects;
  const isInProgress = !!project.status;
  const [imgFailed, setImgFailed] = useState(false);

  const src = project.extras.screenshots?.[0]?.src ?? project.coverImage;
  const alt = project.extras.screenshots?.[0]?.alt ?? project.coverAlt;

  if (src && !imgFailed) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#050406] ${
          featured ? 'aspect-[16/10]' : 'aspect-[16/9]'
        }`}
      >
        <div className="absolute inset-0">
          <ParallaxMediaFrame className="h-full w-full" roundedClass="rounded-xl">
            <img
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover saturate-[0.8] contrast-[1.05] transition-transform duration-500 will-change-transform group-hover:scale-[1.05]"
            />
          </ParallaxMediaFrame>
        </div>
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-[#050406]/94 via-[#050406]/36 to-[#A96F82]/18" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-10 inset-y-0 z-10 -translate-x-full bg-gradient-to-r from-transparent via-[rgba(245,238,240,0.14)] to-transparent opacity-0 transition-all duration-700 group-hover:translate-x-full group-hover:opacity-100"
        />
        <div className="absolute inset-x-4 bottom-3 z-20 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-bold text-[#F5EEF0]">{project.initials}</span>
            <span aria-hidden="true" className="text-[#A96F82]">
              ·
            </span>
            <span className="text-xs font-medium text-[#D8AAB8]">{project.category}</span>
          </div>
          {isInProgress ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D8AAB8]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{project.status}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5EEF0]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#A96F82]" aria-hidden="true" />
              <span>{copy.completedStatus}</span>
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex aspect-[16/9] w-full items-end justify-between overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-gradient-to-br from-[#130f16] to-[#050406] p-5">
      <div className="relative z-10 flex items-center gap-3.5">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#2d252b] bg-[#050406]/75 font-display text-xl font-bold tracking-tight text-[#F5EEF0]">
          {project.initials}
        </div>
        <p className="text-xs font-semibold text-[#D8AAB8]">{project.category}</p>
      </div>
      <div className="relative z-10 flex items-center gap-1.5 text-xs font-semibold">
        {isInProgress ? (
          <span className="inline-flex items-center gap-1.5 text-[#D8AAB8]">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{project.status}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[#F5EEF0]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#A96F82]" aria-hidden="true" />
            <span>{copy.completedStatus}</span>
          </span>
        )}
      </div>
    </div>
  );
}

function getStudyCurves(lang: Language) {
  if (lang === 'ar') {
    return [
      {
        id: 'cg',
        shortLabel: 'انزياح مركز الثقل',
        title: 'موضع مركز الثقل مقابل كتلة الوقود',
        yAxisLabel: 'مركز الثقل CG',
        path: 'M 24 26 C 95 36, 195 54, 296 76',
        markerAtFull: { cx: 24, cy: 26 },
        markerAtMid: { cx: 160, cy: 48 },
        markerAtEmpty: { cx: 296, cy: 76 },
        hasZeroCross: false,
        note: 'مسار مفاهيمي يوضح انزياح مركز الثقل عبر نطاق استهلاك الوقود المنمذج من 3,000 كجم إلى 0 كجم.',
      },
      {
        id: 'cma',
        shortLabel: 'الاتزان (Cmα)',
        title: 'الاتزان الطولي (Cmα) مقابل كتلة الوقود',
        yAxisLabel: 'ميل Cmα',
        path: 'M 24 82 C 110 74, 195 52, 296 22',
        markerAtFull: { cx: 24, cy: 82 },
        markerAtMid: { cx: 160, cy: 58 },
        markerAtEmpty: { cx: 296, cy: 22 },
        hasZeroCross: true,
        note: 'يوضح حساسية الاتزان الاستاتيكي الطولي (Cmα) واقترابه من خط الصفر وعبوره خلال احتراق الوقود.',
      },
      {
        id: 'trim',
        shortLabel: 'اتزان الدفة (5°)',
        title: 'انحراف الدفة مقابل كتلة الوقود',
        yAxisLabel: 'الانحراف δe',
        path: 'M 24 34 Q 160 66 296 80',
        markerAtFull: { cx: 24, cy: 34 },
        markerAtMid: { cx: 160, cy: 62 },
        markerAtEmpty: { cx: 296, cy: 80 },
        hasZeroCross: false,
        note: 'يتتبع تعويض انحراف الدفة المطلوب للحفاظ على الاتزان عند زاوية هجوم ثابتة تبلغ 5 درجات.',
      },
    ];
  }
  return [
    {
      id: 'cg',
      shortLabel: 'CG Shift',
      title: 'CG Position vs. Fuel Mass',
      yAxisLabel: 'CG Shift',
      path: 'M 24 26 C 95 36, 195 54, 296 76',
      markerAtFull: { cx: 24, cy: 26 },
      markerAtMid: { cx: 160, cy: 48 },
      markerAtEmpty: { cx: 296, cy: 76 },
      hasZeroCross: false,
      note: 'Conceptual trajectory illustrating CG shift across 3,000 kg → 0 kg modeled fuel burn.',
    },
    {
      id: 'cma',
      shortLabel: 'Stability (Cmα)',
      title: 'Longitudinal Stability (Cmα) vs. Fuel Mass',
      yAxisLabel: 'Cmα Slope',
      path: 'M 24 82 C 110 74, 195 52, 296 22',
      markerAtFull: { cx: 24, cy: 82 },
      markerAtMid: { cx: 160, cy: 58 },
      markerAtEmpty: { cx: 296, cy: 22 },
      hasZeroCross: true,
      note: 'Illustrates static stability sensitivity (Cmα) approaching and crossing the zero-stability line.',
    },
    {
      id: 'trim',
      shortLabel: 'Elevator Trim (5°)',
      title: 'Elevator Deflection vs. Fuel Mass',
      yAxisLabel: 'Deflection δe',
      path: 'M 24 34 Q 160 66 296 80',
      markerAtFull: { cx: 24, cy: 34 },
      markerAtMid: { cx: 160, cy: 62 },
      markerAtEmpty: { cx: 296, cy: 80 },
      hasZeroCross: false,
      note: 'Tracks modeled elevator trim deflection compensation required at a fixed 5° angle of attack.',
    },
  ];
}

function FeaturedAviationCard({
  project,
  onSelectProject,
}: {
  project: ProjectItem;
  onSelectProject: (p: ProjectItem) => void;
}) {
  const { lang } = usePreferences();
  const copy = UI_COPY[lang].projects;
  const curves = getStudyCurves(lang);
  const reduced = useReducedMotion();
  const [compIdx, setCompIdx] = useState(0);
  const [curveIdx, setCurveIdx] = useState(0);
  const [fuelPhase, setFuelPhase] = useState<'full' | 'mid' | 'empty'>('mid');
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 92%', 'end 24%'],
  });
  const smoothCard = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const cardRotateX = useTransform(smoothCard, [0, 0.45, 1], [5.5, 0, -2]);
  const cardScale = useTransform(smoothCard, [0, 0.45, 1], [0.955, 1, 0.99]);
  const flareX = useTransform(smoothCard, [0, 1], ['-20%', '115%']);

  const components = project.extras.components ?? [];
  const activeComp = components[compIdx] ?? null;
  const activeCurve = curves[curveIdx] ?? curves[0];
  const unit = lang === 'ar' ? 'كجم' : 'kg';
  const fuelVal = fuelPhase === 'full' ? `3,000 ${unit}` : fuelPhase === 'mid' ? `1,500 ${unit}` : `0 ${unit}`;
  const barWidth = fuelPhase === 'full' ? '100%' : fuelPhase === 'mid' ? '50%' : '4%';
  const marker =
    fuelPhase === 'full'
      ? activeCurve.markerAtFull
      : fuelPhase === 'mid'
        ? activeCurve.markerAtMid
        : activeCurve.markerAtEmpty;

  return (
    <div ref={cardRef}>
      <motion.article
        data-project-card="true"
        style={
          reduced
            ? undefined
            : {
                rotateX: cardRotateX,
                scale: cardScale,
                transformPerspective: 1200,
              }
        }
        className="hover-gradient-border metallic-card-sweep group relative mb-7 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-gradient-to-br from-[var(--bg-card)] via-[var(--bg-inset)] to-[var(--bg-deep)] p-5 shadow-[0_20px_48px_-18px_var(--accent-glow)] will-change-transform lg:p-6"
      >
        <div className="relative mb-5 flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-deep)]/85 px-3.5 py-2.5">
          {!reduced && (
            <motion.span
              aria-hidden="true"
              style={{ left: flareX }}
              className="pointer-events-none absolute top-0 h-[1.5px] w-32 -translate-x-1/2 bg-gradient-to-r from-transparent via-[var(--lavender-accent)] to-transparent opacity-80"
            />
          )}
          <div className="flex items-center gap-2.5 font-mono text-xs font-medium text-[var(--accent-secondary)]">
            <Plane className="h-4 w-4 text-[var(--accent-main)]" aria-hidden="true" />
            <span>{copy.flightHeader}</span>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            {copy.flightRange}
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-4">
            <ProjectCover project={project} featured />

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/75 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold tracking-[0.12em] text-[var(--accent-secondary)] uppercase">
                  {copy.studyCurvesHeading}
                </span>
                <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5">
                  {(['full', 'mid', 'empty'] as const).map((phase) => {
                    const label =
                      phase === 'full' ? `3,000 ${unit}` : phase === 'mid' ? `1,500 ${unit}` : `0 ${unit}`;
                    return (
                      <button
                        key={phase}
                        type="button"
                        aria-label={`${copy.fuelPhaseAria}: ${label}`}
                        onClick={() => setFuelPhase(phase)}
                        className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums transition-colors ${
                          fuelPhase === phase
                            ? 'bg-[var(--accent-strong)] text-[#F5EEF0]'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2.5">
                <Fuel className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-card)]">
                  <motion.div
                    animate={{ width: barWidth }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-[var(--accent-main)] to-[var(--accent-secondary)]"
                  />
                </div>
                <span className="w-16 text-end font-mono text-[11px] font-semibold tabular-nums text-[var(--text-primary)]">
                  {fuelVal}
                </span>
              </div>

              <div
                className="mt-3 flex flex-wrap gap-1.5"
                role="tablist"
                aria-label={copy.studyCurvesHeading}
              >
                {curves.map((curve, idx) => (
                  <button
                    key={curve.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === curveIdx}
                    onClick={() => setCurveIdx(idx)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      idx === curveIdx
                        ? 'border border-[var(--accent-secondary)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'border border-transparent bg-[var(--bg-card)]/70 text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {curve.shortLabel}
                  </button>
                ))}
              </div>

              <div className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
                <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[10px] text-[var(--text-muted)]">
                  <span>{activeCurve.yAxisLabel}</span>
                  <span className="text-end text-[var(--accent-secondary)]">{activeCurve.title}</span>
                </div>
                <svg viewBox="0 0 320 96" fill="none" className="h-24 w-full" aria-label={activeCurve.title}>
                  <line x1="20" y1="10" x2="20" y2="86" stroke="var(--accent-secondary)" strokeOpacity="0.3" />
                  <line x1="20" y1="86" x2="306" y2="86" stroke="var(--accent-secondary)" strokeOpacity="0.3" />
                  {activeCurve.hasZeroCross && (
                    <line
                      x1="20"
                      y1="48"
                      x2="306"
                      y2="48"
                      stroke="var(--accent-main)"
                      strokeOpacity="0.45"
                      strokeDasharray="3 3"
                    />
                  )}
                  <motion.path
                    key={activeCurve.id}
                    d={activeCurve.path}
                    stroke="var(--accent-secondary)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <motion.circle
                    animate={{ cx: marker.cx, cy: marker.cy }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    r="5"
                    fill="var(--text-primary)"
                    stroke="var(--accent-main)"
                    strokeWidth="2.2"
                  />
                </svg>
                <div className="flex items-center justify-between font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                  <span>3,000 {unit}</span>
                  <span>{copy.fuelBurnLabel}</span>
                  <span>0 {unit}</span>
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-[var(--text-muted)]">{activeCurve.note}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.12em] text-[var(--accent-secondary)] uppercase">
                {copy.featuredPrefix} · {project.extras.aircraftModels}
              </p>
              <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--accent-secondary)] sm:text-3xl">
                {project.title}
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                {project.summary}
              </p>

              {components.length > 0 && (
                <div className="mt-6">
                  <div
                    className="flex flex-wrap gap-2"
                    role="tablist"
                    aria-label={project.extras.componentsHeading ?? copy.defaultComponentsHeading}
                  >
                    {components.map((c, idx) => {
                      const active = idx === compIdx;
                      return (
                        <button
                          key={c.title}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setCompIdx(idx)}
                          className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] ${
                            active
                              ? 'bg-[var(--accent-strong)] text-[#F5EEF0]'
                              : 'border border-[var(--border-subtle)] bg-[var(--bg-main)]/65 text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {c.title}
                        </button>
                      );
                    })}
                  </div>

                  {activeComp && (
                    <motion.div
                      key={activeComp.title}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                      className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/75 p-4"
                    >
                      <ul className="list-disc space-y-1.5 ps-4 text-xs leading-relaxed text-[var(--text-muted)]">
                        {activeComp.points.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[var(--text-primary)]">
                {project.tags.map((t, i) => (
                  <span key={t} className="inline-flex items-center gap-1.5">
                    <span className="text-[var(--accent-secondary)]">
                      <TechIcon name={t} />
                    </span>
                    <span>{t}</span>
                    {i < project.tags.length - 1 && (
                      <span aria-hidden="true" className="ms-1 text-[var(--accent-main)]">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>

              <MagneticWrap>
                <RippleSurface className="rounded-lg">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--accent-strong)] px-4 py-2 text-xs font-semibold text-[#F5EEF0] transition-colors hover:bg-[var(--accent-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.openInteractiveStudy}</span>
                  </button>
                </RippleSurface>
              </MagneticWrap>
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

function ProjectCard({
  project,
  isExpanded,
  toggleExpand,
  onSelectProject,
}: {
  project: ProjectItem;
  isExpanded: boolean;
  toggleExpand: (id: string) => void;
  onSelectProject: (p: ProjectItem) => void;
}) {
  const { lang, isRtl } = usePreferences();
  const copy = UI_COPY[lang].projects;
  const reduced = useReducedMotion();
  const trackLabel = copy.tracks.find((t) => t.id === project.filterTrack)?.label ?? project.filterTrack;

  return (
    <TiltCard3D maxTilt={4.2}>
      <article
        data-project-card="true"
        dir={isRtl ? 'rtl' : 'ltr'}
        onClick={() => toggleExpand(project.id)}
        className={`hover-gradient-border metallic-card-sweep group flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-[var(--bg-card)] p-4 transition-[border-color,box-shadow] duration-200 hover:border-[var(--accent-secondary)] hover:shadow-[0_18px_42px_-14px_var(--accent-glow)] sm:p-5 ${
          isExpanded
            ? 'border-[var(--accent-secondary)] shadow-[0_18px_42px_-14px_var(--accent-glow)]'
            : 'border-[var(--border-subtle)]'
        }`}
      >
        <ProjectCover project={project} />
        <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--accent-secondary)] sm:text-xl">
          {project.title}
        </h3>
        <p className="mt-2 text-xs font-normal leading-relaxed text-[var(--text-muted)] sm:text-sm">
          {project.summary}
        </p>

        {project.outcome && (
          <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px]">
            <span className="font-semibold text-[var(--accent-secondary)]">{copy.outcomePrefix} </span>
            <span className="font-normal text-[var(--text-primary)]/90">{project.outcome}</span>
          </div>
        )}

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              key="expanded-details"
              id={`project-details-${project.id}`}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="mt-4 cursor-default space-y-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] p-3.5 text-xs leading-relaxed sm:p-4"
            >
              <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <LayoutDashboard
                    className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {lang === 'ar'
                      ? 'لوحة التحكم التفاعلية للمشروع'
                      : 'Interactive project dashboard'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[var(--accent-strong)] px-3.5 py-1.5 text-xs font-semibold text-[#F5EEF0] transition-colors hover:bg-[var(--accent-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
                >
                  <Maximize2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{copy.openInteractiveView}</span>
                </button>
              </section>

              <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)]/80 p-3.5">
                <h4 className="font-mono text-[10px] font-bold tracking-[0.1em] text-[var(--accent-secondary)] uppercase">
                  1. {copy.challengePrefix.replace(':', '')}
                </h4>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-muted)]">
                  {project.challenge}
                </p>
              </section>

              <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)]/80 p-3.5">
                <h4 className="font-mono text-[10px] font-bold tracking-[0.1em] text-[var(--accent-main)] uppercase">
                  2. {copy.actionDetailLabel}
                </h4>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-muted)]">
                  {project.action}
                </p>
                {project.actionSteps && project.actionSteps.length > 0 && (
                  <ul className="mt-2.5 list-disc space-y-1.5 ps-4 text-[12px] leading-relaxed text-[var(--text-muted)]">
                    {project.actionSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                )}
              </section>

              {project.result && (
                <section className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)]/95 p-3.5">
                  <h4 className="font-mono text-[10px] font-bold tracking-[0.1em] text-[var(--text-primary)] uppercase">
                    3. {copy.resultPrefix.replace(':', '')}
                  </h4>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-primary)]/90">
                    {project.result}
                  </p>
                </section>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-[11px]">
                <span className="text-[var(--text-muted)]">
                  <strong className="font-semibold text-[var(--text-primary)]">{copy.trackLabel} </strong>
                  {trackLabel}
                </span>
                {project.extras.dataset && (
                  <span className="text-[var(--text-muted)]">
                    <strong className="font-semibold text-[var(--text-primary)]">
                      {copy.datasetLabel}{' '}
                    </strong>
                    {project.extras.dataset}
                  </span>
                )}
                <span className="text-[var(--text-muted)]">
                  <strong className="font-semibold text-[var(--text-primary)]">
                    {copy.statusLabel}{' '}
                  </strong>
                  {project.status ?? copy.completedStatus}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-4 border-t border-[var(--border-subtle)] pt-3.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[var(--text-muted)]">
            {project.tags.map((t, i) => (
              <span key={t} className="inline-flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
                  <span className="text-[var(--accent-secondary)]">
                    <TechIcon name={t} />
                  </span>
                  <span>{t}</span>
                </span>
                {i < project.tags.length - 1 && (
                  <span aria-hidden="true" className="text-[var(--accent-main)]">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={`project-details-${project.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleExpand(project.id);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded text-sm font-semibold text-[var(--accent-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
              >
                <span>{isExpanded ? copy.hideDetails : copy.expandDetails}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${isExpanded ? 'rotate-180' : ''}`}
                />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectProject(project);
                }}
                className="inline-flex min-h-[38px] items-center gap-1 rounded text-xs font-medium text-[var(--text-muted)] transition-colors duration-150 hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.fullView}</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              {project.extras.githubUrl && (
                <a
                  href={project.extras.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-secondary)] transition-colors hover:border-[var(--accent-secondary)] hover:bg-[var(--accent-strong)] hover:text-[#F5EEF0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
                >
                  <GitHubIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>{copy.viewOnGithub}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 rtl:scale-x-[-1]" aria-hidden="true" />
                </a>
              )}
              {project.extras.driveUrl && (
                <a
                  href={project.extras.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-secondary)] transition-colors hover:border-[var(--accent-secondary)] hover:bg-[var(--accent-strong)] hover:text-[#F5EEF0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
                >
                  <span>{copy.viewOnDrive}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 rtl:scale-x-[-1]" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    </TiltCard3D>
  );
}

export function ProjectsSection({
  activeTrack,
  onTrackChange,
  onSelectProject,
}: {
  activeTrack?: ProjectTrack;
  onTrackChange?: (t: ProjectTrack) => void;
  onSelectProject: (p: ProjectItem) => void;
}) {
  const { lang, isRtl } = usePreferences();
  const projects = getProjects(lang);
  const copy = UI_COPY[lang].projects;
  const [internalTrack, setInternalTrack] = useState<ProjectTrack>('All');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [viewMode, setViewMode] = useState<'gallery' | 'grid'>('gallery');
  const [galleryIndex, setGalleryIndex] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const reduced = useReducedMotion();
  const { rescan } = useScrollUniverse();

  const currentTrack = activeTrack ?? internalTrack;
  const setTrack = (t: ProjectTrack) => {
    setInternalTrack(t);
    onTrackChange?.(t);
  };

  const filtered =
    currentTrack === 'All'
      ? projects
      : projects.filter((p) => p.filterTrack === currentTrack);

  const featuredAviation = filtered.find((p) => p.id === 'aircraft-fuel-stability');
  const restProjects = filtered.filter((p) => p.id !== 'aircraft-fuel-stability');

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    setGalleryIndex(0);
    if (scrollerRef.current) {
      scrollerRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    const raf = window.requestAnimationFrame(() => rescan());
    return () => window.cancelAnimationFrame(raf);
  }, [currentTrack, viewMode, rescan]);

  const scrollToSlide = (idx: number) => {
    const clamped = Math.max(0, Math.min(restProjects.length - 1, idx));
    setGalleryIndex(clamped);
    const scroller = scrollerRef.current;
    const card = cardRefs.current[clamped];
    if (!scroller || !card) return;
    const sRect = scroller.getBoundingClientRect();
    const cRect = card.getBoundingClientRect();
    const delta = cRect.left - sRect.left - (sRect.width - cRect.width) / 2;
    scroller.scrollBy({ left: delta, behavior: reduced ? 'auto' : 'smooth' });
  };

  const handleScrollSync = () => {
    const scroller = scrollerRef.current;
    if (!scroller || restProjects.length === 0) return;
    const center = scroller.getBoundingClientRect().left + scroller.getBoundingClientRect().width / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < restProjects.length; i += 1) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - center);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    setGalleryIndex(bestIdx);
  };

  return (
    <section
      id="projects"
      className="scroll-mt-20 overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-section-main)] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index={copy.index}
          label={copy.label}
          title={copy.title}
          subtitle={copy.subtitle}
        />

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label={copy.filterAria}
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1"
          >
            {copy.tracks.map((track) => {
              const active = currentTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTrack(track.id)}
                  className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--accent-strong)] text-[#F5EEF0]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {track.label}
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1">
            <button
              type="button"
              onClick={() => setViewMode('gallery')}
              aria-pressed={viewMode === 'gallery'}
              aria-label="Gallery view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                viewMode === 'gallery'
                  ? 'bg-[var(--accent-strong)] text-[#F5EEF0]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              aria-label="Grid view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[var(--accent-strong)] text-[#F5EEF0]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {currentTrack === 'All' && (
          <ScrollKineticCard variant="showcase-stage" className="mb-8">
            <IntelligenceRadar projects={projects} onSelectProject={onSelectProject} />
          </ScrollKineticCard>
        )}

        {featuredAviation && (
          <ScrollKineticCard variant="showcase-stage" delayMs={70} className="mb-7">
            <FeaturedAviationCard project={featuredAviation} onSelectProject={onSelectProject} />
          </ScrollKineticCard>
        )}

        {restProjects.length > 0 && viewMode === 'gallery' && (
          <div data-cu-reveal="showcase-stage" className="mt-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-xs text-[var(--text-muted)]">
                {copy.galleryTitlePrefix} · {restProjects.length} {copy.worksSuffix}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollToSlide(galleryIndex - 1)}
                  disabled={galleryIndex <= 0}
                  aria-label="Previous project"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] disabled:opacity-40"
                >
                  {isRtl ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                </button>
                <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  {galleryIndex + 1}/{restProjects.length}
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSlide(galleryIndex + 1)}
                  disabled={galleryIndex >= restProjects.length - 1}
                  aria-label="Next project"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] disabled:opacity-40"
                >
                  {isRtl ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="mb-3.5 h-[2px] w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
              <motion.div
                animate={{ width: `${((galleryIndex + 1) / Math.max(1, restProjects.length)) * 100}%` }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[var(--accent-main)] via-[var(--accent-secondary)] to-[var(--lavender-accent)]"
              />
            </div>

            <div
              ref={scrollerRef}
              onScroll={handleScrollSync}
              className="no-scrollbar flex snap-x snap-mandatory items-start gap-5 overflow-x-auto pb-2"
              style={{ perspective: '1200px' }}
            >
              {restProjects.map((project, idx) => (
                <div
                  key={project.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className="w-[88%] shrink-0 snap-center sm:w-[48%] lg:w-[46%]"
                >
                  <ProjectCard
                    project={project}
                    isExpanded={!!expanded[project.id]}
                    toggleExpand={toggleExpand}
                    onSelectProject={onSelectProject}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {restProjects.length > 0 && viewMode === 'grid' && (
          <div className="grid items-start gap-5 md:grid-cols-2" style={{ perspective: '1200px' }}>
            {restProjects.map((project, idx) => (
              <div
                key={project.id}
                data-cu-parallax={idx % 2 === 0 ? '-0.028' : '0.028'}
                className="h-full will-change-transform"
              >
                <ScrollKineticCard
                  variant={idx % 2 === 0 ? 'project-card-left' : 'project-card-right'}
                  delayMs={Math.min(idx * 75, 225)}
                  className="h-full"
                >
                  <ProjectCard
                    project={project}
                    isExpanded={!!expanded[project.id]}
                    toggleExpand={toggleExpand}
                    onSelectProject={onSelectProject}
                  />
                </ScrollKineticCard>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function ProjectDetailModal({
  project,
  onClose,
  onPrevProject,
  onNextProject,
  projectPosition,
}: {
  project: ProjectItem | null;
  onClose: () => void;
  onPrevProject?: () => void;
  onNextProject?: () => void;
  projectPosition?: string;
}) {
  useEffect(() => {
    if (!project) return;
    document.body.dataset.modalOpen = 'true';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      delete document.body.dataset.modalOpen;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[var(--modal-scrim)] p-3 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="flex w-full justify-center"
      >
        <InteractiveProjectDashboard
          key={project.id}
          project={project}
          onClose={onClose}
          onPrevProject={onPrevProject}
          onNextProject={onNextProject}
          projectPosition={projectPosition}
        />
      </motion.div>
    </div>
  );
}
