import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Link2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import type { Language, ProjectItem } from '../types/portfolio';
import { TechIcon } from './MotionPrimitives';
import { ProjectNumericSandbox } from './ProjectNumericSandbox';
import { BeforeAfterCompare } from './BeforeAfterCompare';

type TabId = 'overview' | 'sandbox' | 'workflow' | 'architecture';

const ROSE = 'var(--accent-secondary)';
const ROSE_MID = '#a96f82';
const ROSE_DEEP = '#7b3f54';
const LAVENDER = 'var(--lavender-accent)';
const MUTED_AXIS = '#a799a0';
const GRID_STROKE = 'var(--border-subtle)';

interface Hotspot {
  x: number;
  y: number;
}

interface ExplainerStory {
  image: string;
  hotspots: [Hotspot, Hotspot, Hotspot];
  en: {
    heading: string;
    caption: string;
    steps: [
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string },
    ];
  };
  ar: {
    heading: string;
    caption: string;
    steps: [
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string },
    ];
  };
}

const EXPLAINER_STORIES: Record<string, ExplainerStory> = {
  aerotrust: {
    image: '/assets/scene_aerotrust_1797979716384.webp',
    hotspots: [
      { x: 28, y: 43 },
      { x: 56, y: 74 },
      { x: 80, y: 43 },
    ],
    en: {
      heading: 'How it works at a glance',
      caption: 'Select any numbered point to explore how aircraft signals compare against a digital twin.',
      steps: [
        { title: 'Aircraft & Sensors', desc: 'JSBSim simulates flight motion and live-style sensor readings.' },
        { title: 'Digital Twin Stream', desc: 'Reference twin mirrors expected healthy aircraft behavior.' },
        { title: 'Fault Highlighting', desc: 'ML isolates drift, spikes, or stuck sensor anomalies.' },
      ],
    },
    ar: {
      heading: 'فكرة المشروع في لمحة',
      caption: 'اختر أي نقطة مرقّمة على الصورة لمعرفة كيف تُقارَن بيانات الطائرة بالتوأم الرقمي.',
      steps: [
        { title: 'الطائرة والمستشعرات', desc: 'محاكاة JSBSim لحركة الطائرة وقراءات الحساسات.' },
        { title: 'التوأم الرقمي', desc: 'نموذج مرجعي يعكس السلوك الطبيعي المتوقع للطائرة.' },
        { title: 'كشف الأعطال', desc: 'رصد الانحراف أو القفزات أو القراءات الثابتة.' },
      ],
    },
  },
  'aircraft-fuel-stability': {
    image: '/assets/scene_fuel_stability_1797979716060.webp',
    hotspots: [
      { x: 37, y: 49 },
      { x: 50, y: 55 },
      { x: 86, y: 29 },
    ],
    en: {
      heading: 'How it works at a glance',
      caption: 'Select any point to trace how fuel burn shifts the center of gravity and tail trim.',
      steps: [
        { title: 'Fuel Consumption', desc: 'Tank mass drops from full (3,000 kg) to empty (0 kg).' },
        { title: 'CG Shift', desc: 'Center of gravity moves along the fuselage fulcrum axis.' },
        { title: 'Trim Balance', desc: 'Tail elevator compensates to hold steady flight at 5° AoA.' },
      ],
    },
    ar: {
      heading: 'فكرة المشروع في لمحة',
      caption: 'اختر أي نقطة على الصورة لتتبع تأثير استهلاك الوقود على مركز الثقل واتزان الذيل.',
      steps: [
        { title: 'استهلاك الوقود', desc: 'انخفاض كتلة الوقود تدريجيًا من 3,000 كجم حتى الصفر.' },
        { title: 'إزاحة مركز الثقل', desc: 'تحرّك نقطة الاتزان على محور جسم الطائرة.' },
        { title: 'تعويض الاتزان', desc: 'تعديل انحراف المصعد عند زاوية هجوم 5 درجات.' },
      ],
    },
  },
  'home-credit-default-risk-eda': {
    image: '/assets/scene_home_credit_1797979718214.webp',
    hotspots: [
      { x: 21, y: 50 },
      { x: 48, y: 59 },
      { x: 80, y: 45 },
    ],
    en: {
      heading: 'How it works at a glance',
      caption: 'Select any point to see how raw loan records expose the 8.07% default imbalance.',
      steps: [
        { title: 'Raw Loan Tables', desc: 'Hidden "XNA" gaps and anomalous 365243 date values.' },
        { title: 'Feature Engineering', desc: 'Converted days to years and added binary indicator flags.' },
        { title: 'Risk Imbalance EDA', desc: 'Explored ~8.07% default rate and EXT_SOURCE relationships.' },
      ],
    },
    ar: {
      heading: 'فكرة المشروع في لمحة',
      caption: 'اختر أي نقطة على الصورة لفهم كيف تكشف سجلات القروض نسبة التعثر (8.07%).',
      steps: [
        { title: 'البيانات الخام', desc: 'قيم مفقودة مخفية (XNA) وشذوذ 365243.' },
        { title: 'هندسة الخصائص', desc: 'تحويل الأيام لسنوات وإنشاء مؤشرات ثنائية.' },
        { title: 'تحليل عدم التوازن', desc: 'فحص نسبة التعثر ~8.07% وعلاقات EXT_SOURCE.' },
      ],
    },
  },
  'smartdoc-ai': {
    image: '/assets/scene_smartdoc_ai_dark_1797979758116.webp',
    hotspots: [
      { x: 23, y: 65 },
      { x: 50, y: 47 },
      { x: 76, y: 44 },
    ],
    en: {
      heading: 'How it works at a glance',
      caption: 'Select any point to follow documents from upload through Gemini sorting and safe lookup.',
      steps: [
        { title: 'Upload & Storage', desc: 'FastAPI receives text files and persists them in SQLite.' },
        { title: 'Gemini Analysis', desc: 'Produces summaries, key points, and folder categories.' },
        { title: 'Read-Only Agent', desc: 'Searches and retrieves documents without modifying them.' },
      ],
    },
    ar: {
      heading: 'فكرة المشروع في لمحة',
      caption: 'اختر أي نقطة لتتبع المستندات من لحظة الرفع وحتى التصنيف والبحث الآمن.',
      steps: [
        { title: 'الرفع والتخزين', desc: 'استقبال الملفات عبر FastAPI وحفظها في SQLite.' },
        { title: 'تحليل Gemini', desc: 'تلخيص واستخراج نقاط وتصنيف تلقائي للمحتوى.' },
        { title: 'وكيل القراءة فقط', desc: 'بحث واسترجاع آمن دون تعديل الملفات الأصلية.' },
      ],
    },
  },
  'retail-churn': {
    image: '/assets/scene_retail_churn_dark_1797979758020.webp',
    hotspots: [
      { x: 43, y: 35 },
      { x: 64, y: 61 },
      { x: 16, y: 44 },
    ],
    en: {
      heading: 'How it works at a glance',
      caption: 'Select any point to compare steady customer cadence against growing churn gaps.',
      steps: [
        { title: 'Active Rhythm', desc: 'Consistent purchases across recurring time windows.' },
        { title: 'Growing Gaps', desc: 'Widening silence gaps signal declining buyer engagement.' },
        { title: 'Churn Classification', desc: 'Tracks silence duration to separate retained vs. at-risk.' },
      ],
    },
    ar: {
      heading: 'فكرة المشروع في لمحة',
      caption: 'اختر أي نقطة لمقارنة وتيرة الشراء المستمرة مع فجوات الصمت المنذرة بالانسحاب.',
      steps: [
        { title: 'وتيرة نشطة', desc: 'طلبات متكررة ومنتظمة عبر الفترات الزمنية.' },
        { title: 'فجوات صمت', desc: 'تباطؤ التفاعل وتباعد الفواتير يرفع خطر الخروج.' },
        { title: 'التصنيف الزمني', desc: 'قياس مدة التوقف للتمييز بين المستمر والمعرّض للانسحاب.' },
      ],
    },
  },
  'dry-bean-dataset': {
    image: '/assets/scene_dry_bean_1797979739750.webp',
    hotspots: [
      { x: 32, y: 52 },
      { x: 52, y: 52 },
      { x: 81, y: 46 },
    ],
    en: {
      heading: 'How it works at a glance',
      caption: 'Select any point to see how physical shape measurements classify distinct bean varieties.',
      steps: [
        { title: 'Shape Measurements', desc: 'Area, perimeter, aspect ratio, and solidity traits.' },
        { title: 'Feature Scaling', desc: 'Normalizes large area values beside delicate ratios.' },
        { title: 'Multi-Class Grouping', desc: 'Separates distinct dry bean varieties cleanly.' },
      ],
    },
    ar: {
      heading: 'فكرة المشروع في لمحة',
      caption: 'اختر أي نقطة لمعرفة كيف تُميّز القياسات الهندسية بين أنواع الحبوب المختلفة.',
      steps: [
        { title: 'قياسات الشكل', desc: 'المساحة والمحيط ونسبة الأبعاد والصلابة.' },
        { title: 'توحيد المقاييس', desc: 'منع الأبعاد الكبيرة من طغيان النسب الصغيرة.' },
        { title: 'تصنيف الفئات', desc: 'التمييز الدقيق بين أنواع الحبوب المختلفة.' },
      ],
    },
  },
  'online-retail-ii': {
    image: '/assets/scene_online_retail_1797979740613.webp',
    hotspots: [
      { x: 36, y: 39 },
      { x: 26, y: 62 },
      { x: 75, y: 42 },
    ],
    en: {
      heading: 'How it works at a glance',
      caption: 'Select any point to see how cancelled orders are filtered before reading sales trends.',
      steps: [
        { title: 'Raw Receipts', desc: 'Historical orders containing cancellations and gaps.' },
        { title: 'Cleaning Mesh', desc: 'Filters negative quantities and incomplete records.' },
        { title: 'Seasonal Insights', desc: 'Reveals reliable peak periods and repeat buyers.' },
      ],
    },
    ar: {
      heading: 'فكرة المشروع في لمحة',
      caption: 'اختر أي نقطة لترى كيف تُنقى الفواتير قبل استخلاص اتجاهات المبيعات الموسمية.',
      steps: [
        { title: 'فواتير خام', desc: 'سجلات بيع تتضمن إلغاءات وقيمًا ناقصة.' },
        { title: 'مرشح التنظيف', desc: 'استبعاد الكميات السالبة والصفوف غير المكتملة.' },
        { title: 'اتجاهات موسمية', desc: 'إبراز فترات الذروة وتكرار شراء العملاء.' },
      ],
    },
  },
  airlines: {
    image: '/assets/scene_airlines_1797979740970.webp',
    hotspots: [
      { x: 33, y: 47 },
      { x: 61, y: 55 },
      { x: 84, y: 42 },
    ],
    en: {
      heading: 'How it works at a glance',
      caption: 'Select any point to trace global flight routes into cleaned schedule peak waves.',
      steps: [
        { title: 'Flight Networks', desc: 'Raw operational records across airlines and routes.' },
        { title: 'Standardized Schedules', desc: 'Uniform labels and cleaned time categories.' },
        { title: 'Peak Distributions', desc: 'Surfaces busy hours and aviation patterns.' },
      ],
    },
    ar: {
      heading: 'فكرة المشروع في لمحة',
      caption: 'اختر أي نقطة لتتبع بيانات الرحلات العالمية وصولًا إلى أنماط ساعات الذروة.',
      steps: [
        { title: 'شبكة الرحلات', desc: 'سجلات خام لشركات الطيران والمسارات.' },
        { title: 'توحيد الجداول', desc: 'تنسيق الأسماء والفئات الزمنية بدقة.' },
        { title: 'تحليل الذروة', desc: 'كشف التركزات التشغيلية وأوقات الازدحام.' },
      ],
    },
  },
  'income-prediction': {
    image: '/assets/scene_income_pipeline_1797979741832.webp',
    hotspots: [
      { x: 24, y: 51 },
      { x: 52, y: 48 },
      { x: 82, y: 27 },
    ],
    en: {
      heading: 'How it works at a glance',
      caption: 'Select any point to see how strict train/test isolation prevents data leakage.',
      steps: [
        { title: 'Split First', desc: 'Barrier separates held-out test data before preprocessing.' },
        { title: 'Parallel Pipelines', desc: 'Encoding and scaling fit independently on training data.' },
        { title: 'Fair Prediction', desc: 'Unbiased binary income classification check.' },
      ],
    },
    ar: {
      heading: 'فكرة المشروع في لمحة',
      caption: 'اختر أي نقطة لترى كيف يمنع عزل التدريب والاختبار تسرب البيانات.',
      steps: [
        { title: 'التقسيم أولًا', desc: 'حاجز يعزل مجموعة الاختبار قبل أي معالجة مسبقة.' },
        { title: 'مسارات معزولة', desc: 'الترميز والتحجيم يتمان داخل Pipeline مستقل.' },
        { title: 'تقييم عادل', desc: 'فحص قدرة النموذج على التعميم بدقة.' },
      ],
    },
  },
  'adult-census-income-prediction': {
    image: '/assets/scene_adult_census_1797979741653.webp',
    hotspots: [
      { x: 22, y: 50 },
      { x: 50, y: 48 },
      { x: 82, y: 42 },
    ],
    en: {
      heading: 'How it works at a glance',
      caption: 'Select any point to follow demographic inputs through the classifier into two income tiers.',
      steps: [
        { title: 'Demographic Factors', desc: 'Age, education, occupation, hours, and marital status.' },
        { title: 'EDA & Encoding', desc: 'Visualizes relationships and prepares clean features.' },
        { title: 'Two Income Tiers', desc: 'Separates records into <= $50K versus > $50K brackets.' },
      ],
    },
    ar: {
      heading: 'فكرة المشروع في لمحة',
      caption: 'اختر أي نقطة لتتبع الخصائص الديموغرافية حتى التصنيف إلى فئتي الدخل.',
      steps: [
        { title: 'الخصائص الديموغرافية', desc: 'العمر والتعليم والمهنة وساعات العمل والحالة.' },
        { title: 'التحليل والترميز', desc: 'فهم العلاقات وتجهيز البيانات للتعلم الآلي.' },
        { title: 'فئتا الدخل', desc: 'التنبؤ بفئة أقل من 50K$ أو أعلى منها.' },
      ],
    },
  },
};

function VisualStoryPanel({
  projectId,
  title,
  lang,
  onOpenSandbox,
}: {
  projectId: string;
  title: string;
  lang: Language;
  onOpenSandbox?: () => void;
}) {
  const [zoomed, setZoomed] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setZoomed(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [zoomed]);

  const story = EXPLAINER_STORIES[projectId];
  if (!story) return null;
  const copy = story[lang];
  const activeStep = copy.steps[activeIdx];

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div>
            <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">{copy.heading}</h4>
            <p className="mt-0.5 text-xs text-[var(--text-subtle)]">{copy.caption}</p>
          </div>
          {onOpenSandbox && (
            <button
              type="button"
              onClick={onOpenSandbox}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[#d8aab8]/45 bg-[var(--accent-main)]/10 px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] hover:bg-[var(--accent-main)]/20"
            >
              <span>{lang === 'ar' ? 'جرّب بالأرقام' : 'Try with numbers'}</span>
              {lang === 'ar' ? (
                <ArrowLeft className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
              ) : (
                <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        <div className="group relative aspect-[16/9] max-h-[430px] w-full overflow-hidden bg-[#0c0a0f]">
          <img
            src={story.image}
            alt={`${title} — ${copy.caption}`}
            onClick={() => setZoomed(true)}
            className="h-full w-full cursor-zoom-in object-cover transition-transform duration-700 ease-out group-hover:scale-[1.015]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#09070b]/90 via-[#09070b]/35 to-transparent"
          />

          {/* Physical coordinate hotspot pins (always LTR relative to photo) */}
          <div dir="ltr" className="pointer-events-none absolute inset-0">
            {story.hotspots.map((spot, idx) => {
              const active = activeIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIdx(idx);
                  }}
                  onMouseEnter={() => setActiveIdx(idx)}
                  aria-label={`${idx + 1}. ${copy.steps[idx].title}`}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className={`pointer-events-auto absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border font-mono text-[11px] font-semibold tabular-nums backdrop-blur-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8aab8] sm:h-9 sm:w-9 ${
                    active
                      ? 'scale-110 border-[#f5eef0] bg-[#d8aab8] text-[#140e12] shadow-[0_0_0_6px_rgba(216,170,184,0.22)]'
                      : 'border-white/45 bg-[#0c0a0f]/75 text-[#f5eef0] hover:border-[#d8aab8] hover:bg-[#1a1318]/90'
                  }`}
                >
                  0{idx + 1}
                </button>
              );
            })}
          </div>

          {/* Active callout strip anchored cleanly over bottom scrim */}
          <div className="pointer-events-none absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3 sm:inset-x-5 sm:bottom-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${projectId}-${activeIdx}-${lang}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="max-w-xl rounded-lg border border-white/12 bg-[#0b090e]/82 px-3.5 py-2 backdrop-blur-md"
              >
                <p className="flex items-center gap-2 text-xs font-semibold text-[#f5eef0]">
                  <span className="font-mono text-[11px] tabular-nums text-[#d8aab8]">
                    0{activeIdx + 1}
                  </span>
                  <span>{activeStep.title}</span>
                </p>
                <p className="mt-0.5 text-xs leading-snug text-[#d2c3c9]">{activeStep.desc}</p>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => setZoomed(true)}
              aria-label={lang === 'ar' ? 'تكبير الصورة التوضيحية' : 'Enlarge visual explainer'}
              className="pointer-events-auto inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-[var(--bg-card)]/75 text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--accent-secondary)]"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] sm:grid-cols-3 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse">
          {copy.steps.map((step, idx) => {
            const active = activeIdx === idx;
            return (
              <button
                key={step.title}
                type="button"
                onClick={() => setActiveIdx(idx)}
                onMouseEnter={() => setActiveIdx(idx)}
                className={`px-5 py-3.5 text-start transition-colors ${
                  active ? 'bg-[var(--bg-inset)]' : 'bg-transparent hover:bg-[var(--bg-inset)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-[11px] font-semibold tabular-nums transition-colors ${
                      active ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-subtle)]'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <p className={`text-xs font-semibold transition-colors ${active ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
                    {step.title}
                  </p>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-subtle)]">{step.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      <AnimatePresence>
        {zoomed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomed(false)}
            className="fixed inset-0 z-[90] flex cursor-zoom-out items-center justify-center bg-black/92 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setZoomed(false)}
              aria-label={lang === 'ar' ? 'إغلاق التكبير' : 'Close enlarged image'}
              className="absolute end-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-black/60 text-white hover:border-[#d8aab8]"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={story.image}
              alt={copy.caption}
              className="max-h-[88vh] max-w-[94vw] rounded-xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

const UI = {
  en: {
    tabs: {
      overview: 'Analytics Overview',
      sandbox: 'Try With Numbers',
      workflow: 'Case Study & Pipeline',
      architecture: 'Architecture & Stack',
    },
    github: 'GitHub',
    files: 'Project Files',
    close: 'Close dashboard',
    completed: 'Completed',
    challenge: '01. Problem & Context',
    approach: '02. Engineering Approach',
    outcome: '03. Outcome & Scope',
    pipelineTitle: 'Interactive Execution Flow',
    modulesTitle: 'Documented Modules',
    vizTitle: 'Study Visualizations',
    stackTitle: 'Tools & Technologies',
    dataset: 'Dataset',
    aircraft: 'Aircraft Models',
    stages: 'Stages',
    technologies: 'Technologies',
    prev: 'Previous',
    next: 'Next',
    illustrativeNote:
      'Illustrative study curves — visualizes documented methodology and conceptual patterns without fabricating live telemetry or unverified accuracy scores.',
  },
  ar: {
    tabs: {
      overview: 'نظرة تحليلية',
      sandbox: 'جرّب بالأرقام',
      workflow: 'دراسة الحالة والمراحل',
      architecture: 'البنية والتقنيات',
    },
    github: 'GitHub',
    files: 'ملفات المشروع',
    close: 'إغلاق اللوحة',
    completed: 'مكتمل',
    challenge: '01. التحدي والسياق',
    approach: '02. منهجية التنفيذ',
    outcome: '03. النتيجة والنطاق',
    pipelineTitle: 'مسار التنفيذ التفاعلي',
    modulesTitle: 'الوحدات الموثّقة',
    vizTitle: 'الرسوم الدراسية',
    stackTitle: 'الأدوات والتقنيات',
    dataset: 'مجموعة البيانات',
    aircraft: 'نماذج الطائرات',
    stages: 'المراحل',
    technologies: 'التقنيات',
    prev: 'السابق',
    next: 'التالي',
    illustrativeNote:
      'منحنيات دراسية توضيحية — تستعرض المنهجية الموثّقة والأنماط المفاهيمية دون اختلاق قياسات مباشرة أو أرقام دقة غير موثّقة.',
  },
};

function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5 shrink-0">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function GlassTooltip({
  active,
  payload,
  label,
  suffix = '',
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number | string; color?: string }>;
  label?: string | number;
  suffix?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] shadow-xl backdrop-blur-md">
      {label !== undefined && label !== '' && (
        <p className="mb-1 font-mono text-[10.5px] text-[var(--text-subtle)]">{String(label)}</p>
      )}
      <div className="space-y-1">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || ROSE }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
              {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-inset)] p-1">
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`min-h-[32px] rounded-md px-3 text-xs font-medium transition-colors ${
              active
                ? 'bg-[var(--accent-strong)] text-[#F5EEF0] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function ChartPanel({
  title,
  subtitle,
  children,
  className = '',
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-5 ${className}`}
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">{title}</h4>
        {subtitle && <span className="font-mono text-[10.5px] text-[var(--text-subtle)]">{subtitle}</span>}
      </div>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. AEROTRUST — Digital Twin & Sensor Fault Analytics                       */
/* -------------------------------------------------------------------------- */
function AerotrustAnalytics({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [fault, setFault] = useState<'nominal' | 'drift' | 'spike' | 'stuck'>('drift');
  const [channel, setChannel] = useState<'pitch' | 'airspeed' | 'accel'>('pitch');

  const data = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => {
      const t = i / 27;
      const twin =
        channel === 'pitch'
          ? 2 + Math.sin(t * Math.PI * 2.2) * 3.8 + Math.cos(t * Math.PI * 4) * 0.6
          : channel === 'airspeed'
            ? 145 + Math.sin(t * Math.PI * 1.5 - 0.5) * 14 + t * 8
            : 1.0 + Math.sin(t * Math.PI * 3.2) * 0.35;

      let observed = twin;
      if (fault === 'drift' && i > 10) {
        const scale = channel === 'airspeed' ? 18 : channel === 'pitch' ? 4.8 : 0.45;
        observed = twin - ((i - 10) / 17) * scale;
      } else if (fault === 'spike') {
        const mag = channel === 'airspeed' ? 24 : channel === 'pitch' ? 6.2 : 0.72;
        if (i === 15) observed = twin - mag;
        if (i === 16) observed = twin - mag * 0.65;
        if (i === 8) observed = twin + mag * 0.45;
      } else if (fault === 'stuck' && i >= 12) {
        observed =
          channel === 'pitch'
            ? 2 + Math.sin((12 / 27) * Math.PI * 2.2) * 3.8
            : channel === 'airspeed'
              ? 145 + Math.sin((12 / 27) * Math.PI * 1.5 - 0.5) * 14 + 3.5
              : 1.0 + Math.sin((12 / 27) * Math.PI * 3.2) * 0.35;
      }

      const residual = Number(Math.abs(observed - twin).toFixed(2));
      return {
        step: `T${String(i + 1).padStart(2, '0')}`,
        twin: Number(twin.toFixed(2)),
        observed: Number(observed.toFixed(2)),
        residual,
      };
    });
  }, [channel, fault]);

  const unit = channel === 'pitch' ? '°' : channel === 'airspeed' ? ' kt' : ' g';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          value={fault}
          onChange={setFault}
          options={[
            { id: 'nominal', label: isAr ? 'حالة طبيعية' : 'Nominal' },
            { id: 'drift', label: isAr ? 'انحراف مستشعر' : 'Sensor drift' },
            { id: 'spike', label: isAr ? 'قفزة شاذة' : 'Spike anomaly' },
            { id: 'stuck', label: isAr ? 'قراءة ثابتة' : 'Stuck reading' },
          ]}
        />
        <Segmented
          value={channel}
          onChange={setChannel}
          options={[
            { id: 'pitch', label: isAr ? 'زاوية الميل' : 'Pitch' },
            { id: 'airspeed', label: isAr ? 'السرعة' : 'Airspeed' },
            { id: 'accel', label: isAr ? 'التسارع' : 'Accel Z' },
          ]}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.55fr_0.95fr]">
        <ChartPanel
          title={isAr ? 'مقارنة التوأم الرقمي بإشارة المستشعر' : 'Digital twin vs. sensor trace'}
          subtitle={isAr ? 'منحنى توضيحي · JSBSim' : 'Illustrative trace · JSBSim'}
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="aeroObsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={LAVENDER} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={LAVENDER} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="step" stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} interval={4} />
                <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip content={<GlassTooltip suffix={unit} />} />
                <Area
                  type="monotone"
                  dataKey="observed"
                  name={isAr ? 'المستشعر' : 'Observed'}
                  stroke={LAVENDER}
                  strokeWidth={2.2}
                  fill="url(#aeroObsGrad)"
                />
                <Line
                  type="monotone"
                  dataKey="twin"
                  name={isAr ? 'المرجع الرقمي' : 'Twin baseline'}
                  stroke={ROSE}
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel
          title={isAr ? 'شدة الانحراف (Residuals)' : 'Residual deviation profile'}
          subtitle={isAr ? 'الفرق المطلق' : '|Observed − Twin|'}
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="step" stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} interval={5} />
                <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip content={<GlassTooltip suffix={unit} />} />
                <Bar dataKey="residual" name={isAr ? 'الانحراف' : 'Residual'} radius={[3, 3, 0, 0]}>
                  {data.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.residual > (channel === 'airspeed' ? 7 : channel === 'pitch' ? 1.8 : 0.18) ? ROSE : ROSE_DEEP}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. AIRCRAFT FUEL STABILITY — Synchronized 3-Curve Flight Mechanics         */
/* -------------------------------------------------------------------------- */
function FuelStabilityAnalytics({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [fuelMass, setFuelMass] = useState(1500);
  const [aircraft, setAircraft] = useState<'f16' | 'c130'>('f16');

  const points = useMemo(() => {
    const f = aircraft === 'f16' ? 1 : 0.78;
    return Array.from({ length: 11 }, (_, idx) => {
      const mass = 3000 - idx * 300;
      const burn = (3000 - mass) / 3000;
      return {
        mass,
        label: `${mass}`,
        cma: Number((-0.42 + Math.pow(burn, 1.18) * 0.56 * f).toFixed(2)),
        cg: Number((31.2 + burn * 4.6 * f).toFixed(2)),
        trim: Number((-1.4 - burn * 2.9 * f).toFixed(2)),
      };
    });
  }, [aircraft]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Segmented
          value={aircraft}
          onChange={setAircraft}
          options={[
            { id: 'f16', label: 'F-16 Fighting Falcon' },
            { id: 'c130', label: 'C-130 Hercules' },
          ]}
        />
        <div className="flex min-w-[240px] flex-1 items-center gap-3 sm:max-w-xs">
          <span className="shrink-0 text-xs text-[var(--text-muted)]">
            {isAr ? 'الوقود:' : 'Fuel:'}
          </span>
          <input
            type="range"
            min={0}
            max={3000}
            step={300}
            value={fuelMass}
            onChange={(e) => setFuelMass(Number(e.target.value))}
            aria-label={isAr ? 'كتلة الوقود' : 'Fuel mass'}
            className="w-full cursor-pointer accent-[var(--accent-main)]"
          />
          <span className="w-16 shrink-0 text-end font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
            {fuelMass.toLocaleString()} kg
          </span>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartPanel
          title={isAr ? 'الاستقرار الطولي (Cmα) مقابل كتلة الوقود' : 'Longitudinal stability (Cmα) vs. fuel mass'}
          subtitle={isAr ? 'اتجاه نوعي' : 'Conceptual trend'}
          className="xl:col-span-2"
        >
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="cmaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={ROSE} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={ROSE} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="label" stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip content={<GlassTooltip />} />
                <ReferenceLine y={0} stroke={LAVENDER} strokeDasharray="5 4" label={{ value: 'Cmα = 0', fill: LAVENDER, fontSize: 10, position: 'insideTopRight' }} />
                <ReferenceLine x={String(fuelMass)} stroke="var(--text-primary)" strokeDasharray="3 3" strokeOpacity={0.6} />
                <Area type="monotone" dataKey="cma" name="Cmα" stroke={ROSE} strokeWidth={2.4} fill="url(#cmaGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel
          title={isAr ? 'إزاحة مركز الثقل (CG)' : 'Center of gravity shift'}
          subtitle="% MAC (conceptual)"
        >
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 6, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="cgGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={ROSE_MID} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={ROSE_MID} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="label" stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} interval={2} />
                <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                <Tooltip content={<GlassTooltip suffix="%" />} />
                <ReferenceLine x={String(fuelMass)} stroke="var(--text-primary)" strokeDasharray="3 3" strokeOpacity={0.5} />
                <Area type="monotone" dataKey="cg" name="CG" stroke={ROSE_MID} strokeWidth={2.2} fill="url(#cgGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel
          title={isAr ? 'انحراف المصعد (5° زاوية هجوم)' : 'Elevator trim deflection (5° AoA)'}
          subtitle={isAr ? 'اتجاه تعويضي' : 'Trim trend (°)'}
        >
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ top: 6, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="label" stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} interval={2} />
                <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip content={<GlassTooltip suffix="°" />} />
                <ReferenceLine x={String(fuelMass)} stroke="var(--text-primary)" strokeDasharray="3 3" strokeOpacity={0.5} />
                <Line type="monotone" dataKey="trim" name={isAr ? 'انحراف δe' : 'Trim δe'} stroke={LAVENDER} strokeWidth={2.2} dot={{ r: 2.5, fill: LAVENDER }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. HOME CREDIT — Verified 8.07% Balance & Engineering Lab                  */
/* -------------------------------------------------------------------------- */
function HomeCreditAnalytics({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [selected, setSelected] = useState<'days_employed' | 'xna' | 'age' | 'car'>('days_employed');

  const balanceData = [
    { name: isAr ? 'سداد منتظم' : 'Non-default', value: 91.93, color: '#4d323e' },
    { name: isAr ? 'تعثر موثّق' : 'Default rate', value: 8.07, color: ROSE },
  ];

  const scopeBars = [
    { area: isAr ? 'جودة البيانات' : 'Data audit', items: 2 },
    { area: isAr ? 'هندسة الخصائص' : 'Feature eng.', items: 4 },
    { area: isAr ? 'مؤشرات خارجية' : 'EXT_SOURCE EDA', items: 3 },
    { area: isAr ? 'فحص التوازن' : 'Class balance', items: 1 },
  ];

  const transforms = {
    days_employed: {
      raw: 'DAYS_EMPLOYED = 365243',
      out: 'IS_UNEMPLOYED_OR_RETIRED = 1',
      desc: isAr
        ? 'تمييز القيمة الشاذة 365243 كمؤشر واضح للحالة الوظيفية دون تشويه المقاييس العددية.'
        : 'Flagged the anomalous 365243 placeholder as a binary employment indicator without skewing distributions.',
    },
    xna: {
      raw: 'Category = "XNA"',
      out: isAr ? 'قيم مفقودة مخفية صريحة' : 'Explicit hidden-missing flag',
      desc: isAr
        ? 'رصد النصوص المخفية مثل "XNA" داخل الأعمدة الفئوية بدلًا من معاملتها كفئات حقيقية.'
        : 'Caught hidden missing markers encoded as "XNA" inside categorical columns.',
    },
    age: {
      raw: 'DAYS_BIRTH / DAYS_EMPLOYED',
      out: 'AGE_YEARS · YEARS_EMPLOYED',
      desc: isAr
        ? 'تحويل العدادات اليومية السالبة إلى سنوات مفهومة وحذف الأعمدة الخام المكررة.'
        : 'Converted raw negative day counts into readable year-based attributes.',
    },
    car: {
      raw: 'FLAG_OWN_CAR',
      out: 'HAS_CAR (0 / 1)',
      desc: isAr
        ? 'ترميز ملكية السيارة كمؤشر ثنائي نظيف لدعم التحليل الاستكشافي مع الهدف.'
        : 'Normalized car ownership into a clean binary indicator for correlation inspection.',
    },
  };

  const active = transforms[selected];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <ChartPanel
          title={isAr ? 'توازن متغير الهدف (موثّق)' : 'Documented target class balance'}
          subtitle={isAr ? 'بيانات حقيقية موثّقة' : 'Verified dataset stat'}
        >
          <div className="relative h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={balanceData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={88}
                  strokeWidth={0}
                  startAngle={90}
                  endAngle={-270}
                >
                  {balanceData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<GlassTooltip suffix="%" />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">8.07%</span>
              <span className="text-[11px] text-[var(--text-subtle)]">{isAr ? 'معدل التعثر' : 'Default rate'}</span>
            </div>
          </div>
        </ChartPanel>

        <ChartPanel
          title={isAr ? 'نطاق مهام EDA وهندسة الخصائص' : 'Documented EDA & feature scope'}
          subtitle={isAr ? 'عدد العناصر الموثّقة' : 'Count by workstream'}
        >
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scopeBars} layout="vertical" margin={{ top: 6, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid stroke={GRID_STROKE} horizontal={false} />
                <XAxis type="number" stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="area" width={105} stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<GlassTooltip />} />
                <Bar dataKey="items" name={isAr ? 'عناصر' : 'Items'} fill={ROSE} radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>
      </div>

      <ChartPanel
        title={isAr ? 'مستكشف تحويلات الخصائص' : 'Feature transformation inspector'}
        subtitle={isAr ? 'الارتباط ≠ سببية' : 'Correlation ≠ causation'}
      >
        <div className="space-y-4">
          <Segmented
            value={selected}
            onChange={setSelected}
            options={[
              { id: 'days_employed', label: 'DAYS_EMPLOYED' },
              { id: 'xna', label: '"XNA" marker' },
              { id: 'age', label: 'AGE_YEARS' },
              { id: 'car', label: 'HAS_CAR' },
            ]}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="border-t border-[var(--border-subtle)] pt-3">
              <p className="text-[11px] text-[var(--text-subtle)]">{isAr ? 'العمود الخام' : 'Raw input'}</p>
              <p className="mt-1 font-mono text-sm font-semibold text-[var(--text-primary)]">{active.raw}</p>
            </div>
            <div className="border-t border-[#d8aab8]/45 pt-3">
              <p className="text-[11px] text-[var(--accent-secondary)]">{isAr ? 'الخاصية المهندسة' : 'Engineered output'}</p>
              <p className="mt-1 font-mono text-sm font-semibold text-[var(--accent-secondary)]">{active.out}</p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-muted)]">{active.desc}</p>
        </div>
      </ChartPanel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. SMARTDOC AI — Radar Architecture Profile & Layer Explorer               */
/* -------------------------------------------------------------------------- */
function SmartDocAnalytics({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [layer, setLayer] = useState<'api' | 'db' | 'gemini' | 'agent'>('agent');

  const radarData = [
    { axis: isAr ? 'تحقق API' : 'REST Validation', coverage: 92 },
    { axis: isAr ? 'التخزين' : 'Persistence', coverage: 88 },
    { axis: isAr ? 'الملخصات' : 'Summaries', coverage: 90 },
    { axis: isAr ? 'التصنيف' : 'Classification', coverage: 84 },
    { axis: isAr ? 'استرجاع آمن' : 'Read-Only Agent', coverage: 94 },
    { axis: isAr ? 'إدارة الأخطاء' : 'Error Control', coverage: 86 },
  ];

  const layerDetails = {
    api: {
      title: isAr ? 'FastAPI + Pydantic Validation' : 'FastAPI & Pydantic validation',
      detail: isAr
        ? 'نقاط REST لرفع النصوص وإنشاء المستندات مع تحقق صارم من المخططات واختبار كامل عبر Swagger UI وPostman.'
        : 'REST endpoints for uploading text files and creating records, validated with Pydantic and tested via Swagger UI and Postman.',
      meta: 'REST · Swagger UI · Postman',
    },
    db: {
      title: isAr ? 'SQLite + SQLAlchemy + Alembic' : 'SQLite · SQLAlchemy · Alembic',
      detail: isAr
        ? 'تخزين علائقي منظم مع إدارة ترقيات الجداول عبر Alembic migrations.'
        : 'Relational persistence modeled in SQLAlchemy ORM with tracked Alembic schema migrations.',
      meta: 'ORM · Schema migrations',
    },
    gemini: {
      title: isAr ? 'تحليل وتصنيف عبر Google Gemini' : 'Google Gemini analysis engine',
      detail: isAr
        ? 'يولّد ملخصات منظمة ويستخرج النقاط الرئيسية ويصنف المستند إلى Technical أو Business أو General.'
        : 'Extracts structured summaries and key points while categorizing documents into Technical, Business, or General.',
      meta: 'Technical · Business · General',
    },
    agent: {
      title: isAr ? 'وكيل بحث واسترجاع للقراءة فقط' : 'Read-only retrieval AI agent',
      detail: isAr
        ? 'مزوّد بأدوات search وretrieve وlist للوصول الآمن للمستندات دون صلاحيات تعديل أو حذف.'
        : 'Equipped with read-only search, retrieval, and listing tools so stored documents stay protected from mutation.',
      meta: 'search · retrieve · list',
    },
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
      <ChartPanel
        title={isAr ? 'معمارية قدرات النظام' : 'System capability profile'}
        subtitle={isAr ? 'تغطية معمارية نوعية' : 'Qualitative architecture map'}
      >
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} outerRadius="70%">
              <PolarGrid stroke={GRID_STROKE} />
              <PolarAngleAxis dataKey="axis" stroke="var(--text-muted)" fontSize={10.5} />
              <Radar name={isAr ? 'الطبقة' : 'Coverage'} dataKey="coverage" stroke={ROSE} strokeWidth={2} fill={ROSE} fillOpacity={0.22} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>

      <ChartPanel
        title={isAr ? 'مستكشف طبقات SmartDoc AI' : 'Layer inspector'}
        subtitle={layerDetails[layer].meta}
      >
        <div className="space-y-4">
          <Segmented
            value={layer}
            onChange={setLayer}
            options={[
              { id: 'api', label: 'FastAPI' },
              { id: 'db', label: 'SQLite' },
              { id: 'gemini', label: 'Gemini' },
              { id: 'agent', label: 'AI Agent' },
            ]}
          />
          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
            <h5 className="font-display text-base font-semibold text-[var(--text-primary)]">
              {layerDetails[layer].title}
            </h5>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">{layerDetails[layer].detail}</p>
          </div>
          <div className="grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
            {['Technical', 'Business', 'General'].map((b) => (
              <div key={b} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </ChartPanel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. DRY BEAN — Animated Raw vs. Scaled Horizontal BarChart                  */
/* -------------------------------------------------------------------------- */
function DryBeanAnalytics({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [scaled, setScaled] = useState(true);

  const rawData = [
    { feature: isAr ? 'المساحة' : 'Area', raw: 96, norm: 54 },
    { feature: isAr ? 'المحيط' : 'Perimeter', raw: 74, norm: 52 },
    { feature: isAr ? 'المحور الأكبر' : 'Major axis', raw: 58, norm: 51 },
    { feature: isAr ? 'نسبة الأبعاد' : 'Aspect ratio', raw: 14, norm: 49 },
    { feature: isAr ? 'الانحراف' : 'Eccentricity', raw: 9, norm: 50 },
    { feature: isAr ? 'الصلابة' : 'Solidity', raw: 7, norm: 53 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--text-muted)]">
          {isAr
            ? 'قارن تأثير توحيد المقاييس حتى لا تطغى الأبعاد الكبيرة على نسب الشكل الهندسي.'
            : 'Compare raw magnitude imbalance against standardized influence prior to multi-class classification.'}
        </p>
        <Segmented
          value={scaled ? 'scaled' : 'raw'}
          onChange={(v) => setScaled(v === 'scaled')}
          options={[
            { id: 'raw', label: isAr ? 'قبل التحجيم' : 'Raw magnitude' },
            { id: 'scaled', label: isAr ? 'بعد التحجيم' : 'Scaled range' },
          ]}
        />
      </div>

      <ChartPanel
        title={isAr ? 'مقارنة نسب تأثير السمات الهندسية' : 'Relative feature magnitude comparison'}
        subtitle={isAr ? 'توضيح مفاهيمي' : 'Conceptual scale'}
      >
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rawData} layout="vertical" margin={{ top: 4, right: 20, left: 12, bottom: 0 }}>
              <CartesianGrid stroke={GRID_STROKE} horizontal={false} />
              <XAxis type="number" domain={[0, 100]} stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="feature" width={92} stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<GlassTooltip />} />
              <Bar
                dataKey={scaled ? 'norm' : 'raw'}
                name={scaled ? (isAr ? 'متوازن' : 'Scaled') : isAr ? 'خام' : 'Raw'}
                fill={scaled ? ROSE : LAVENDER}
                radius={[0, 4, 4, 0]}
                barSize={18}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. RETAIL CHURN — Dual-Trajectory Retention AreaChart                      */
/* -------------------------------------------------------------------------- */
function RetailChurnAnalytics({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [focus, setFocus] = useState<'consistency' | 'gaps' | 'engagement'>('gaps');

  const data = Array.from({ length: 12 }, (_, i) => ({
    week: `W${i + 1}`,
    retained: Number((86 + Math.sin(i * 0.7) * 5).toFixed(1)),
    risk: Number(Math.max(14, 84 - Math.pow(i, 1.35) * 2.6).toFixed(1)),
  }));

  return (
    <div className="space-y-4">
      <Segmented
        value={focus}
        onChange={setFocus}
        options={[
          { id: 'consistency', label: isAr ? 'انتظام الشراء' : 'Purchase consistency' },
          { id: 'gaps', label: isAr ? 'فجوات النشاط' : 'Activity gaps' },
          { id: 'engagement', label: isAr ? 'تراجع التفاعل' : 'Engagement signals' },
        ]}
      />
      <ChartPanel
        title={isAr ? 'مسار استمرارية العميل مقابل خطر الانسحاب' : 'Retained cadence vs. churn-risk decay'}
        subtitle={isAr ? 'نمط مفاهيمي' : 'Conceptual pattern'}
      >
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
              <defs>
                <linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={ROSE} stopOpacity={0.28} />
                  <stop offset="95%" stopColor={ROSE} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={LAVENDER} stopOpacity={0.22} />
                  <stop offset="95%" stopColor={LAVENDER} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="week" stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
              <Tooltip content={<GlassTooltip />} />
              {focus === 'gaps' && <ReferenceArea x1="W6" x2="W11" fill={LAVENDER} fillOpacity={0.08} />}
              {focus === 'consistency' && <ReferenceArea x1="W1" x2="W5" fill={ROSE} fillOpacity={0.08} />}
              <Area type="monotone" dataKey="retained" name={isAr ? 'مستمر' : 'Retained'} stroke={ROSE} strokeWidth={2.2} fill="url(#retGrad)" />
              <Area type="monotone" dataKey="risk" name={isAr ? 'معرض للانسحاب' : 'Churn risk'} stroke={LAVENDER} strokeWidth={2.2} fill="url(#riskGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. ONLINE RETAIL II — Interactive Integrity Gate Funnel                    */
/* -------------------------------------------------------------------------- */
function OnlineRetailAnalytics({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [gates, setGates] = useState({ cancelled: true, negative: true, incomplete: true });
  const activeCount = Object.values(gates).filter(Boolean).length;
  const toggle = (k: keyof typeof gates) => setGates((p) => ({ ...p, [k]: !p[k] }));

  const seasonalData = [
    'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12',
  ].map((m, i) => ({
    month: m,
    pattern: Math.round((42 + Math.sin(i * 0.55) * 14 + (i >= 9 ? 26 : 0)) * (activeCount === 3 ? 1 : 0.72 + (i % 3) * 0.16)),
  }));

  return (
    <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
      <ChartPanel
        title={isAr ? 'بوابات جودة الفواتير' : 'Integrity filter gates'}
        subtitle={`${activeCount}/3`}
      >
        <div className="divide-y divide-[var(--border-subtle)]">
          {([
            { k: 'cancelled', label: isAr ? 'استبعاد الفواتير الملغاة' : 'Remove cancelled invoices' },
            { k: 'negative', label: isAr ? 'استبعاد الكميات السالبة' : 'Exclude negative quantities' },
            { k: 'incomplete', label: isAr ? 'حذف الصفوف الناقصة' : 'Drop incomplete records' },
          ] as const).map((item) => (
            <button
              key={item.k}
              type="button"
              onClick={() => toggle(item.k)}
              className="flex w-full items-center justify-between py-3.5 text-start text-xs font-medium transition-colors hover:text-[var(--text-primary)]"
            >
              <span className={gates[item.k] ? 'text-[var(--text-primary)]' : 'text-[var(--text-subtle)] line-through'}>
                {item.label}
              </span>
              <span className="font-mono text-[10.5px] text-[var(--accent-secondary)]">
                {gates[item.k] ? (isAr ? 'مفعّل' : 'ON') : isAr ? 'معطّل' : 'OFF'}
              </span>
            </button>
          ))}
        </div>
      </ChartPanel>

      <ChartPanel
        title={isAr ? 'شكل التجميع الزمني والموسمي' : 'Seasonal aggregation pattern'}
        subtitle={isAr ? 'نمط مفاهيمي' : 'Conceptual pattern'}
      >
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={seasonalData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="retSeasonGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={ROSE} stopOpacity={0.32} />
                  <stop offset="95%" stopColor={ROSE} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="month" stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip content={<GlassTooltip />} />
              <Area type="monotone" dataKey="pattern" name={isAr ? 'النشاط' : 'Volume index'} stroke={ROSE} strokeWidth={2.2} fill="url(#retSeasonGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 8, 9, 10. INCOME PIPELINE, ADULT CENSUS, & AIRLINES                        */
/* -------------------------------------------------------------------------- */
function TabularAnalytics({ project, lang }: { project: ProjectItem; lang: Language }) {
  const isAr = lang === 'ar';
  const [mode, setMode] = useState<'a' | 'b' | 'c'>('a');

  const isAirlines = project.id === 'airlines';
  const isIncome = project.id === 'income-prediction';

  const options = isIncome
    ? ([
        { id: 'a', label: isAr ? 'مسار معزول (Pipeline)' : 'Isolated pipeline' },
        { id: 'b', label: isAr ? 'مخاطر التسرب' : 'Leakage risk' },
      ] as const)
    : isAirlines
      ? ([
          { id: 'a', label: isAr ? 'تدقيق المخطط' : 'Schema audit' },
          { id: 'b', label: isAr ? 'توحيد المسارات' : 'Route normalization' },
          { id: 'c', label: isAr ? 'تركز الجداول' : 'Schedule density' },
        ] as const)
      : ([
          { id: 'a', label: isAr ? 'العمر وساعات العمل' : 'Age & hours' },
          { id: 'b', label: isAr ? 'التعليم والمهنة' : 'Education & job' },
          { id: 'c', label: isAr ? 'الحالة الاجتماعية' : 'Marital status' },
        ] as const);

  const incomeData = useMemo(() => {
    return mode === 'a'
      ? [
          { stage: isAr ? 'تقسيم' : 'Split', train: 100, test: 0 },
          { stage: isAr ? 'ترميز' : 'Encode', train: 100, test: 0 },
          { stage: isAr ? 'تحجيم' : 'Scale', train: 100, test: 0 },
          { stage: isAr ? 'تدريب' : 'Train', train: 100, test: 0 },
          { stage: isAr ? 'تقييم' : 'Evaluate', train: 0, test: 100 },
        ]
      : [
          { stage: isAr ? 'ترميز' : 'Encode', train: 75, test: 25 },
          { stage: isAr ? 'تحجيم' : 'Scale', train: 75, test: 25 },
          { stage: isAr ? 'تقسيم' : 'Split', train: 80, test: 20 },
          { stage: isAr ? 'تدريب' : 'Train', train: 80, test: 20 },
          { stage: isAr ? 'تقييم' : 'Evaluate', train: 0, test: 100 },
        ];
  }, [mode, isAr]);

  const edaData = useMemo(() => {
    const base =
      mode === 'a'
        ? [26, 48, 72, 84, 66, 52, 38]
        : mode === 'b'
          ? [34, 58, 64, 78, 88, 62, 46]
          : [42, 66, 74, 58, 70, 54, 40];
    const labels = isAirlines
      ? ['04:00', '07:00', '10:00', '13:00', '16:00', '19:00', '22:00']
      : ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7'];
    return base.map((val, idx) => ({
      stage: labels[idx],
      primary: val,
      secondary: Math.max(18, Math.round(val * 0.62)),
    }));
  }, [isAirlines, mode]);

  return (
    <div className="space-y-4">
      <Segmented value={mode} onChange={setMode} options={options} />

      <ChartPanel
        title={
          isIncome
            ? mode === 'a'
              ? isAr
                ? 'عزل بيانات الاختبار داخل Pipeline'
                : 'Test-set isolation inside Scikit-learn pipeline'
              : isAr
                ? 'خطر تسرب إحصائيات الاختبار قبل التقسيم'
                : 'Leakage exposure when fitting before splitting'
            : isAirlines
              ? isAr
                ? 'توزيع كثافة الجداول التشغيلية'
                : 'Operational schedule density pattern'
              : isAr
                ? 'شكل التوزيع الديموغرافي (EDA)'
                : 'Demographic EDA distribution shape'
        }
        subtitle={isAr ? 'توضيح مفاهيمي' : 'Conceptual view'}
      >
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {isIncome ? (
              <BarChart data={incomeData} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="stage" stroke="var(--text-subtle)" fontSize={10.5} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip content={<GlassTooltip suffix="%" />} />
                <Bar dataKey="train" stackId="a" name={isAr ? 'تدريب' : 'Train split'} fill={ROSE} radius={[0, 0, 0, 0]} />
                <Bar dataKey="test" stackId="a" name={isAr ? 'اختبار' : 'Test exposure'} fill={LAVENDER} radius={[3, 3, 0, 0]} />
              </BarChart>
            ) : (
              <AreaChart data={edaData} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="tabPrimGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={ROSE} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={ROSE} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="stage" stroke="var(--text-subtle)" fontSize={10.5} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip content={<GlassTooltip />} />
                <Area type="monotone" dataKey="primary" name={isAr ? 'الفئة الأساسية' : 'Primary series'} stroke={ROSE} strokeWidth={2.3} fill="url(#tabPrimGrad)" />
                <Line type="monotone" dataKey="secondary" name={isAr ? 'مقارنة' : 'Baseline'} stroke={LAVENDER} strokeWidth={1.8} strokeDasharray="4 4" dot={false} />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </ChartPanel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Unified Executive Project Dashboard Sheet                                  */
/* -------------------------------------------------------------------------- */
export function InteractiveProjectDashboard({
  project,
  onClose,
  onPrevProject,
  onNextProject,
  projectPosition,
}: {
  project: ProjectItem;
  onClose: () => void;
  onPrevProject?: () => void;
  onNextProject?: () => void;
  projectPosition?: string;
}) {
  const { lang } = usePreferences();
  const t = UI[lang];
  const isAr = lang === 'ar';
  const [tab, setTab] = useState<TabId>('overview');
  const [stepIdx, setStepIdx] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [tourPlaying, setTourPlaying] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  const tourSteps: ReadonlyArray<{ tab: TabId; title: string; body: string }> = [
    {
      tab: 'overview',
      title: isAr ? '1/4 · الصورة التفاعلية' : '1/4 · Visual Story Plate',
      body: isAr
        ? 'اضغط على النقاط المرقّمة (01–03) فوق الصورة لفهم فكرة المشروع في ثوانٍ.'
        : 'Click the numbered pins (01–03) over the scene to grasp the concept in seconds.',
    },
    {
      tab: 'sandbox',
      title: isAr ? '2/4 · جرّب بالأرقام' : '2/4 · Try With Numbers',
      body: isAr
        ? 'جرّب السيناريوهات الجاهزة أو حرّك الأرقام بنفسك وصدّر النتيجة كـ CSV.'
        : 'Trigger quick scenario presets, tweak live inputs, and export results as CSV.',
    },
    {
      tab: 'workflow',
      title: isAr ? '3/4 · دراسة الحالة والمراحل' : '3/4 · Case Study & Pipeline',
      body: isAr
        ? 'تصفّح التحدي ومنهجية التنفيذ وخطوات العمل مرحلة بمرحلة.'
        : 'Inspect the problem framing, engineering approach, and step-by-step workflow.',
    },
    {
      tab: 'architecture',
      title: isAr ? '4/4 · البنية والتقنيات' : '4/4 · Architecture & Stack',
      body: isAr
        ? 'اطّلع على الوحدات الموثّقة والأدوات المستخدمة في بناء المشروع.'
        : 'Review documented modules, key visualizations, and the full technology stack.',
    },
  ];

  const goToTourStep = (nextIdx: number, keepPlaying?: boolean) => {
    const clamped = Math.max(0, Math.min(tourSteps.length - 1, nextIdx));
    setTourStep(clamped);
    setTab(tourSteps[clamped].tab);
    if (typeof keepPlaying === 'boolean') {
      setTourPlaying(keepPlaying);
    }
    window.requestAnimationFrame(() => {
      bodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  // Auto-advance guided tour when playing
  useEffect(() => {
    if (tourStep === null || !tourPlaying) return;
    const timer = window.setTimeout(() => {
      if (tourStep >= tourSteps.length - 1) {
        setTourPlaying(false);
        return;
      }
      const next = tourStep + 1;
      setTourStep(next);
      setTab(tourSteps[next].tab);
      window.requestAnimationFrame(() => {
        bodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [tourPlaying, tourStep, tourSteps.length]);

  // Keyboard arrow navigation between projects
  useEffect(() => {
    if (!onPrevProject && !onNextProject) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowRight') {
        if (isAr ? onPrevProject : onNextProject) {
          (isAr ? onPrevProject : onNextProject)?.();
        }
      } else if (e.key === 'ArrowLeft') {
        if (isAr ? onNextProject : onPrevProject) {
          (isAr ? onNextProject : onPrevProject)?.();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAr, onNextProject, onPrevProject]);

  const startTour = () => {
    goToTourStep(0, true);
  };

  const stopTour = () => {
    setTourStep(null);
    setTourPlaying(false);
  };

  const handleCopyProjectLink = async () => {
    try {
      const url = `${window.location.origin}${window.location.pathname}#project-${project.id}`;
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setLinkCopied(false);
    }
  };

  const steps = project.actionSteps?.length
    ? project.actionSteps
    : [project.challenge, project.action, ...(project.result ? [project.result] : [])];
  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const components = project.extras.components ?? [];
  const visualizations = project.extras.visualizations ?? [];

  const renderAnalytics = () => {
    switch (project.id) {
      case 'aerotrust':
        return <AerotrustAnalytics lang={lang} />;
      case 'aircraft-fuel-stability':
        return <FuelStabilityAnalytics lang={lang} />;
      case 'home-credit-default-risk-eda':
        return <HomeCreditAnalytics lang={lang} />;
      case 'smartdoc-ai':
        return <SmartDocAnalytics lang={lang} />;
      case 'dry-bean-dataset':
        return <DryBeanAnalytics lang={lang} />;
      case 'retail-churn':
        return <RetailChurnAnalytics lang={lang} />;
      case 'online-retail-ii':
        return <OnlineRetailAnalytics lang={lang} />;
      default:
        return <TabularAnalytics project={project} lang={lang} />;
    }
  };

  return (
    <div
      className={`dashboard-surface relative flex w-full flex-col overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[0_36px_96px_-18px_rgba(0,0,0,0.6)] transition-all duration-300 ${
        fullscreen
          ? 'h-[calc(100vh-1.5rem)] max-h-[calc(100vh-1.5rem)] max-w-none rounded-xl sm:h-[calc(100vh-2.5rem)] sm:max-h-[calc(100vh-2.5rem)]'
          : 'max-h-[92vh] max-w-6xl rounded-2xl'
      }`}
    >
      {/* Full-Bleed Atmospheric Hero Header (non-overlapping flex layout keeps controls always clickable) */}
      <div className="relative flex min-h-[196px] shrink-0 flex-col justify-between overflow-hidden border-b border-white/[0.08] bg-[#0c0a0f] sm:min-h-[224px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src={project.coverImage}
            alt={project.coverAlt}
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0a0f] via-[#0c0a0f]/75 to-[#0c0a0f]/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0c0a0f]/90 via-[#0c0a0f]/45 to-transparent" />
        </div>

        <div className="relative z-20 flex items-center justify-between gap-4 px-5 pt-5 pb-2 sm:px-6 sm:pt-6">
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-[#d8aab8]">
            <span>{project.category}</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className="text-[#f5eef0]/90">{project.status ?? t.completed}</span>
            {project.extras.dataset && (
              <>
                <span aria-hidden="true" className="hidden text-white/30 sm:inline">·</span>
                <span className="hidden truncate text-[#b9acb2] sm:inline">{project.extras.dataset}</span>
              </>
            )}
          </div>

          <div className="relative z-30 flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleCopyProjectLink}
              aria-label={isAr ? 'نسخ رابط المشروع' : 'Copy project link'}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-black/55 px-3 text-xs font-medium text-[#f5eef0] backdrop-blur-md transition-colors hover:border-[#d8aab8] hover:text-[#d8aab8]"
            >
              {linkCopied ? (
                <Check className="h-3.5 w-3.5 text-[#d8aab8]" aria-hidden="true" />
              ) : (
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {linkCopied ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'مشاركة' : 'Share'}
              </span>
            </button>
            {project.extras.githubUrl && (
              <a
                href={project.extras.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-black/55 px-3 text-xs font-medium text-[#f5eef0] backdrop-blur-md transition-colors hover:border-[#d8aab8] hover:text-[#d8aab8]"
              >
                <GitHubMark />
                <span className="hidden sm:inline">{t.github}</span>
                <ExternalLink className="h-3 w-3 rtl:scale-x-[-1]" aria-hidden="true" />
              </a>
            )}
            {project.extras.driveUrl && (
              <a
                href={project.extras.driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-black/55 px-3 text-xs font-medium text-[#f5eef0] backdrop-blur-md transition-colors hover:border-[#d8aab8] hover:text-[#d8aab8]"
              >
                <span className="hidden sm:inline">{t.files}</span>
                <ExternalLink className="h-3 w-3 rtl:scale-x-[-1]" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={() => setFullscreen((v) => !v)}
              aria-label={
                fullscreen
                  ? isAr
                    ? 'إنهاء وضع العرض'
                    : 'Exit fullscreen'
                  : isAr
                    ? 'وضع العرض بملء الشاشة'
                    : 'Enter presentation mode'
              }
              className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-black/55 text-[#f5eef0] backdrop-blur-md transition-colors hover:border-[#d8aab8] hover:text-[#d8aab8] sm:inline-flex"
            >
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label={t.close}
              title={t.close}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-black/65 text-[#f5eef0] backdrop-blur-md transition-all hover:border-[#d8aab8] hover:bg-[#925b6d]/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8aab8]"
            >
              <X className="h-4 w-4 stroke-[2.25]" />
            </button>
          </div>
        </div>

        <div className="pointer-events-none relative z-10 px-5 pt-4 pb-5 sm:px-7 sm:pb-7">
          <h3
            id="project-modal-title"
            className="max-w-3xl font-display text-xl font-bold tracking-tight text-balance text-[#f5eef0] sm:text-3xl"
          >
            {project.title}
          </h3>
          <p className="mt-2 line-clamp-2 max-w-3xl text-xs leading-relaxed text-[#d2c3c9] sm:text-sm">
            {project.summary}
          </p>
        </div>
      </div>

      {/* Minimal Underline Tab Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 sm:px-7">
        <nav className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          {(['overview', 'sandbox', 'workflow', 'architecture'] as const).map((id) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`relative shrink-0 py-3.5 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm ${
                  active ? 'text-[var(--text-primary)]' : 'text-[var(--text-subtle)] hover:text-[var(--text-muted)]'
                }`}
              >
                {t.tabs[id]}
                {active && (
                  <motion.span
                    layoutId="dashboardTabIndicator"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent-main)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 py-2">
          <button
            type="button"
            onClick={() => (tourStep === null ? startTour() : stopTour())}
            aria-pressed={tourStep !== null}
            className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-all ${
              tourStep !== null
                ? 'border-[var(--accent-secondary)] bg-[var(--accent-strong)] text-[#F5EEF0] shadow-[0_0_16px_-4px_var(--accent-glow)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]'
            }`}
          >
            {tourStep !== null ? (
              <Pause className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Play className="h-3 w-3" aria-hidden="true" />
            )}
            <span>
              {tourStep !== null
                ? isAr
                  ? `إيقاف الجولة · ${tourStep + 1}/${tourSteps.length}`
                  : `Stop tour · ${tourStep + 1}/${tourSteps.length}`
                : isAr
                  ? 'جولة 30 ثانية'
                  : '30s tour'}
            </span>
          </button>
          <div className="hidden items-center gap-3 text-[11px] font-mono tabular-nums text-[var(--text-subtle)] md:flex">
            <span>{steps.length} {t.stages}</span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span>{project.tags.length} {t.technologies}</span>
          </div>
        </div>
      </div>

      {/* Prominent 30s Guided Walkthrough Banner */}
      <AnimatePresence initial={false}>
        {tourStep !== null && (
          <motion.div
            key="guided-tour-banner"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 shrink-0 border-b border-[var(--accent-main)]/40 bg-gradient-to-r from-[var(--accent-main)]/16 via-[var(--bg-inset)] to-[var(--lavender-accent)]/12"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-7">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-2 w-2 rounded-full bg-[var(--accent-main)] shadow-[0_0_8px_var(--accent-glow)]" />
                  <p className="font-mono text-[11px] font-bold tracking-wide text-[var(--accent-secondary)]">
                    {tourSteps[tourStep].title}
                  </p>
                  <div className="flex items-center gap-1" role="group" aria-label={isAr ? 'خطوات الجولة' : 'Tour steps'}>
                    {tourSteps.map((s, idx) => (
                      <button
                        key={s.tab}
                        type="button"
                        onClick={() => goToTourStep(idx, false)}
                        aria-label={s.title}
                        className={`h-1.5 cursor-pointer rounded-full transition-all ${
                          idx === tourStep
                            ? 'w-5 bg-[var(--accent-main)]'
                            : idx < tourStep
                              ? 'w-2.5 bg-[var(--accent-secondary)]/70'
                              : 'w-2.5 bg-[var(--border-strong)]/60 hover:bg-[var(--accent-secondary)]/50'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[var(--text-primary)] sm:text-[13px]">
                  {tourSteps[tourStep].body}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTourPlaying((p) => !p)}
                  aria-label={tourPlaying ? (isAr ? 'إيقاف مؤقت' : 'Pause tour') : (isAr ? 'تشغيل الجولة' : 'Play tour')}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]"
                >
                  {tourPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  disabled={tourStep === 0}
                  onClick={() => goToTourStep(tourStep - 1, false)}
                  className="inline-flex h-8 cursor-pointer items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  {t.prev}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (tourStep >= tourSteps.length - 1) {
                      stopTour();
                    } else {
                      goToTourStep(tourStep + 1);
                    }
                  }}
                  className="inline-flex h-8 cursor-pointer items-center rounded-md bg-[var(--accent-strong)] px-3 text-xs font-semibold text-[#F5EEF0] transition-opacity hover:opacity-90"
                >
                  {tourStep >= tourSteps.length - 1 ? (isAr ? 'إنهاء' : 'Finish') : t.next}
                </button>
                <button
                  type="button"
                  onClick={stopTour}
                  aria-label={isAr ? 'إغلاق الجولة' : 'Close tour'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[var(--text-subtle)] transition-colors hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="relative h-1 w-full overflow-hidden bg-[var(--border-subtle)]">
              <div
                style={{ width: `${((tourStep + 1) / tourSteps.length) * 100}%` }}
                className="h-full bg-gradient-to-r from-[var(--accent-main)] via-[var(--accent-secondary)] to-[var(--lavender-accent)] transition-all duration-500"
              />
              {tourPlaying && (
                <motion.div
                  key={`tour-tick-${tourStep}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 6.5, ease: 'linear' }}
                  style={{ originX: isAr ? 1 : 0 }}
                  className="pointer-events-none absolute inset-0 bg-white/30"
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scrollable Workspace Body */}
      <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">
        <AnimatePresence mode="wait">
          {tab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="space-y-6"
            >
              <VisualStoryPanel
                projectId={project.id}
                title={project.title}
                lang={lang}
                onOpenSandbox={() => setTab('sandbox')}
              />

              {renderAnalytics()}

              <BeforeAfterCompare projectId={project.id} lang={lang} />

              {project.outcome && (
                <div className="border-t border-[var(--border-subtle)] pt-5">
                  <p className="max-w-4xl text-sm leading-relaxed text-[var(--text-muted)]">
                    {project.outcome}
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {tab === 'sandbox' && (
            <motion.div
              key="sandbox"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              <ProjectNumericSandbox project={project} lang={lang} />
            </motion.div>
          )}

          {tab === 'workflow' && (
            <motion.div
              key="workflow"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="space-y-8"
            >
              <div className="grid gap-8 md:grid-cols-3">
                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <h4 className="font-display text-sm font-semibold text-[var(--accent-secondary)]">{t.challenge}</h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">{project.challenge}</p>
                </div>
                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <h4 className="font-display text-sm font-semibold text-[var(--accent-secondary)]">{t.approach}</h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">{project.action}</p>
                </div>
                {project.result && (
                  <div className="border-t border-[#d8aab8]/45 pt-4">
                    <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">{t.outcome}</h4>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-primary)]/90">{project.result}</p>
                  </div>
                )}
              </div>

              <div className="space-y-5 border-t border-[var(--border-subtle)] pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                    {t.pipelineTitle}
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safeIdx <= 0}
                      onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2.5 text-xs text-[var(--text-primary)] disabled:opacity-35"
                    >
                      {isAr ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
                      <span>{t.prev}</span>
                    </button>
                    <span className="font-mono text-xs tabular-nums text-[var(--text-subtle)]">
                      {safeIdx + 1}/{steps.length}
                    </span>
                    <button
                      type="button"
                      disabled={safeIdx >= steps.length - 1}
                      onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2.5 text-xs text-[var(--text-primary)] disabled:opacity-35"
                    >
                      <span>{t.next}</span>
                      {isAr ? <ArrowLeft className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {steps.map((st, idx) => {
                    const active = idx === safeIdx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setStepIdx(idx)}
                        className={`rounded-xl border p-4 text-start transition-colors ${
                          active
                            ? 'border-[#d8aab8]/60 bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--text-subtle)] hover:text-[var(--text-muted)]'
                        }`}
                      >
                        <span className="font-mono text-xs tabular-nums text-[var(--accent-secondary)]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed">{st}</p>
                      </button>
                    );
                  })}
                </div>

                <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-primary)]">
                  {steps[safeIdx]}
                </p>
              </div>
            </motion.div>
          )}

          {tab === 'architecture' && (
            <motion.div
              key="architecture"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="space-y-8"
            >
              {components.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                    {project.extras.componentsHeading ?? t.modulesTitle}
                  </h4>
                  <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                    {components.map((c) => (
                      <div key={c.title} className="grid gap-3 py-4 sm:grid-cols-[0.38fr_0.62fr]">
                        <p className="font-display text-sm font-semibold text-[var(--text-primary)]">{c.title}</p>
                        <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                          {c.points.map((pt) => (
                            <li key={pt}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {visualizations.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                    {t.vizTitle}
                  </h4>
                  <div className="grid gap-5 sm:grid-cols-3">
                    {visualizations.map((v) => (
                      <div key={v.title} className="border-t border-[var(--border-subtle)] pt-3">
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{v.title}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">{v.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3 border-t border-[var(--border-subtle)] pt-5">
                <h4 className="text-xs font-semibold text-[var(--accent-secondary)]">{t.stackTitle}</h4>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--text-muted)]">
                  {project.tags.map((tag, i) => (
                    <span key={tag} className="inline-flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
                        <span className="text-[var(--accent-secondary)]">
                          <TechIcon name={tag} />
                        </span>
                        {tag}
                      </span>
                      {i < project.tags.length - 1 && (
                        <span aria-hidden="true" className="text-white/25">·</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-7 border-t border-[var(--border-subtle)] pt-4 text-[11px] leading-relaxed text-[var(--text-subtle)]">
          {t.illustrativeNote}
        </p>

        {(onPrevProject || onNextProject) && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={onPrevProject}
              disabled={!onPrevProject}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] disabled:opacity-40"
            >
              {isAr ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
              <span>{isAr ? 'المشروع السابق' : 'Previous project'}</span>
            </button>
            {projectPosition && (
              <span className="font-mono text-xs tabular-nums text-[var(--text-subtle)]">
                {projectPosition}
              </span>
            )}
            <button
              type="button"
              onClick={onNextProject}
              disabled={!onNextProject}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] disabled:opacity-40"
            >
              <span>{isAr ? 'المشروع التالي' : 'Next project'}</span>
              {isAr ? <ArrowLeft className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
