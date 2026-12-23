import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import type { Language } from '../types/portfolio';

interface CompareRow {
  field: string;
  before: string;
  after: string;
}

interface CompareSpec {
  en: {
    heading: string;
    caption: string;
    beforeLabel: string;
    afterLabel: string;
    rows: CompareRow[];
  };
  ar: {
    heading: string;
    caption: string;
    beforeLabel: string;
    afterLabel: string;
    rows: CompareRow[];
  };
}

const COMPARE_SPECS: Record<string, CompareSpec> = {
  'home-credit-default-risk-eda': {
    en: {
      heading: 'Before vs. After: Data Cleaning',
      caption: 'Drag the handle to reveal how raw loan anomalies become clean, model-ready features.',
      beforeLabel: 'Raw Table',
      afterLabel: 'Engineered',
      rows: [
        { field: 'DAYS_BIRTH', before: '-12450 days', after: 'AGE_YEARS = 34.1' },
        { field: 'DAYS_EMPLOYED', before: '365243 (anomaly)', after: 'IS_ANOMALY_FLAG = 1' },
        { field: 'CODE_GENDER', before: '"XNA" (hidden null)', after: 'Explicit missing flag' },
        { field: 'FLAG_OWN_CAR', before: '"Y" / "N"', after: 'HAS_CAR = 1 / 0' },
      ],
    },
    ar: {
      heading: 'قبل وبعد: تنظيف البيانات وهندسة الخصائص',
      caption: 'اسحب الفاصل لترى كيف تتحول السجلات الخام الشاذة إلى خصائص نظيفة وجاهزة للتحليل.',
      beforeLabel: 'قبل التنظيف',
      afterLabel: 'بعد الهندسة',
      rows: [
        { field: 'DAYS_BIRTH', before: '-12450 يوم', after: 'AGE_YEARS = 34.1' },
        { field: 'DAYS_EMPLOYED', before: '365243 (شذوذ)', after: 'IS_ANOMALY_FLAG = 1' },
        { field: 'CODE_GENDER', before: '"XNA" (مفقود مخفي)', after: 'مؤشر مفقود صريح' },
        { field: 'FLAG_OWN_CAR', before: '"Y" / "N"', after: 'HAS_CAR = 1 / 0' },
      ],
    },
  },
  'online-retail-ii': {
    en: {
      heading: 'Before vs. After: Invoice Filtering',
      caption: 'Drag the handle to compare noisy raw invoices against verified seasonal records.',
      beforeLabel: 'Raw Invoices',
      afterLabel: 'Clean Ledger',
      rows: [
        { field: 'Invoice C536379', before: 'Qty: -1 (cancelled)', after: 'Excluded before aggregation' },
        { field: 'Price check', before: 'UnitPrice <= 0 rows', after: 'Strictly positive revenue' },
        { field: 'CustomerID', before: 'Missing / null entries', after: 'Consistent buyer IDs' },
        { field: 'Output', before: 'Skewed return spikes', after: 'Trustworthy monthly trends' },
      ],
    },
    ar: {
      heading: 'قبل وبعد: مرشح الفواتير',
      caption: 'اسحب الفاصل لمقارنة الفواتير الخام المشوّشة مع السجلات الصافية.',
      beforeLabel: 'فواتير خام',
      afterLabel: 'بعد التصفية',
      rows: [
        { field: 'فاتورة C536379', before: 'كمية: -1 (ملغاة)', after: 'مستبعدة قبل التجميع' },
        { field: 'فحص السعر', before: 'أسعار ≤ 0', after: 'إيرادات موجبة فقط' },
        { field: 'معرّف العميل', before: 'صفوف ناقصة (null)', after: 'معرّفات عملاء مكتملة' },
        { field: 'النتيجة', before: 'تشوّه بسبب المرتجعات', after: 'اتجاهات موسمية دقيقة' },
      ],
    },
  },
  'dry-bean-dataset': {
    en: {
      heading: 'Before vs. After: Feature Scaling',
      caption: 'Drag to see why scaling prevents huge pixel areas from drowning subtle shape ratios.',
      beforeLabel: 'Raw Magnitude',
      afterLabel: 'Scaled Range',
      rows: [
        { field: 'Area', before: '52,000 px²', after: 'Z ≈ -0.04' },
        { field: 'Perimeter', before: '880 px', after: 'Z ≈ +0.12' },
        { field: 'AspectRatio', before: '1.54 ratio', after: 'Z ≈ -0.17' },
        { field: 'Solidity', before: '0.987 ratio', after: 'Z ≈ +0.08' },
      ],
    },
    ar: {
      heading: 'قبل وبعد: توحيد المقاييس (Scaling)',
      caption: 'اسحب الفاصل لتشاهد كيف يصبح حجم المساحة ونسبة الشكل على نفس الوزن الرياضي.',
      beforeLabel: 'قبل التحجيم',
      afterLabel: 'بعد Z-Score',
      rows: [
        { field: 'المساحة (Area)', before: '52,000 px²', after: 'Z ≈ -0.04' },
        { field: 'المحيط (Perimeter)', before: '880 px', after: 'Z ≈ +0.12' },
        { field: 'نسبة الأبعاد', before: '1.54', after: 'Z ≈ -0.17' },
        { field: 'الصلابة (Solidity)', before: '0.987', after: 'Z ≈ +0.08' },
      ],
    },
  },
  'income-prediction': {
    en: {
      heading: 'Before vs. After: Leakage Prevention',
      caption: 'Drag to contrast pre-split preprocessing against an isolated Scikit-learn pipeline.',
      beforeLabel: 'Pre-Split Leak',
      afterLabel: 'Clean Pipeline',
      rows: [
        { field: 'Step 1', before: 'Scale entire dataset', after: 'Split train / test first' },
        { field: 'Scaler fit', before: 'Sees held-out test stats', after: 'Fit ONLY on training fold' },
        { field: 'Encoder fit', before: 'Learns test categories', after: 'Handles unseen safely' },
        { field: 'Reliability', before: 'Optimistically biased', after: 'True generalization check' },
      ],
    },
    ar: {
      heading: 'قبل وبعد: منع تسرب البيانات',
      caption: 'اسحب الفاصل لمقارنة المعالجة قبل التقسيم مع Pipeline معزول بالكامل.',
      beforeLabel: 'تسرب بيانات',
      afterLabel: 'Pipeline معزول',
      rows: [
        { field: 'الخطوة الأولى', before: 'تحجيم البيانات كلها', after: 'تقسيم التدريب والاختبار أولًا' },
        { field: 'تطبيق Scaler', before: 'يرى إحصائيات الاختبار', after: 'يُدرَّب على التدريب فقط' },
        { field: 'تطبيق Encoder', before: 'يتعلم فئات الاختبار', after: 'يتعامل بأمان مع القيم الجديدة' },
        { field: 'موثوقية التقييم', before: 'متحيزة ومتفائلة وهميًا', after: 'قياس حقيقي للتعميم' },
      ],
    },
  },
  'smartdoc-ai': {
    en: {
      heading: 'Before vs. After: AI Structuring',
      caption: 'Drag to compare raw unstructured text against organized metadata and read-only lookup.',
      beforeLabel: 'Raw Upload',
      afterLabel: 'Structured',
      rows: [
        { field: 'Content', before: 'Long unindexed paragraphs', after: 'Summary + bullet key points' },
        { field: 'Category', before: 'Unlabeled .txt file', after: 'Technical / Business / General' },
        { field: 'Storage', before: 'Loose local file', after: 'Indexed SQLite record' },
        { field: 'Agent access', before: 'Manual full-text reading', after: 'Read-only search & retrieve' },
      ],
    },
    ar: {
      heading: 'قبل وبعد: تنظيم المستندات',
      caption: 'اسحب الفاصل لمقارنة النص الخام مع البيانات المنظمة والبحث الآمن.',
      beforeLabel: 'ملف خام',
      afterLabel: 'منظم بالنظام',
      rows: [
        { field: 'المحتوى', before: 'فقرات طويلة غير مفهرسة', after: 'ملخص + نقاط رئيسية' },
        { field: 'التصنيف', before: 'ملف نصي بلا فئة', after: 'Technical / Business / General' },
        { field: 'التخزين', before: 'ملف عشوائي', after: 'سجل منظم في SQLite' },
        { field: 'الوصول', before: 'قراءة يدوية كاملة', after: 'وكيل بحث للقراءة فقط' },
      ],
    },
  },
};

export function BeforeAfterCompare({
  projectId,
  lang,
}: {
  projectId: string;
  lang: Language;
}) {
  const [split, setSplit] = useState(50);
  const spec = COMPARE_SPECS[projectId];
  if (!spec) return null;
  const copy = spec[lang];

  return (
    <section className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-3.5">
        <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          {copy.heading}
        </h4>
        <p className="text-xs text-[var(--text-subtle)]">{copy.caption}</p>
      </div>

      <div dir="ltr" className="relative select-none overflow-hidden">
        {/* AFTER layer (full base) */}
        <div className="bg-[var(--bg-inset)] p-5">
          <div className="mb-3 flex items-center justify-end">
            <span className="font-mono text-[11px] font-semibold text-[var(--accent-secondary)]">
              {copy.afterLabel}
            </span>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {copy.rows.map((r) => (
              <div
                key={r.field}
                className="flex items-center justify-between gap-4 py-2.5 text-xs"
              >
                <span className="font-mono text-[var(--text-subtle)]">{r.field}</span>
                <span className="text-end font-mono font-semibold text-[var(--accent-secondary)]">
                  {r.after}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* BEFORE layer (clipped from left up to split%) */}
        <div
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          className="absolute inset-0 bg-[var(--bg-card)] p-5"
        >
          <div className="mb-3 flex items-center justify-start">
            <span className="font-mono text-[11px] font-semibold text-[var(--text-subtle)]">
              {copy.beforeLabel}
            </span>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {copy.rows.map((r) => (
              <div
                key={r.field}
                className="flex items-center justify-between gap-4 py-2.5 text-xs"
              >
                <span className="font-mono text-[var(--text-muted)]">{r.field}</span>
                <span className="text-end font-mono text-[var(--text-subtle)] line-through decoration-[var(--border-strong)]">
                  {r.before}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Divider line + handle */}
        <div
          aria-hidden="true"
          style={{ left: `${split}%` }}
          className="pointer-events-none absolute inset-y-0 w-px bg-[var(--accent-secondary)]"
        >
          <div className="absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--accent-secondary)] bg-[var(--bg-card)] text-[var(--accent-secondary)] shadow-md">
            <MoveHorizontal className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Accessible range input spanning entire comparison */}
        <input
          type="range"
          min={8}
          max={92}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label={copy.heading}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </section>
  );
}
