import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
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
import { useScrollUniverse } from '../lib/scrollUniverse';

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

const AMBIENT_BLOOM_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ['python', 'data-analysis'],
  ['python', 'eda'],
  ['python', 'feature-eng'],
  ['python', 'preprocessing'],
  ['python', 'modeling'],
  ['python', 'evaluation'],
  ['python', 'sql-notebooks'],
  ['python', 'pandas-numpy'],
  ['python', 'matplotlib-seaborn'],
  ['python', 'sklearn'],
  ['python', 'fastapi'],
  ['data-analysis', 'eda'],
  ['eda', 'feature-eng'],
  ['feature-eng', 'preprocessing'],
  ['preprocessing', 'modeling'],
  ['modeling', 'evaluation'],
  ['sql-notebooks', 'pandas-numpy'],
  ['pandas-numpy', 'matplotlib-seaborn'],
  ['matplotlib-seaborn', 'sklearn'],
  ['sklearn', 'fastapi'],
];

function NeuralEdgeItem({
  from,
  to,
  idx,
  inView,
  bloomEntered,
  reduced,
}: {
  from: NeuralNode;
  to: NeuralNode;
  idx: number;
  inView: boolean;
  bloomEntered: boolean;
  reduced: boolean;
}) {
  const bothLeft = from.x < 300 && to.x < 300;
  const bothRight = from.x > 460 && to.x > 460;
  const cx = bothLeft
    ? Math.max(from.x, to.x) + 56
    : bothRight
      ? Math.min(from.x, to.x) - 56
      : (from.x + to.x) / 2;
  const cy = (from.y + to.y) / 2 + (from.y < 165 ? -14 : 14);
  const d = `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`;

  return (
    <g>
      <motion.path
        d={d}
        stroke="var(--accent-secondary)"
        strokeOpacity="0.92"
        strokeWidth="1.95"
        strokeLinecap="round"
        initial={reduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        animate={
          bloomEntered || reduced
            ? { pathLength: 1, opacity: 1 }
            : { pathLength: 0, opacity: 0 }
        }
        transition={{
          pathLength: { duration: reduced ? 0 : 0.48, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] },
          opacity: { duration: reduced ? 0 : 0.24, delay: idx * 0.04 },
        }}
      />
      {!reduced && inView && (
        <motion.circle
          r="2.9"
          fill="var(--lavender-accent)"
          initial={{ opacity: 0 }}
          animate={{
            cx: [from.x, cx, to.x],
            cy: [from.y, cy, to.y],
            opacity: [0, 0.98, 0],
          }}
          transition={{
            duration: 1.7,
            delay: (idx % 4) * 0.18,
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
  const bloomEntered = useInView(containerRef, { once: true, amount: 0.18 });
  const { scrollYProgress: graphScroll } = useScroll({
    target: sectionRef,
    offset: ['start 92%', 'end 18%'],
  });
  const scrollDraw = useSpring(graphScroll, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const coreGlowScale = useTransform(scrollDraw, [0, 0.5, 1], [0.58, 1.16, 0.94]);
  const coreGlowOpacity = useTransform(scrollDraw, [0, 0.45, 1], [0.25, 1, 0.72]);
  const innerRingRotate = useTransform(scrollDraw, [0, 1], [-24, 30]);
  const outerRingRotate = useTransform(scrollDraw, [0, 1], [22, -28]);
  const [selectedId, setSelectedId] = useState<string | null>('python');

  const selectedNode = selectedId
    ? NEURAL_NODES.find((n) => n.id === selectedId) ?? null
    : null;
  const highlightedSet = selectedNode
    ? new Set([selectedNode.id, ...selectedNode.connections])
    : null;

  const toggleNode = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const visibleEdges: Array<{ from: NeuralNode; to: NeuralNode; key: string }> = [];
  if (selectedNode) {
    for (const targetId of selectedNode.connections) {
      const target = NEURAL_NODES.find((n) => n.id === targetId);
      if (!target) continue;
      visibleEdges.push({
        from: selectedNode,
        to: target,
        key: `${selectedNode.id}--${target.id}`,
      });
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
          {lang === 'ar'
            ? 'اضغط على أي مهارة لعرض روابطها'
            : 'Click any node to reveal connections'}
        </span>
      </div>

      <div className="relative mt-4 hidden md:block" dir="ltr">
        <svg viewBox="0 0 760 330" fill="none" className="h-[310px] w-full overflow-visible">
          <defs>
            <radialGradient id="pythonCoreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--lavender-accent)" stopOpacity="0.34" />
              <stop offset="55%" stopColor="var(--accent-secondary)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--accent-main)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <motion.circle
            cx="380"
            cy="165"
            r="108"
            fill="url(#pythonCoreGlow)"
            style={
              reduced
                ? undefined
                : { scale: coreGlowScale, opacity: coreGlowOpacity, originX: '380px', originY: '165px' }
            }
          />

          {/* Progressive concentric neural bloom rings expanding and counter-rotating with scroll */}
          <motion.circle
            cx="380"
            cy="165"
            r="74"
            stroke="var(--lavender-accent)"
            strokeOpacity="0.24"
            strokeWidth="1.05"
            strokeDasharray="4 6"
            initial={reduced ? { opacity: 0.7, scale: 1 } : { opacity: 0, scale: 0.45 }}
            animate={bloomEntered || reduced ? { opacity: 0.75, scale: 1 } : { opacity: 0, scale: 0.45 }}
            transition={{ duration: reduced ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
            style={
              reduced
                ? { originX: '380px', originY: '165px' }
                : { rotate: innerRingRotate, originX: '380px', originY: '165px' }
            }
          />
          <motion.circle
            cx="380"
            cy="165"
            r="134"
            stroke="var(--accent-secondary)"
            strokeOpacity="0.18"
            strokeWidth="0.95"
            strokeDasharray="3 8"
            initial={reduced ? { opacity: 0.65, scale: 1 } : { opacity: 0, scale: 0.52 }}
            animate={bloomEntered || reduced ? { opacity: 0.7, scale: 1 } : { opacity: 0, scale: 0.52 }}
            transition={{ duration: reduced ? 0 : 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            style={
              reduced
                ? { originX: '380px', originY: '165px' }
                : { rotate: outerRingRotate, originX: '380px', originY: '165px' }
            }
          />

          {/* Ambient underlying lattice connecting nodes progressively as section blooms into view */}
          {AMBIENT_BLOOM_PAIRS.map(([fromId, toId], idx) => {
            const from = NEURAL_NODES.find((n) => n.id === fromId);
            const to = NEURAL_NODES.find((n) => n.id === toId);
            if (!from || !to) return null;
            const midX = (from.x + to.x) * 0.5;
            const midY = (from.y + to.y) * 0.5 + (from.y < 165 ? -10 : 10);
            const pathD = `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;
            return (
              <motion.path
                key={`lattice-${fromId}-${toId}`}
                d={pathD}
                stroke="var(--border-strong)"
                strokeOpacity="0.28"
                strokeWidth="0.95"
                strokeDasharray="3 5"
                initial={reduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                animate={
                  bloomEntered || reduced
                    ? { pathLength: 1, opacity: 1 }
                    : { pathLength: 0, opacity: 0 }
                }
                transition={{
                  pathLength: { duration: reduced ? 0 : 0.65, delay: 0.08 + idx * 0.028, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: reduced ? 0 : 0.35, delay: 0.08 + idx * 0.028 },
                }}
              />
            );
          })}

          {visibleEdges.map(({ from, to, key }, idx) => (
            <NeuralEdgeItem
              key={key}
              from={from}
              to={to}
              idx={idx}
              inView={inView}
              bloomEntered={bloomEntered}
              reduced={reduced}
            />
          ))}

          {NEURAL_NODES.map((node, idx) => {
            const isCore = node.group === 'core';
            const isSelected = node.id === selectedId;
            const isConnected = highlightedSet ? highlightedSet.has(node.id) : true;
            const lines = lang === 'ar' ? node.linesAr : node.linesEn;

            return (
              <motion.g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={lang === 'ar' ? node.labelAr : node.labelEn}
                aria-pressed={isSelected}
                onClick={() => toggleNode(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleNode(node.id);
                  }
                }}
                initial={reduced ? undefined : { opacity: 0, scale: 0.8 }}
                animate={
                  bloomEntered || reduced
                    ? { opacity: isConnected ? 1 : 0.48, scale: isSelected ? 1.04 : 1 }
                    : { opacity: 0, scale: 0.8 }
                }
                whileHover={reduced ? undefined : { scale: isSelected ? 1.05 : 1.03 }}
                transition={{
                  duration: 0.4,
                  delay: isCore ? 0.04 : Math.min(0.1 + idx * 0.032, 0.45),
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformOrigin: `${node.x}px ${node.y}px`, pointerEvents: 'all' }}
                className="cursor-pointer outline-none"
              >
                {!reduced && inView && isSelected && (
                  <motion.rect
                    x={node.x - node.rx - 4}
                    y={node.y - node.ry - 4}
                    width={(node.rx + 4) * 2}
                    height={(node.ry + 4) * 2}
                    rx={isCore ? 26 : 16}
                    stroke="var(--lavender-accent)"
                    strokeWidth="1.4"
                    fill="none"
                    pointerEvents="none"
                    initial={{ opacity: 0.55 }}
                    animate={{ opacity: [0.3, 0.85, 0.3] }}
                    transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
                <rect
                  x={node.x - node.rx}
                  y={node.y - node.ry}
                  width={node.rx * 2}
                  height={node.ry * 2}
                  rx={isCore ? 22 : 12}
                  fill={isCore || isSelected ? 'var(--accent-strong)' : 'var(--bg-card)'}
                  stroke={
                    isSelected
                      ? 'var(--lavender-accent)'
                      : highlightedSet && isConnected
                        ? 'var(--accent-secondary)'
                        : 'var(--border-strong)'
                  }
                  strokeWidth={isSelected || isCore ? 1.8 : 1.1}
                />
                {lines.length === 1 ? (
                  <text
                    x={node.x}
                    y={node.y + 3.5}
                    textAnchor="middle"
                    fill={isCore || isSelected ? '#F5EEF0' : 'var(--text-primary)'}
                    fontSize={isCore ? '13' : '10.5'}
                    fontWeight={isCore || isSelected ? '700' : '600'}
                    fontFamily="var(--font-sans)"
                  >
                    {lines[0]}
                  </text>
                ) : (
                  <text
                    x={node.x}
                    y={node.y - 3}
                    textAnchor="middle"
                    fill={isCore || isSelected ? '#F5EEF0' : 'var(--text-primary)'}
                    fontSize="9.8"
                    fontWeight={isSelected ? '700' : '600'}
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
          const isCurrent = node.id === selectedId;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => toggleNode(node.id)}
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
        {selectedNode ? (
          <>
            <p className="font-display text-sm font-bold text-[var(--text-primary)] sm:text-base">
              {lang === 'ar' ? selectedNode.labelAr : selectedNode.labelEn}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-mono text-[10px] font-semibold text-[var(--accent-secondary)] uppercase">
                {copy.neuralConnectedTools}
              </span>
              {selectedNode.linkedTools.map((tool, i) => (
                <span key={tool} className="inline-flex items-center gap-2 font-mono text-[11px] font-medium text-[var(--text-primary)]">
                  <span>{tool}</span>
                  {i < selectedNode.linkedTools.length - 1 && (
                    <span aria-hidden="true" className="text-[var(--accent-main)]">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="text-xs font-medium text-[var(--text-muted)] sm:text-sm">
            {lang === 'ar'
              ? 'اختر أي مهارة أو أداة من الشبكة أعلاه لإظهار خطوط الارتباط والتقنيات المتصلة بها.'
              : 'Select any skill or tool node above to reveal its connection lines and linked stack.'}
          </p>
        )}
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
  const { rescan } = useScrollUniverse();
  const { scrollYProgress: sectionScroll } = useScroll({
    target: sectionRef,
    offset: ['start 92%', 'center 42%'],
  });
  const stageSmooth = useSpring(sectionScroll, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const stageScale = useTransform(stageSmooth, [0, 1], [0.955, 1]);
  const stageRotateX = useTransform(stageSmooth, [0, 1], [4.5, 0]);

  const currentTab = activeTab ?? internalTab;
  const setTab = (next: SkillTabId) => {
    setInternalTab(next);
    onTabChange?.(next);
  };

  useEffect(() => {
    const id = window.requestAnimationFrame(() => rescan());
    return () => window.cancelAnimationFrame(id);
  }, [currentTab, rescan]);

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
      className="relative scroll-mt-20 overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-section-alt)] py-10 sm:py-14"
    >
      {/* Intelligent Network Ambient Constellation Backdrop */}
      <div
        aria-hidden="true"
        data-cu-parallax="-0.06"
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-75 will-change-transform"
      >
        <svg viewBox="0 0 1200 620" fill="none" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <g stroke="var(--lavender-accent)" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="4 6">
            <line x1="70" y1="110" x2="210" y2="190" />
            <line x1="210" y1="190" x2="120" y2="410" />
            <line x1="1010" y1="120" x2="1130" y2="260" />
            <line x1="1130" y1="260" x2="990" y2="470" />
            <line x1="210" y1="190" x2="1010" y2="120" strokeOpacity="0.11" />
          </g>
          {[
            { cx: 70, cy: 110, delay: '0s' },
            { cx: 210, cy: 190, delay: '0.8s' },
            { cx: 120, cy: 410, delay: '1.4s' },
            { cx: 1010, cy: 120, delay: '0.5s' },
            { cx: 1130, cy: 260, delay: '1.2s' },
            { cx: 990, cy: 470, delay: '1.8s' },
          ].map((node, i) => (
            <circle
              key={i}
              cx={node.cx}
              cy={node.cy}
              r="3.2"
              fill={i % 2 === 0 ? 'var(--lavender-accent)' : 'var(--accent-secondary)'}
              style={{ animationDelay: node.delay }}
              className="cu-network-pulse"
            />
          ))}
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index={copy.index}
          label={copy.label}
          title={copy.title}
          subtitle={copy.subtitle}
        />

        <div
          data-cu-reveal="editorial-line"
          style={{ '--cu-delay': '60ms' } as CSSProperties}
          className="mb-6 flex justify-start overflow-x-auto py-1 sm:justify-center"
        >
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

        <motion.div
          style={
            reduced
              ? undefined
              : { scale: stageScale, rotateX: stageRotateX, transformPerspective: 1200 }
          }
          className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-[var(--card-shadow)] will-change-transform sm:rounded-3xl sm:p-8 dark:bg-[var(--bg-card)]/92"
        >
          {!reduced && (
            <div
              aria-hidden="true"
              dir="ltr"
              className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
            >
              <span className="absolute inset-x-10 top-0 block h-[1.5px] bg-gradient-to-r from-transparent via-[var(--lavender-accent)]/60 via-50% to-transparent" />
            </div>
          )}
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
                  {softItems.map((item, idx) => {
                    const Icon = SOFT_SKILL_ICONS[item.id] ?? Sparkles;
                    const isSelected = selectedSoftId === item.id;
                    const isConnected = selectedSoft
                      ? selectedSoft.connectedIds.includes(item.id)
                      : false;
                    const isDimmed = !!selectedSoft && !isSelected && !isConnected;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-cu-reveal="network-node"
                        style={{ '--cu-delay': `${Math.min(idx * 50, 260)}ms` } as CSSProperties}
                        onClick={() =>
                          setSelectedSoftId((prev) => (prev === item.id ? null : item.id))
                        }
                        aria-pressed={isSelected}
                        className={`group flex flex-col items-center justify-center rounded-2xl border p-4 text-center transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:p-5 ${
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
                      </button>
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
                  <div
                    key={tool.id}
                    data-cu-reveal="network-node"
                    style={{ '--cu-delay': `${Math.min(idx * 45, 280)}ms` } as CSSProperties}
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
                  </div>
                ))}
              </div>
            )}

            {currentTab === 'languages' && (
              <div className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
                {languages.map((item, idx) => (
                  <div
                    key={item.name}
                    data-cu-reveal="network-node"
                    style={{ '--cu-delay': `${idx * 80}ms` } as CSSProperties}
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
                  </div>
                ))}
              </div>
            )}

            {currentTab === 'exploring' && (
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {exploring.map((track, idx) => (
                  <div
                    key={track.title}
                    data-cu-reveal="network-node"
                    style={{ '--cu-delay': `${idx * 70}ms` } as CSSProperties}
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
                  </div>
                ))}
              </div>
            )}
          </motion.div>
      </div>
    </section>
  );
}
