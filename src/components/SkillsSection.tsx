import { useRef, useState, type RefObject } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import {
  Clock,
  Compass,
  Earth,
  Lightbulb,
  MessageSquare,
  Puzzle,
  RefreshCw,
  SearchCheck,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  EXPLORING_TRACKS,
  SOFT_SKILLS_DATA,
  SPOKEN_LANGUAGES,
  TOOLS_LIST,
  UI_COPY,
} from '../data/portfolioData';
import { usePreferences } from '../context/PreferencesContext';
import type { SkillTabId } from '../types/portfolio';
import { SectionHeading, ToolGridIcon } from './MotionPrimitives';

interface NeuralNode {
  id: string;
  labelEn: string;
  labelAr: string;
  linesEn: string[];
  linesAr: string[];
  group: 'core' | 'ml' | 'tool';
  x: number;
  y: number;
  rx: number;
  ry: number;
  connections: string[];
  linkedTools: string[];
}

const NEURAL_NODES: NeuralNode[] = [
  {
    id: 'python',
    labelEn: 'Python Core',
    labelAr: 'نواة Python',
    linesEn: ['Python'],
    linesAr: ['Python'],
    group: 'core',
    x: 380,
    y: 165,
    rx: 56,
    ry: 24,
    connections: [
      'data-analysis',
      'eda',
      'feature-eng',
      'preprocessing',
      'modeling',
      'evaluation',
      'sql-notebooks',
      'pandas-numpy',
      'matplotlib-seaborn',
      'sklearn',
      'fastapi',
    ],
    linkedTools: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'FastAPI'],
  },
  {
    id: 'data-analysis',
    labelEn: 'Data Analysis',
    labelAr: 'تحليل البيانات',
    linesEn: ['Data Analysis'],
    linesAr: ['تحليل البيانات'],
    group: 'ml',
    x: 168,
    y: 34,
    rx: 78,
    ry: 17,
    connections: ['python', 'eda', 'preprocessing', 'pandas-numpy', 'sql-notebooks'],
    linkedTools: ['Pandas', 'NumPy', 'SQL', 'Jupyter Notebook'],
  },
  {
    id: 'eda',
    labelEn: 'Exploratory Data Analysis (EDA)',
    labelAr: 'تحليل البيانات الاستكشافي (EDA)',
    linesEn: ['Exploratory Data', 'Analysis (EDA)'],
    linesAr: ['التحليل الاستكشافي', '(EDA)'],
    group: 'ml',
    x: 124,
    y: 86,
    rx: 92,
    ry: 21,
    connections: ['python', 'data-analysis', 'matplotlib-seaborn', 'pandas-numpy'],
    linkedTools: ['Matplotlib', 'Seaborn', 'Pandas', 'Google Colab'],
  },
  {
    id: 'feature-eng',
    labelEn: 'Feature Engineering',
    labelAr: 'هندسة الخصائص (Feature Engineering)',
    linesEn: ['Feature Engineering'],
    linesAr: ['هندسة الخصائص'],
    group: 'ml',
    x: 112,
    y: 140,
    rx: 84,
    ry: 17,
    connections: ['python', 'preprocessing', 'modeling', 'pandas-numpy', 'sklearn'],
    linkedTools: ['Pandas', 'NumPy', 'Scikit-learn'],
  },
  {
    id: 'preprocessing',
    labelEn: 'Data Preprocessing',
    labelAr: 'تنظيف ومعالجة البيانات',
    linesEn: ['Data Preprocessing'],
    linesAr: ['تنظيف ومعالجة البيانات'],
    group: 'ml',
    x: 112,
    y: 194,
    rx: 84,
    ry: 17,
    connections: ['python', 'data-analysis', 'feature-eng', 'pandas-numpy'],
    linkedTools: ['Pandas', 'NumPy', 'Scikit-learn'],
  },
  {
    id: 'modeling',
    labelEn: 'Predictive Modeling',
    labelAr: 'النمذجة التنبؤية',
    linesEn: ['Predictive Modeling'],
    linesAr: ['النمذجة التنبؤية'],
    group: 'ml',
    x: 124,
    y: 248,
    rx: 84,
    ry: 17,
    connections: ['python', 'feature-eng', 'evaluation', 'sklearn'],
    linkedTools: ['Scikit-learn', 'Jupyter Notebook', 'Google Colab'],
  },
  {
    id: 'evaluation',
    labelEn: 'Model Evaluation',
    labelAr: 'تقييم النماذج',
    linesEn: ['Model Evaluation'],
    linesAr: ['تقييم النماذج'],
    group: 'ml',
    x: 168,
    y: 300,
    rx: 80,
    ry: 17,
    connections: ['python', 'modeling', 'sklearn', 'matplotlib-seaborn'],
    linkedTools: ['Scikit-learn', 'Matplotlib', 'Seaborn'],
  },
  {
    id: 'sql-notebooks',
    labelEn: 'SQL · Jupyter · Colab',
    labelAr: 'SQL · Jupyter · Colab',
    linesEn: ['SQL · Jupyter · Colab'],
    linesAr: ['SQL · Jupyter · Colab'],
    group: 'tool',
    x: 592,
    y: 46,
    rx: 82,
    ry: 17,
    connections: ['python', 'data-analysis', 'fastapi'],
    linkedTools: ['SQL', 'Jupyter Notebook', 'Google Colab', 'Visual Studio Code'],
  },
  {
    id: 'pandas-numpy',
    labelEn: 'Pandas & NumPy',
    labelAr: 'Pandas و NumPy',
    linesEn: ['Pandas & NumPy'],
    linesAr: ['Pandas و NumPy'],
    group: 'tool',
    x: 636,
    y: 106,
    rx: 80,
    ry: 17,
    connections: ['python', 'data-analysis', 'eda', 'preprocessing', 'feature-eng'],
    linkedTools: ['Pandas', 'NumPy'],
  },
  {
    id: 'matplotlib-seaborn',
    labelEn: 'Matplotlib & Seaborn',
    labelAr: 'Matplotlib و Seaborn',
    linesEn: ['Matplotlib & Seaborn'],
    linesAr: ['Matplotlib و Seaborn'],
    group: 'tool',
    x: 646,
    y: 166,
    rx: 84,
    ry: 17,
    connections: ['python', 'eda', 'evaluation'],
    linkedTools: ['Matplotlib', 'Seaborn'],
  },
  {
    id: 'sklearn',
    labelEn: 'Scikit-learn',
    labelAr: 'Scikit-learn',
    linesEn: ['Scikit-learn'],
    linesAr: ['Scikit-learn'],
    group: 'tool',
    x: 636,
    y: 226,
    rx: 74,
    ry: 17,
    connections: ['python', 'preprocessing', 'feature-eng', 'modeling', 'evaluation'],
    linkedTools: ['Scikit-learn'],
  },
  {
    id: 'fastapi',
    labelEn: 'FastAPI',
    labelAr: 'FastAPI',
    linesEn: ['FastAPI'],
    linesAr: ['FastAPI'],
    group: 'tool',
    x: 592,
    y: 286,
    rx: 68,
    ry: 17,
    connections: ['python', 'sql-notebooks'],
    linkedTools: ['FastAPI', 'Visual Studio Code'],
  },
];

function NeuralEdgeItem({
  from,
  to,
  idx,
  totalEdges,
  isHighlighted,
  scrollDraw,
  inView,
  reduced,
}: {
  from: NeuralNode;
  to: NeuralNode;
  idx: number;
  totalEdges: number;
  isHighlighted: boolean;
  scrollDraw: MotionValue<number>;
  inView: boolean;
  reduced: boolean;
}) {
  const cx = (from.x + to.x) / 2;
  const cy = (from.y + to.y) / 2 + (from.y < 165 ? -14 : 14);
  const d = `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`;
  const start = (idx / Math.max(1, totalEdges)) * 0.45;
  const end = Math.min(1, start + 0.55);
  const edgeLength = useTransform(scrollDraw, [start, end], [0, 1]);

  return (
    <g>
      <path
        d={d}
        stroke="var(--border-strong)"
        strokeOpacity="0.42"
        strokeWidth="0.85"
        strokeDasharray="3 5"
      />
      <motion.path
        d={d}
        stroke={isHighlighted ? 'var(--accent-secondary)' : 'var(--accent-main)'}
        strokeOpacity={isHighlighted ? 0.95 : 0.52}
        strokeWidth={isHighlighted ? 2.1 : 1.2}
        style={reduced ? undefined : { pathLength: edgeLength }}
        className="transition-[stroke,stroke-opacity,stroke-width] duration-200"
      />
      {!reduced && inView && isHighlighted && (
        <motion.circle
          r="2.8"
          fill="#F5EEF0"
          initial={{ opacity: 0 }}
          animate={{
            cx: [from.x, cx, to.x],
            cy: [from.y, cy, to.y],
            opacity: [0, 0.95, 0],
          }}
          transition={{
            duration: 1.9,
            delay: (idx % 4) * 0.22,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
    </g>
  );
}

function PythonNeuralGraph({ sectionRef }: { sectionRef: RefObject<HTMLElement | null> }) {
  const { lang } = usePreferences();
  const copy = UI_COPY[lang].skills;
  const reduced = !!useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { amount: 0.1 });
  const { scrollYProgress: graphScroll } = useScroll({
    target: sectionRef,
    offset: ['start 88%', 'center 48%'],
  });
  const scrollDraw = useSpring(graphScroll, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const coreGlowScale = useTransform(scrollDraw, [0, 1], [0.55, 1.08]);
  const coreGlowOpacity = useTransform(scrollDraw, [0, 1], [0.25, 1]);
  const [selectedId, setSelectedId] = useState('python');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const activeId = hoveredId ?? selectedId;
  const activeNode = NEURAL_NODES.find((n) => n.id === activeId) ?? NEURAL_NODES[0];
  const highlightedSet = new Set([activeNode.id, ...activeNode.connections]);

  const edges: Array<{ from: NeuralNode; to: NeuralNode; key: string }> = [];
  const seen = new Set<string>();
  for (const node of NEURAL_NODES) {
    for (const targetId of node.connections) {
      const target = NEURAL_NODES.find((n) => n.id === targetId);
      if (!target) continue;
      const key = [node.id, target.id].sort().join('--');
      if (!seen.has(key)) {
        seen.add(key);
        edges.push({ from: node, to: target, key });
      }
    }
  }

  return (
    <div
      ref={containerRef}
      className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-inset)]/85 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[var(--accent-secondary)] uppercase">
          {copy.neuralTitle}
        </p>
        <span className="font-mono text-[10px] font-medium text-[var(--accent-secondary)]">
          Python · {copy.tabs[0].label}
        </span>
      </div>

      <div className="relative mt-4 hidden md:block" dir="ltr">
        <svg viewBox="0 0 760 330" fill="none" className="h-[310px] w-full overflow-visible">
          <defs>
            <radialGradient id="pythonCoreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.34" />
              <stop offset="100%" stopColor="var(--accent-main)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <motion.circle
            cx="380"
            cy="165"
            r="96"
            fill="url(#pythonCoreGlow)"
            style={
              reduced
                ? undefined
                : { scale: coreGlowScale, opacity: coreGlowOpacity, originX: '380px', originY: '165px' }
            }
          />

          {edges.map(({ from, to, key }, idx) => (
            <NeuralEdgeItem
              key={key}
              from={from}
              to={to}
              idx={idx}
              totalEdges={edges.length}
              isHighlighted={from.id === activeId || to.id === activeId}
              scrollDraw={scrollDraw}
              inView={inView}
              reduced={reduced}
            />
          ))}

          {NEURAL_NODES.map((node, idx) => {
            const isCore = node.group === 'core';
            const isActive = node.id === activeId;
            const isConnected = highlightedSet.has(node.id);
            const lines = lang === 'ar' ? node.linesAr : node.linesEn;

            return (
              <motion.g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={lang === 'ar' ? node.labelAr : node.labelEn}
                aria-pressed={selectedId === node.id}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(node.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => setSelectedId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
                initial={reduced ? undefined : { opacity: 0, scale: 0.86 }}
                animate={{ opacity: isConnected ? 1 : 0.62, scale: isActive ? 1.03 : 1 }}
                transition={{
                  duration: 0.38,
                  delay: Math.min(idx * 0.025, 0.28),
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformOrigin: `${node.x}px ${node.y}px`, pointerEvents: 'all' }}
                className="cursor-pointer outline-none"
              >
                {!reduced && inView && isActive && (
                  <motion.rect
                    x={node.x - node.rx - 4}
                    y={node.y - node.ry - 4}
                    width={(node.rx + 4) * 2}
                    height={(node.ry + 4) * 2}
                    rx={isCore ? 26 : 16}
                    stroke="var(--accent-secondary)"
                    strokeWidth="1.2"
                    fill="none"
                    pointerEvents="none"
                    initial={{ opacity: 0.55 }}
                    animate={{ opacity: [0.22, 0.65, 0.22] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
                <rect
                  x={node.x - node.rx}
                  y={node.y - node.ry}
                  width={node.rx * 2}
                  height={node.ry * 2}
                  rx={isCore ? 22 : 12}
                  fill={isCore || isActive ? 'var(--accent-strong)' : 'var(--bg-card)'}
                  stroke={
                    isActive
                      ? 'var(--accent-secondary)'
                      : isConnected
                        ? 'var(--border-strong)'
                        : 'var(--border-subtle)'
                  }
                  strokeWidth={isActive || isCore ? 1.7 : 1}
                />
                {lines.length === 1 ? (
                  <text
                    x={node.x}
                    y={node.y + 3.5}
                    textAnchor="middle"
                    fill={isCore || isActive ? '#F5EEF0' : 'var(--text-primary)'}
                    fontSize={isCore ? '13' : '10.5'}
                    fontWeight={isCore || isActive ? '700' : '600'}
                    fontFamily="var(--font-sans)"
                  >
                    {lines[0]}
                  </text>
                ) : (
                  <text
                    x={node.x}
                    y={node.y - 3}
                    textAnchor="middle"
                    fill={isCore || isActive ? '#F5EEF0' : 'var(--text-primary)'}
                    fontSize="9.8"
                    fontWeight={isActive ? '700' : '600'}
                    fontFamily="var(--font-sans)"
                  >
                    <tspan x={node.x} dy="0">
                      {lines[0]}
                    </tspan>
                    <tspan x={node.x} dy="11.5">
                      {lines[1]}
                    </tspan>
                  </text>
                )}
              </motion.g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 md:hidden">
        {NEURAL_NODES.map((node) => {
          const isCurrent = node.id === activeId;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedId(node.id)}
              aria-pressed={isCurrent}
              className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                isCurrent
                  ? 'border-[var(--accent-secondary)] bg-[var(--accent-strong)] text-[#F5EEF0]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)]'
              }`}
            >
              {lang === 'ar' ? node.labelAr : node.labelEn}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)]/90 px-4 py-3">
        <p className="font-display text-sm font-bold text-[var(--text-primary)] sm:text-base">
          {lang === 'ar' ? activeNode.labelAr : activeNode.labelEn}
        </p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-mono text-[10px] font-semibold text-[var(--accent-secondary)] uppercase">
            {copy.neuralConnectedTools}
          </span>
          {activeNode.linkedTools.map((tool, i) => (
            <span key={tool} className="inline-flex items-center gap-2 font-mono text-[11px] font-medium text-[var(--text-primary)]">
              <span>{tool}</span>
              {i < activeNode.linkedTools.length - 1 && (
                <span aria-hidden="true" className="text-[var(--accent-main)]">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const SOFT_SKILL_ICONS: Record<string, LucideIcon> = {
  'problem-solving': Puzzle,
  'teamwork-collaboration': Users,
  communication: MessageSquare,
  'time-management': Clock,
  'continuous-learning': RefreshCw,
  adaptability: Lightbulb,
  'critical-thinking': SearchCheck,
};

export function SkillsSection({
  activeTab,
  onTabChange,
}: {
  activeTab?: SkillTabId;
  onTabChange?: (tab: SkillTabId) => void;
}) {
  const { lang } = usePreferences();
  const copy = UI_COPY[lang].skills;
  const softCopy = UI_COPY[lang].softSkills;
  const softItems = SOFT_SKILLS_DATA[lang];
  const languages = SPOKEN_LANGUAGES[lang];
  const exploring = EXPLORING_TRACKS[lang];

  const [internalTab, setInternalTab] = useState<SkillTabId>('ml-techniques');
  const [selectedSoftId, setSelectedSoftId] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 94%', 'start 40%'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 130, damping: 24, restDelta: 0.001 });
  const rx = useTransform(smoothScroll, [0, 1], [11, 0]);
  const sc = useTransform(smoothScroll, [0, 1], [0.93, 1]);
  const ty = useTransform(smoothScroll, [0, 1], [34, 0]);

  const currentTab = activeTab ?? internalTab;
  const setTab = (next: SkillTabId) => {
    setInternalTab(next);
    onTabChange?.(next);
  };

  const activeTabMeta = copy.tabs.find((t) => t.id === currentTab) ?? copy.tabs[0];
  const tabSummary =
    currentTab === 'ml-techniques'
      ? ''
      : currentTab === 'soft'
        ? copy.softSkillsSummary
        : currentTab === 'tools'
          ? copy.toolsSummary
          : currentTab === 'languages'
            ? copy.languagesSummary
            : copy.exploringSummary;

  const selectedSoft = selectedSoftId
    ? softItems.find((s) => s.id === selectedSoftId) ?? null
    : null;

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="scroll-mt-20 overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-section-alt)] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index={copy.index}
          label={copy.label}
          title={copy.title}
          subtitle={copy.subtitle}
        />

        <div className="mb-6 flex justify-start overflow-x-auto py-1 sm:justify-center">
          <div
            role="tablist"
            aria-label={copy.label}
            className="inline-flex items-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1.5 shadow-[var(--card-shadow)] sm:gap-1.5"
          >
            {copy.tabs.map((tab) => {
              const active = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(tab.id)}
                  className={`relative min-h-[36px] shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-[11px] font-semibold tracking-wide uppercase transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:px-4 sm:text-xs ${
                    active
                      ? 'text-[#F5EEF0]'
                      : 'text-[var(--text-muted)] hover:text-[var(--accent-secondary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="skillsMainTabActive"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-r from-[var(--accent-strong)] to-[var(--accent-main)] shadow-[0_0_20px_var(--accent-glow)]"
                    />
                  )}
                  <span className="pointer-events-none relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div id="soft-skills" className="scroll-mt-24" />

        <div ref={cardRef} style={{ perspective: '1200px' }}>
          <motion.div
            style={
              reduced
                ? undefined
                : { rotateX: rx, scale: sc, y: ty, transformOrigin: '50% 10%' }
            }
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-[var(--card-shadow)] will-change-transform sm:rounded-3xl sm:p-8 dark:bg-[var(--bg-card)]/92"
          >
            <div className="flex flex-col gap-2 border-b border-[var(--border-subtle)] pb-4 sm:pb-5">
              <div className="flex items-center justify-between gap-2.5 sm:gap-3">
                <h3 className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
                  {activeTabMeta.label}
                </h3>
                {currentTab === 'soft' && (
                  <span className="hidden font-mono text-[11px] font-medium text-[var(--accent-secondary)] sm:inline">
                    {selectedSoft ? softCopy.connectedNote : softCopy.hoverPrompt}
                  </span>
                )}
              </div>
              {tabSummary && (
                <p className="max-w-3xl text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                  {tabSummary}
                </p>
              )}
            </div>

            {currentTab === 'ml-techniques' && <PythonNeuralGraph sectionRef={sectionRef} />}

            {currentTab === 'soft' && (
              <>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
                  {softItems.map((item) => {
                    const Icon = SOFT_SKILL_ICONS[item.id] ?? Sparkles;
                    const isSelected = selectedSoftId === item.id;
                    const isConnected = selectedSoft
                      ? selectedSoft.connectedIds.includes(item.id)
                      : false;
                    const isDimmed = !!selectedSoft && !isSelected && !isConnected;

                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        whileHover={reduced ? undefined : { y: -2 }}
                        whileTap={reduced ? undefined : { scale: 0.98 }}
                        onClick={() =>
                          setSelectedSoftId((prev) => (prev === item.id ? null : item.id))
                        }
                        aria-pressed={isSelected}
                        className={`group flex flex-col items-center justify-center rounded-2xl border p-4 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:p-5 ${
                          isSelected
                            ? 'border-[var(--accent-secondary)] bg-[var(--bg-elevated)] shadow-[0_12px_30px_-12px_var(--accent-glow)]'
                            : isConnected
                              ? 'border-[var(--border-strong)] bg-[var(--bg-inset)] opacity-100 shadow-[0_8px_22px_-12px_var(--accent-glow)]'
                              : isDimmed
                                ? 'border-[var(--border-subtle)] bg-[var(--bg-inset)] opacity-45'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-secondary)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <div
                          className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--accent-secondary)] transition-transform duration-200 group-hover:scale-110 ${
                            isSelected ? 'shadow-[0_0_16px_-2px_var(--accent-glow)]' : ''
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <h4 className="font-display text-xs font-bold leading-snug text-[var(--text-primary)] sm:text-sm">
                          {item.title}
                        </h4>
                        <span className="mt-1.5 font-mono text-[10px] font-medium text-[var(--accent-secondary)]">
                          {softCopy.clusterNames[item.cluster]}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {selectedSoft && (
                  <motion.div
                    key={selectedSoft.id}
                    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-inset)] px-4 py-3"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {selectedSoft.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">
                        {selectedSoft.description}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--accent-secondary)]">
                      {selectedSoft.contextTag}
                    </span>
                  </motion.div>
                )}
              </>
            )}

            {currentTab === 'tools' && (
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-4">
                {TOOLS_LIST.map((tool, idx) => (
                  <motion.div
                    key={tool.id}
                    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.36, delay: idx * 0.035, ease: [0.16, 1, 0.3, 1] }}
                    className="group relative flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-secondary)] hover:bg-[var(--bg-elevated)] hover:shadow-[0_10px_28px_-12px_var(--accent-glow)] sm:p-5"
                  >
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--accent-secondary)] shadow-[0_0_14px_-4px_var(--accent-glow)] transition-transform duration-200 group-hover:scale-110">
                      <ToolGridIcon toolId={tool.id} />
                    </div>
                    <span className="text-xs font-semibold leading-snug text-[var(--text-primary)] sm:text-sm">
                      {tool.name}
                    </span>
                    <span className="mt-1 font-mono text-[10px] font-medium text-[var(--accent-secondary)]">
                      {tool.category}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}

            {currentTab === 'languages' && (
              <div className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
                {languages.map((item, idx) => (
                  <motion.div
                    key={item.name}
                    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.38, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
                    className="group flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-6 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-secondary)] hover:bg-[var(--bg-elevated)] hover:shadow-[0_10px_28px_-12px_var(--accent-glow)]"
                  >
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--accent-secondary)] shadow-[0_0_14px_-4px_var(--accent-glow)] transition-transform duration-200 group-hover:scale-110">
                      <Earth className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h4 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
                      {item.name}
                    </h4>
                    <span className="mt-1.5 font-mono text-xs font-semibold text-[var(--accent-secondary)]">
                      {item.level}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}

            {currentTab === 'exploring' && (
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {exploring.map((track, idx) => (
                  <motion.div
                    key={track.title}
                    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.38, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    className="group flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-secondary)] hover:bg-[var(--bg-elevated)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--accent-secondary)]">
                        <Compass className="h-4.5 w-4.5" aria-hidden="true" />
                      </div>
                      <span className="font-mono text-[10px] font-semibold text-[var(--accent-secondary)]">
                        {track.tag}
                      </span>
                    </div>
                    <h4 className="mt-3.5 font-display text-sm font-bold text-[var(--text-primary)] sm:text-base">
                      {track.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                      {track.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
