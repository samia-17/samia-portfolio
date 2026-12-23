import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowDown, ArrowRight, ArrowUp, Check, Copy, Download, Lightbulb, RotateCcw } from 'lucide-react';
import type { Language, ProjectItem } from '../types/portfolio';

const ROSE = 'var(--accent-secondary)';
const ROSE_MID = '#a96f82';
const ROSE_DEEP = '#6d384c';
const LAVENDER = 'var(--lavender-accent)';
const MUTED_AXIS = '#a799a0';
const GRID_STROKE = 'var(--border-subtle)';

function SandboxTooltip({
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
              {typeof entry.value === 'number'
                ? entry.value.toLocaleString(undefined, { maximumFractionDigits: 2 })
                : entry.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function NumericControl({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (next: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label className="text-xs font-medium text-[var(--text-muted)]">{label}</label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const parsed = Number(e.target.value);
              if (Number.isFinite(parsed)) {
                onChange(Math.min(max, Math.max(min, parsed)));
              }
            }}
            className="w-24 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1 text-end font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)] focus:border-[var(--accent-secondary)] focus:outline-none"
          />
          {unit && <span className="font-mono text-[11px] text-[var(--text-subtle)]">{unit}</span>}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer accent-[var(--accent-main)]"
      />
    </div>
  );
}

function MetricReadout({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div className="border-t border-[var(--border-subtle)] pt-3">
      <p className="text-[11px] text-[var(--text-subtle)]">{label}</p>
      <p
        className={`mt-1 font-mono text-xl font-bold tabular-nums sm:text-2xl ${
          accent ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-primary)]'
        }`}
      >
        {value}
      </p>
      {hint && <p className="mt-0.5 text-[11px] text-[var(--text-subtle)]">{hint}</p>}
    </div>
  );
}

function ChoiceBar<T extends string>({
  options,
  value,
  onChange,
}: {
  options: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-inset)] p-1">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`min-h-[32px] rounded-md px-3 text-xs font-medium transition-colors ${
            opt.id === value
              ? 'bg-[var(--accent-strong)] text-[#F5EEF0] shadow-sm'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

interface SandboxPreset {
  id: string;
  label: string;
  apply: () => void;
}

interface ExportRow {
  metric: string;
  value: string;
}

function downloadCsv(filename: string, rows: ExportRow[]) {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const csv = ['Metric,Value', ...rows.map((r) => `${esc(r.metric)},${esc(r.value)}`)].join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

interface WhyChangedInfo {
  title: string;
  body: string;
  delta?: string;
  direction?: 'up' | 'down' | 'same';
}

interface WatchedInput {
  key: string;
  label: string;
  value: number | string | boolean;
  display?: string;
  whyUp: string;
  whyDown: string;
}

function useWhyChanged(
  lang: Language,
  inputs: WatchedInput[],
  outcomeLabel: string,
  outcomeValue: number,
  outcomeDisplay: string,
): WhyChangedInfo {
  const isAr = lang === 'ar';
  const prevInputsRef = useRef<Record<string, { value: number | string | boolean; display: string }>>({});
  const prevOutcomeRef = useRef<{ value: number; display: string }>({ value: outcomeValue, display: outcomeDisplay });
  const [info, setInfo] = useState<WhyChangedInfo | null>(null);

  useEffect(() => {
    const prev = prevInputsRef.current;
    const isFirst = Object.keys(prev).length === 0;

    if (isFirst) {
      const init: Record<string, { value: number | string | boolean; display: string }> = {};
      inputs.forEach((inp) => {
        init[inp.key] = { value: inp.value, display: inp.display ?? String(inp.value) };
      });
      prevInputsRef.current = init;
      prevOutcomeRef.current = { value: outcomeValue, display: outcomeDisplay };
      return;
    }

    const changed = inputs.filter((inp) => prev[inp.key]?.value !== inp.value);
    if (changed.length > 0) {
      const lead = changed[0];
      const oldDisp = prev[lead.key]?.display ?? '';
      const newDisp = lead.display ?? String(lead.value);
      const oldNum = typeof prev[lead.key]?.value === 'number' ? (prev[lead.key].value as number) : null;
      const newNum = typeof lead.value === 'number' ? lead.value : null;
      const wentUp =
        oldNum !== null && newNum !== null
          ? newNum > oldNum
          : typeof lead.value === 'boolean'
            ? lead.value
            : true;

      const oldOut = prevOutcomeRef.current;
      const dir: 'up' | 'down' | 'same' =
        Math.abs(outcomeValue - oldOut.value) < 0.0001
          ? 'same'
          : outcomeValue > oldOut.value
            ? 'up'
            : 'down';

      const multiNote =
        changed.length > 1
          ? isAr
            ? ` (ومعاه ${changed.length - 1} مدخل تاني في نفس السيناريو)`
            : ` (+${changed.length - 1} more in this scenario)`
          : '';

      const title = isAr
        ? `غيّرت «${lead.label}» من ${oldDisp} إلى ${newDisp}${multiNote}`
        : `Changed ${lead.label}: ${oldDisp} → ${newDisp}${multiNote}`;

      const body = wentUp ? lead.whyUp : lead.whyDown;
      const delta =
        oldOut.display !== outcomeDisplay
          ? `${outcomeLabel}: ${oldOut.display} → ${outcomeDisplay}`
          : `${outcomeLabel}: ${outcomeDisplay}`;

      setInfo({ title, body, delta, direction: dir });

      const nextMap: Record<string, { value: number | string | boolean; display: string }> = {};
      inputs.forEach((inp) => {
        nextMap[inp.key] = { value: inp.value, display: inp.display ?? String(inp.value) };
      });
      prevInputsRef.current = nextMap;
      prevOutcomeRef.current = { value: outcomeValue, display: outcomeDisplay };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputs.map((i) => `${i.key}:${String(i.value)}`).join('|'), outcomeValue, outcomeDisplay, isAr, lang]);

  return (
    info ?? {
      title: isAr ? 'ليه الرقم بيتغيّر؟' : 'Why does it change?',
      body: isAr
        ? 'جرّب تحرّك أي شريط أو تختار سيناريو جاهز، وهنا هشرحلك ببساطة إيه اللي اتغيّر وليه النتيجة اتحركت.'
        : 'Move any slider or pick a quick scenario to see a simple, plain-language explanation of what changed and why.',
      direction: 'same',
    }
  );
}

function SandboxShell({
  title,
  subtitle,
  disclaimer,
  onReset,
  lang,
  presets,
  insight,
  whyChanged,
  exportFilename,
  exportRows,
  controls,
  outputs,
  visual,
}: {
  title: string;
  subtitle: string;
  disclaimer: string;
  onReset: () => void;
  lang: Language;
  presets?: SandboxPreset[];
  insight?: string;
  whyChanged?: WhyChangedInfo;
  exportFilename?: string;
  exportRows?: ExportRow[];
  controls: React.ReactNode;
  outputs: React.ReactNode;
  visual: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!exportRows?.length) return;
    const summary = [
      title,
      '---',
      ...exportRows.map((r) => `${r.metric}: ${r.value}`),
      ...(insight ? ['', insight] : []),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-[var(--text-primary)] sm:text-lg">
            {title}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-subtle)]">{subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {exportRows && exportRows.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copied ? (lang === 'ar' ? 'تم النسخ' : 'Copied') : lang === 'ar' ? 'نسخ الملخص' : 'Copy summary'}</span>
              </button>
              {exportFilename && (
                <button
                  type="button"
                  onClick={() => downloadCsv(exportFilename, exportRows)}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>CSV</span>
                </button>
              )}
            </>
          )}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'ar' ? 'إعادة ضبط' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {presets && presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-[var(--text-subtle)]">
            {lang === 'ar' ? 'سيناريوهات سريعة:' : 'Quick scenarios:'}
          </span>
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={p.apply}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] hover:bg-[var(--bg-elevated)]"
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {whyChanged && (
        <div className="rounded-xl border border-[var(--accent-main)]/35 bg-gradient-to-r from-[var(--accent-main)]/12 via-[var(--bg-inset)] to-[var(--lavender-accent)]/10 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-secondary)]">
              <Lightbulb className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{whyChanged.title}</span>
            </div>
            {whyChanged.delta && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-[var(--text-primary)]">
                {whyChanged.direction === 'up' && (
                  <ArrowUp className="h-3 w-3 text-[var(--accent-secondary)]" aria-hidden="true" />
                )}
                {whyChanged.direction === 'down' && (
                  <ArrowDown className="h-3 w-3 text-[var(--lavender-accent)]" aria-hidden="true" />
                )}
                {whyChanged.direction === 'same' && (
                  <ArrowRight className="h-3 w-3 text-[var(--text-subtle)]" aria-hidden="true" />
                )}
                <span>{whyChanged.delta}</span>
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-primary)]">
            {whyChanged.body}
          </p>
        </div>
      )}

      {insight && (
        <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
          {insight}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
        <div className="space-y-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-5">
          {controls}
        </div>
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{outputs}</div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-5">
            {visual}
          </div>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-[var(--text-subtle)]">{disclaimer}</p>
    </div>
  );
}

/* 1. AEROTRUST */
function AerotrustSandbox({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [fault, setFault] = useState<'drift' | 'spike' | 'stuck'>('drift');
  const [magnitude, setMagnitude] = useState(4.5);
  const [onset, setOnset] = useState(11);
  const [noise, setNoise] = useState(0.4);
  const [threshold, setThreshold] = useState(1.8);

  const reset = () => {
    setFault('drift');
    setMagnitude(4.5);
    setOnset(11);
    setNoise(0.4);
    setThreshold(1.8);
  };

  const { data, peakResidual, flaggedCount, firstFlag } = useMemo(() => {
    let peak = 0;
    let flagged = 0;
    let first: number | null = null;
    const rows = Array.from({ length: 28 }, (_, i) => {
      const t = i / 27;
      const twin = 2 + Math.sin(t * Math.PI * 2.2) * 3.5 + Math.cos(t * Math.PI * 4) * 0.5;
      const detNoise = Math.sin(i * 12.9898) * noise;
      let observed = twin + detNoise;
      if (fault === 'drift' && i >= onset) {
        observed -= ((i - onset) / Math.max(1, 27 - onset)) * magnitude;
      } else if (fault === 'spike' && (i === onset || i === onset + 1)) {
        observed += i === onset ? magnitude : magnitude * 0.6;
      } else if (fault === 'stuck' && i >= onset) {
        const lockT = onset / 27;
        observed = 2 + Math.sin(lockT * Math.PI * 2.2) * 3.5;
      }
      const residual = Math.abs(observed - twin);
      if (residual > peak) peak = residual;
      if (residual > threshold) {
        flagged += 1;
        if (first === null) first = i + 1;
      }
      return {
        step: `T${String(i + 1).padStart(2, '0')}`,
        twin: Number(twin.toFixed(2)),
        observed: Number(observed.toFixed(2)),
        residual: Number(residual.toFixed(2)),
      };
    });
    return { data: rows, peakResidual: peak, flaggedCount: flagged, firstFlag: first };
  }, [fault, magnitude, noise, onset, threshold]);

  const whyChanged = useWhyChanged(
    lang,
    [
      {
        key: 'fault',
        label: isAr ? 'نوع العطل' : 'Fault type',
        value: fault,
        whyUp: isAr
          ? 'كل نوع عطل بيغيّر شكل الفرق عن المرجع: الانحراف بيزيد تدريجيًا، القفزة بتعمل ارتفاع مفاجئ، والتجمّد بيثبت القراءة بينما الطيارة بتتحرك.'
          : 'Each fault shapes the residual differently: drift grows gradually, spikes jump abruptly, and stuck locks the sensor while the aircraft moves.',
        whyDown: isAr
          ? 'كل نوع عطل بيغيّر شكل الفرق عن المرجع: الانحراف بيزيد تدريجيًا، القفزة بتعمل ارتفاع مفاجئ، والتجمّد بيثبت القراءة بينما الطيارة بتتحرك.'
          : 'Each fault shapes the residual differently: drift grows gradually, spikes jump abruptly, and stuck locks the sensor while the aircraft moves.',
      },
      {
        key: 'magnitude',
        label: isAr ? 'شدة العطل' : 'Fault magnitude',
        value: magnitude,
        display: `${magnitude}°`,
        whyUp: isAr
          ? 'زيادة شدة العطل بتكبّر المسافة بين قراءة المستشعر والمرجع الرقمي، فبيظهر التنبيه أسرع وبيزيد عدد الخطوات المرصودة.'
          : 'Increasing fault magnitude widens the gap between observed sensor readings and the digital twin, causing earlier alerts and more flagged steps.',
        whyDown: isAr
          ? 'تقليل شدة العطل بيقرّب قراءة المستشعر من المرجع الرقمي، فالفروق بتصغر وممكن تفضل تحت حد التنبيه.'
          : 'Lowering fault magnitude brings sensor readings closer to the digital twin baseline, reducing residual spikes and alerts.',
      },
      {
        key: 'onset',
        label: isAr ? 'بداية العطل' : 'Fault onset',
        value: onset,
        display: `T${String(onset).padStart(2, '0')}`,
        whyUp: isAr
          ? 'تأخير بداية العطل بيقلّل عدد الخطوات المتأثرة قبل نهاية الرحلة، فمؤشر التنبيه بيظهر متأخر.'
          : 'Delaying the onset shortens the remaining window, so fewer steps are affected and the first alert shifts later.',
        whyDown: isAr
          ? 'تبكير بداية العطل بيدي الانحراف وقت أطول يتراكم، فالتنبيه بيظهر بدري أكتر.'
          : 'Starting the fault earlier gives residuals more time to accumulate, triggering alerts sooner.',
      },
      {
        key: 'noise',
        label: isAr ? 'الضوضاء' : 'Sensor noise',
        value: noise,
        display: `${noise}°`,
        whyUp: isAr
          ? 'زيادة الضوضاء العشوائية بتهزّ الإشارة فوق وتحت، وده ممكن يطلق تنبيهات كاذبة لو حد الكشف قريب أوي.'
          : 'More sensor noise makes readings fluctuate sharply, increasing the chance of false alarms if the threshold is set too low.',
        whyDown: isAr
          ? 'تقليل الضوضاء بينضّف الإشارة، فبيبقى أسهل نفرّق بين العطل الحقيقي والتذبذب الطبيعي.'
          : 'Less noise produces a cleaner signal, making genuine faults much easier to separate from normal fluctuations.',
      },
      {
        key: 'threshold',
        label: isAr ? 'حد التنبيه' : 'Alert threshold',
        value: threshold,
        display: `${threshold}°`,
        whyUp: isAr
          ? 'رفع حد التنبيه بيخلّي النظام أهدأ ويقلّل التنبيهات الكاذبة، بس ممكن يفوّت أعطال خفيفة في بدايتها.'
          : 'Raising the threshold reduces false alarms, but subtle early-stage faults may stay undetected longer.',
        whyDown: isAr
          ? 'خفض حد التنبيه بيخلّي النظام حساس جدًا لأي فرق بسيط، فبيكشف الأعطال أسرع لكن بيكون أكثر عرضة للتنبيهات الكاذبة.'
          : 'Lowering the threshold makes detection more sensitive so faults flag faster, at the cost of extra false positives.',
      },
    ],
    isAr ? 'الخطوات المرصودة' : 'Flagged',
    flaggedCount,
    `${flaggedCount}/28`,
  );

  return (
    <SandboxShell
      lang={lang}
      whyChanged={whyChanged}
      onReset={reset}
      exportFilename="aerotrust-scenario.csv"
      exportRows={[
        { metric: 'Fault Type', value: fault },
        { metric: 'Magnitude (deg)', value: String(magnitude) },
        { metric: 'Onset Step', value: `T${String(onset).padStart(2, '0')}` },
        { metric: 'Noise (deg)', value: String(noise) },
        { metric: 'Threshold (deg)', value: String(threshold) },
        { metric: 'Peak Residual (deg)', value: peakResidual.toFixed(2) },
        { metric: 'Flagged Steps', value: `${flaggedCount}/28` },
        { metric: 'First Alert', value: firstFlag ? `T${String(firstFlag).padStart(2, '0')}` : 'None' },
      ]}
      presets={[
        {
          id: 'nominal',
          label: isAr ? 'طيران طبيعي' : 'Nominal flight',
          apply: () => { setFault('drift'); setMagnitude(0.5); setNoise(0.2); setThreshold(1.8); setOnset(12); },
        },
        {
          id: 'drift',
          label: isAr ? 'انحراف تدريجي' : 'Gradual drift',
          apply: () => { setFault('drift'); setMagnitude(5.5); setNoise(0.3); setThreshold(1.8); setOnset(10); },
        },
        {
          id: 'spike',
          label: isAr ? 'قفزة مفاجئة' : 'Critical spike',
          apply: () => { setFault('spike'); setMagnitude(8.5); setNoise(0.4); setThreshold(1.8); setOnset(14); },
        },
      ]}
      insight={
        flaggedCount > 0
          ? isAr
            ? `تجاوز الانحراف حد الكشف (${threshold}°) في ${flaggedCount} خطوة، وبدأ أول تنبيه عند T${String(firstFlag).padStart(2, '0')}.`
            : `Residuals breached the ${threshold}° threshold across ${flaggedCount} steps, with first alert at T${String(firstFlag).padStart(2, '0')}.`
          : isAr
            ? `جميع القراءات داخل النطاق الآمن أقل من حد التنبيه (${threshold}°).`
            : `All sensor readings stay within the ${threshold}° baseline envelope.`
      }
      title={isAr ? 'مختبر حقن أعطال المستشعر بالأرقام' : 'Interactive Sensor Fault Lab'}
      subtitle={
        isAr
          ? 'غيّر شدة العطل ولحظة بدايته وحد الكشف لتشاهد متى يطلق التوأم الرقمي التنبيه.'
          : 'Adjust fault magnitude, onset step, noise, and threshold to see when residuals trigger detection.'
      }
      disclaimer={
        isAr
          ? 'محاكاة تعليمية مبنية على مقارنة الإشارة بالمرجع الرقمي (ليست اتصالًا مباشرًا بمحرك JSBSim).'
          : 'Client-side residual simulation illustrating digital-twin fault logic (not connected to a live JSBSim backend).'
      }
      controls={
        <>
          <ChoiceBar
            value={fault}
            onChange={setFault}
            options={[
              { id: 'drift', label: isAr ? 'انحراف' : 'Drift' },
              { id: 'spike', label: isAr ? 'قفزة' : 'Spike' },
              { id: 'stuck', label: isAr ? 'تجمّد' : 'Stuck' },
            ]}
          />
          <NumericControl label={isAr ? 'شدة العطل' : 'Fault magnitude'} value={magnitude} min={0.5} max={10} step={0.5} unit="°" onChange={setMagnitude} />
          <NumericControl label={isAr ? 'بداية العطل (الخطوة)' : 'Fault onset step'} value={onset} min={4} max={22} step={1} onChange={setOnset} />
          <NumericControl label={isAr ? 'مستوى الضوضاء' : 'Sensor noise'} value={noise} min={0} max={2} step={0.1} unit="°" onChange={setNoise} />
          <NumericControl label={isAr ? 'حد إطلاق التنبيه' : 'Alert threshold'} value={threshold} min={0.5} max={6} step={0.1} unit="°" onChange={setThreshold} />
        </>
      }
      outputs={
        <>
          <MetricReadout label={isAr ? 'أقصى انحراف' : 'Peak residual'} value={`${peakResidual.toFixed(2)}°`} accent />
          <MetricReadout label={isAr ? 'الخطوات المرصودة' : 'Flagged steps'} value={`${flaggedCount}/28`} />
          <MetricReadout
            label={isAr ? 'أول كشف' : 'First alert'}
            value={firstFlag ? `T${String(firstFlag).padStart(2, '0')}` : isAr ? 'لا يوجد' : 'None'}
          />
          <MetricReadout
            label={isAr ? 'الحالة' : 'Status'}
            value={flaggedCount > 0 ? (isAr ? 'تنبيه عطل' : 'Alert') : isAr ? 'طبيعي' : 'Nominal'}
            accent={flaggedCount > 0}
          />
        </>
      }
      visual={
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
              <CartesianGrid stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="step" stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} interval={4} />
              <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip content={<SandboxTooltip suffix="°" />} />
              <ReferenceLine y={threshold} stroke={ROSE} strokeDasharray="4 4" label={{ value: `${threshold}°`, fill: ROSE, fontSize: 10, position: 'insideTopRight' }} />
              <Bar dataKey="residual" name={isAr ? 'الانحراف' : 'Residual'} radius={[3, 3, 0, 0]}>
                {data.map((row, idx) => (
                  <Cell key={idx} fill={row.residual > threshold ? ROSE : ROSE_DEEP} />
                ))}
              </Bar>
              <Line type="monotone" dataKey="observed" name={isAr ? 'المستشعر' : 'Observed'} stroke={LAVENDER} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="twin" name={isAr ? 'المرجع' : 'Twin'} stroke="var(--text-primary)" strokeWidth={1.5} strokeDasharray="4 3" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      }
    />
  );
}

/* 2. AIRCRAFT FUEL STABILITY */
function FuelStabilitySandbox({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [aircraft, setAircraft] = useState<'f16' | 'c130'>('f16');
  const [fuel, setFuel] = useState(1400);
  const [aoa, setAoa] = useState(5);
  const [speed, setSpeed] = useState(250);

  const reset = () => {
    setAircraft('f16');
    setFuel(1400);
    setAoa(5);
    setSpeed(250);
  };

  const f = aircraft === 'f16' ? 1 : 0.72;
  const burn = (3000 - fuel) / 3000;
  const cg = 31.2 + burn * 4.9 * f;
  const np = aircraft === 'f16' ? 34.4 : 36.2;
  const staticMargin = np - cg;
  const cma = -0.44 + Math.pow(burn, 1.15) * 0.62 * f + (aoa - 5) * 0.015;
  const trim = -1.2 - burn * 2.8 * f - (aoa - 5) * 0.42 + (speed - 250) * 0.004;
  const regime =
    cma < -0.05
      ? isAr
        ? 'مستقر'
        : 'Stable'
      : cma <= 0.05
        ? isAr
          ? 'قريب من التعادل'
          : 'Near neutral'
        : isAr
          ? 'غير مستقر'
          : 'Unstable';

  const curve = useMemo(
    () =>
      Array.from({ length: 13 }, (_, i) => {
        const mass = 3000 - i * 250;
        const b = (3000 - mass) / 3000;
        return {
          mass,
          cma: Number((-0.44 + Math.pow(b, 1.15) * 0.62 * f + (aoa - 5) * 0.015).toFixed(3)),
          margin: Number((np - (31.2 + b * 4.9 * f)).toFixed(2)),
        };
      }),
    [aoa, f, np],
  );

  const whyChanged = useWhyChanged(
    lang,
    [
      {
        key: 'aircraft',
        label: isAr ? 'نوع الطائرة' : 'Aircraft',
        value: aircraft.toUpperCase(),
        whyUp: isAr
          ? 'كل طائرة لها توزيع وزن ونقطة تعادل مختلفة؛ F-16 حساسيتها أكبر لحركة مركز الثقل مقارنة بـ C-130.'
          : 'Each airframe has its own mass distribution and neutral point; F-16 reacts more sensitively to CG shift than C-130.',
        whyDown: isAr
          ? 'كل طائرة لها توزيع وزن ونقطة تعادل مختلفة؛ F-16 حساسيتها أكبر لحركة مركز الثقل مقارنة بـ C-130.'
          : 'Each airframe has its own mass distribution and neutral point; F-16 reacts more sensitively to CG shift than C-130.',
      },
      {
        key: 'fuel',
        label: isAr ? 'الوقود المتبقي' : 'Fuel remaining',
        value: fuel,
        display: `${fuel} kg`,
        whyUp: isAr
          ? 'زيادة الوقود بتقدّم مركز الثقل (CG) للأمام بعيدًا عن نقطة التعادل، فالاتزان الطولي بيزيد والطيارة بتبقى أهدى.'
          : 'More fuel moves CG forward away from the neutral point, increasing static margin and longitudinal stability.',
        whyDown: isAr
          ? 'نقص الوقود بيرجّع مركز الثقل للخلف ناحية نقطة التعادل، فهامش الاستقرار بيقلّ وCmα بتقرب من الصفر أو الموجب وتحتاج دفة أكبر.'
          : 'Burning fuel shifts CG aft toward the neutral point, shrinking static margin and nudging Cmα toward neutral/unstable.',
      },
      {
        key: 'aoa',
        label: isAr ? 'زاوية الهجوم' : 'Angle of attack',
        value: aoa,
        display: `${aoa}°`,
        whyUp: isAr
          ? 'رفع زاوية الهجوم بيزوّد القوى الهوائية على الأجنحة والذيل، فبيحتاج تعويض أكبر من المصعد (δe) للحفاظ على الاتزان.'
          : 'Higher angle of attack increases pitching moment demand, requiring more elevator trim deflection to keep balance.',
        whyDown: isAr
          ? 'خفض زاوية الهجوم بيقلّل الحمل الهوائي، فتعويض الدفة المطلوب بيخفّ.'
          : 'Lower angle of attack reduces aerodynamic moment, easing the required elevator trim angle.',
      },
      {
        key: 'speed',
        label: isAr ? 'السرعة الهوائية' : 'Airspeed',
        value: speed,
        display: `${speed} kt`,
        whyUp: isAr
          ? 'زيادة السرعة بتقوّي كفاءة أسطح التحكم الهوائية، فحركة بسيطة من المصعد بتكفي لضبط الاتزان.'
          : 'Higher airspeed boosts control-surface effectiveness, so smaller trim adjustments hold the same balance.',
        whyDown: isAr
          ? 'السرعة الأبطأ بتقلّل ضغط الهواء على الذيل، فبتحتاج انحراف مصعد أكبر نسبيًا.'
          : 'Lower airspeed lowers airflow pressure over the tail, demanding slightly larger trim correction.',
      },
    ],
    'Cmα',
    cma,
    cma.toFixed(3),
  );

  return (
    <SandboxShell
      lang={lang}
      whyChanged={whyChanged}
      onReset={reset}
      exportFilename="fuel-stability-scenario.csv"
      exportRows={[
        { metric: 'Aircraft', value: aircraft.toUpperCase() },
        { metric: 'Fuel Remaining (kg)', value: String(fuel) },
        { metric: 'Angle of Attack (deg)', value: String(aoa) },
        { metric: 'Airspeed (kt)', value: String(speed) },
        { metric: 'CG Position (% MAC)', value: cg.toFixed(2) },
        { metric: 'Static Margin (% MAC)', value: staticMargin.toFixed(2) },
        { metric: 'Cm_alpha', value: cma.toFixed(3) },
        { metric: 'Elevator Trim (deg)', value: trim.toFixed(2) },
        { metric: 'Regime', value: regime },
      ]}
      presets={[
        {
          id: 'full',
          label: isAr ? 'خزان ممتلئ' : 'Full tank',
          apply: () => { setAircraft('f16'); setFuel(3000); setAoa(5); setSpeed(250); },
        },
        {
          id: 'cruise',
          label: isAr ? 'منتصف الرحلة' : 'Mid-cruise',
          apply: () => { setAircraft('f16'); setFuel(1200); setAoa(5); setSpeed(280); },
        },
        {
          id: 'empty',
          label: isAr ? 'قرب نفاد الوقود' : 'Near empty CG',
          apply: () => { setAircraft('f16'); setFuel(200); setAoa(7); setSpeed(210); },
        },
      ]}
      insight={
        cma > 0.05
          ? isAr
            ? `انخفاض الوقود دفع مركز الثقل إلى ${cg.toFixed(1)}% MAC وأصبحت Cmα موجبة (+${cma.toFixed(2)}) مما يعني احتياجًا أكبر للتعويض والتحكم.`
            : `Lower fuel shifted CG aft to ${cg.toFixed(1)}% MAC, pushing Cmα positive (+${cma.toFixed(2)}) into the unstable regime.`
          : isAr
            ? `الطائرة في نطاق ${regime} مع هامش استقرار ${staticMargin.toFixed(2)}% MAC وانحراف مصعد ${trim.toFixed(2)}°.`
            : `Aircraft sits in the ${regime.toLowerCase()} regime with ${staticMargin.toFixed(2)}% MAC static margin and ${trim.toFixed(2)}° trim.`
      }
      title={isAr ? 'حاسبة استهلاك الوقود ومركز الثقل' : 'Fuel Burn & CG Trim Calculator'}
      subtitle={
        isAr
          ? 'أدخل كتلة الوقود وزاوية الهجوم والسرعة لترى لحظيًا أثرها على الاتزان الطولي.'
          : 'Test fuel mass, angle of attack, and airspeed to observe CG shift and trim balance.'
      }
      disclaimer={
        isAr
          ? 'معادلات اتزان مبسّطة لتوضيح العلاقة الفيزيائية بين الوقود وCG والمصعد (ليست بديلًا عن بيانات اعتماد طيران).'
          : 'Conceptual longitudinal balance model illustrating how fuel burn shifts CG, Cmα, and trim.'
      }
      controls={
        <>
          <ChoiceBar
            value={aircraft}
            onChange={setAircraft}
            options={[
              { id: 'f16', label: 'F-16' },
              { id: 'c130', label: 'C-130' },
            ]}
          />
          <NumericControl label={isAr ? 'الوقود المتبقي' : 'Fuel remaining'} value={fuel} min={0} max={3000} step={50} unit="kg" onChange={setFuel} />
          <NumericControl label={isAr ? 'زاوية الهجوم (AoA)' : 'Angle of attack'} value={aoa} min={0} max={12} step={0.5} unit="°" onChange={setAoa} />
          <NumericControl label={isAr ? 'السرعة الهوائية' : 'Airspeed'} value={speed} min={120} max={400} step={10} unit="kt" onChange={setSpeed} />
          <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
            <div className="flex justify-between font-mono text-[10.5px] text-[var(--text-subtle)]">
              <span>28% MAC</span>
              <span>NP {np.toFixed(1)}%</span>
              <span>38% MAC</span>
            </div>
            <div className="relative h-2.5 rounded-full bg-white/[0.08]">
              <div
                style={{ left: `${((np - 28) / 10) * 100}%` }}
                className="absolute inset-y-0 w-0.5 bg-[#c4b5fd]"
              />
              <div
                style={{ left: `${Math.min(100, Math.max(0, ((cg - 28) / 10) * 100))}%` }}
                className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0c0a0f] bg-[#d8aab8]"
              />
            </div>
          </div>
        </>
      }
      outputs={
        <>
          <MetricReadout label={isAr ? 'موقع CG' : 'CG position'} value={`${cg.toFixed(2)}%`} hint="% MAC" />
          <MetricReadout label={isAr ? 'هامش الاستقرار' : 'Static margin'} value={`${staticMargin.toFixed(2)}%`} accent={staticMargin < 0} />
          <MetricReadout label="Cmα" value={cma.toFixed(3)} accent={cma > 0} />
          <MetricReadout label={isAr ? 'انحراف المصعد' : 'Trim δe'} value={`${trim.toFixed(2)}°`} hint={regime} />
        </>
      }
      visual={
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={curve} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="sbFuelGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={ROSE} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={ROSE} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="mass" stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip content={<SandboxTooltip />} />
              <ReferenceLine y={0} stroke={LAVENDER} strokeDasharray="4 4" label={{ value: 'Cmα = 0', fill: LAVENDER, fontSize: 10, position: 'insideTopRight' }} />
              <ReferenceLine x={Math.round(fuel / 250) * 250} stroke="var(--text-primary)" strokeDasharray="3 3" />
              <Area type="monotone" dataKey="cma" name="Cmα" stroke={ROSE} strokeWidth={2.2} fill="url(#sbFuelGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      }
    />
  );
}

/* 3. HOME CREDIT EDA */
function HomeCreditSandbox({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [daysBirth, setDaysBirth] = useState(-12450);
  const [daysEmployed, setDaysEmployed] = useState(-2150);
  const [income, setIncome] = useState(180000);
  const [credit, setCredit] = useState(540000);
  const [annuity, setAnnuity] = useState(27000);
  const [ownsCar, setOwnsCar] = useState(true);

  const reset = () => {
    setDaysBirth(-12450);
    setDaysEmployed(-2150);
    setIncome(180000);
    setCredit(540000);
    setAnnuity(27000);
    setOwnsCar(true);
  };

  const ageYears = Math.abs(daysBirth) / 365.25;
  const isAnom = daysEmployed === 365243;
  const employedYears = isAnom ? 0 : Math.abs(daysEmployed) / 365.25;
  const creditRatio = credit / Math.max(1, income);
  const annuityShare = (annuity / Math.max(1, income)) * 100;

  const chartData = [
    { name: isAr ? 'خط الأساس الموثّق' : 'Dataset base', value: 8.07, color: ROSE_MID },
    { name: isAr ? 'نسبة القرض/الدخل × 2' : 'Debt ratio scale', value: Number(Math.min(45, creditRatio * 2.2).toFixed(2)), color: ROSE },
    { name: isAr ? 'نسبة القسط للدخل' : 'Annuity % income', value: Number(Math.min(60, annuityShare).toFixed(2)), color: LAVENDER },
  ];

  const whyChanged = useWhyChanged(
    lang,
    [
      {
        key: 'daysBirth',
        label: 'DAYS_BIRTH',
        value: daysBirth,
        display: `${daysBirth} d`,
        whyUp: isAr
          ? 'الرقم ده بيتخزّن بالسالب في البيانات الأصلية؛ كل ما يقرب من الصفر معناه عمر المتقدم أصغر.'
          : 'Age is stored negatively in the raw table; moving closer to zero means a younger applicant.',
        whyDown: isAr
          ? 'كل ما DAYS_BIRTH يبعد بالسالب، معناه عمر المتقدم أكبر وعدد سنين الخبرة المحتمل بيزيد.'
          : 'Moving DAYS_BIRTH further negative represents an older applicant.',
      },
      {
        key: 'daysEmployed',
        label: 'DAYS_EMPLOYED',
        value: daysEmployed,
        display: isAnom ? '365243' : `${daysEmployed} d`,
        whyUp: isAr
          ? isAnom
            ? '365243 قيمة شاذة مش معناها ألف سنة شغل! عشان كده بنعزلها كـ FLAG=1 ونصفّر السنوات عشان ما تخربش المتوسط.'
            : 'كل ما القيمة تقرب من الصفر معناه فترة شغل أقصر في الوظيفة الحالية.'
          : isAnom
            ? '365243 is a sentinel anomaly, not 1,000 working years — isolating it as FLAG=1 protects averages and models.'
            : 'Values closer to zero correspond to shorter current employment tenure.',
        whyDown: isAr
          ? 'القيمة الأبعد بالسالب معناها عدد سنوات عمل واستقرار وظيفي أطول.'
          : 'More negative values translate into longer documented employment tenure.',
      },
      {
        key: 'income',
        label: isAr ? 'الدخل السنوي' : 'Annual income',
        value: income,
        display: `$${income.toLocaleString()}`,
        whyUp: isAr
          ? 'زيادة الدخل بتقلّل نسبة القرض والقسط من الدخل، فعبء السداد الشهري بيبان أخف.'
          : 'Higher income shrinks both credit-to-income and annuity-share ratios, lowering repayment pressure.',
        whyDown: isAr
          ? 'نقص الدخل بيرفع نسبة القرض والقسط مقارنة بالدخل، فمؤشر عبء السداد بيعلى بسرعة.'
          : 'Lower income inflates debt and annuity ratios, signaling tighter repayment capacity.',
      },
      {
        key: 'credit',
        label: isAr ? 'مبلغ القرض' : 'Loan amount',
        value: credit,
        display: `$${credit.toLocaleString()}`,
        whyUp: isAr
          ? 'زيادة القرض مع ثبات الدخل بترفع نسبة القرض/الدخل مباشرة، ودي من أهم الإشارات في تقييم المخاطر.'
          : 'A larger loan against the same income directly increases the credit-to-income ratio.',
        whyDown: isAr
          ? 'تقليل مبلغ القرض بيخفف نسبة المديونية مقارنة بدخل المتقدم.'
          : 'Reducing the loan amount lowers the overall debt ratio relative to income.',
      },
      {
        key: 'annuity',
        label: isAr ? 'قيمة القسط' : 'Annuity',
        value: annuity,
        display: `$${annuity.toLocaleString()}`,
        whyUp: isAr
          ? 'زيادة القسط بتاخد نسبة أكبر من الدخل كل سنة، فبتقلّل الهامش المالي المتبقي للمتقدم.'
          : 'A higher annuity consumes a bigger slice of annual income each year.',
        whyDown: isAr
          ? 'تخفيض القسط بيزوّد المساحة المالية المريحة في ميزانية المتقدم.'
          : 'A smaller annuity leaves more disposable room in the applicant’s budget.',
      },
      {
        key: 'ownsCar',
        label: 'HAS_CAR',
        value: ownsCar,
        display: ownsCar ? '1' : '0',
        whyUp: isAr
          ? 'تحويل YES/NO إلى 1 بيجهّز العمود عشان نماذج الذكاء الاصطناعي تقدر تقرأه كرقم.'
          : 'Encoding car ownership as 1 lets machine learning models consume this signal numerically.',
        whyDown: isAr
          ? 'تحويل القيمة إلى 0 بيوضّح غياب السيارة بشكل رقمي نظيف من غير قيم نصية.'
          : 'Encoding car ownership as 0 cleanly represents no car without raw text strings.',
      },
    ],
    'CREDIT / INCOME',
    creditRatio,
    `${creditRatio.toFixed(2)}×`,
  );

  return (
    <SandboxShell
      lang={lang}
      whyChanged={whyChanged}
      onReset={reset}
      exportFilename="home-credit-features.csv"
      exportRows={[
        { metric: 'AGE_YEARS', value: ageYears.toFixed(1) },
        { metric: 'DAYS_EMPLOYED', value: String(daysEmployed) },
        { metric: 'IS_ANOMALY_365243', value: isAnom ? '1' : '0' },
        { metric: 'AMT_INCOME_TOTAL', value: String(income) },
        { metric: 'AMT_CREDIT', value: String(credit) },
        { metric: 'CREDIT_TO_INCOME', value: creditRatio.toFixed(2) },
        { metric: 'ANNUITY_PCT_INCOME', value: `${annuityShare.toFixed(1)}%` },
        { metric: 'HAS_CAR', value: ownsCar ? '1' : '0' },
      ]}
      presets={[
        {
          id: 'std',
          label: isAr ? 'متقدم عادي' : 'Standard profile',
          apply: () => { setDaysBirth(-13140); setDaysEmployed(-2600); setIncome(200000); setCredit(520000); setAnnuity(26000); setOwnsCar(true); },
        },
        {
          id: 'anom',
          label: isAr ? 'شذوذ 365243' : '365243 anomaly',
          apply: () => { setDaysBirth(-22000); setDaysEmployed(365243); setIncome(110000); setCredit(420000); setAnnuity(24000); setOwnsCar(false); },
        },
        {
          id: 'burden',
          label: isAr ? 'عبء قرض مرتفع' : 'High debt burden',
          apply: () => { setDaysBirth(-9800); setDaysEmployed(-600); setIncome(90000); setCredit(750000); setAnnuity(42000); setOwnsCar(false); },
        },
      ]}
      insight={
        isAnom
          ? isAr
            ? 'تم اكتشاف القيمة الشاذة 365243 وعزلها كمؤشر ثنائي (FLAG=1) حتى لا تشوّه متوسط سنوات الخبرة.'
            : 'Detected anomalous sentinel 365243 and isolated it as FLAG=1 instead of corrupting numeric years.'
          : isAr
            ? `إجمالي القرض يعادل ${creditRatio.toFixed(2)}× من الدخل السنوي، وقيمة القسط تمثل ${annuityShare.toFixed(1)}% منه.`
            : `Credit equals ${creditRatio.toFixed(2)}× annual income, with annuity consuming ${annuityShare.toFixed(1)}% of income.`
      }
      title={isAr ? 'مختبر هندسة خصائص القروض بالأرقام' : 'Feature Engineering Calculator'}
      subtitle={
        isAr
          ? 'أدخل أرقام متقدم حقيقي أو اضغط زر القيمة الشاذة 365243 لترى كيف يتحول الصف الخام لخصائص نظيفة.'
          : 'Enter sample loan columns — or test the 365243 anomaly — to compute clean engineered features live.'
      }
      disclaimer={
        isAr
          ? 'حسابات التحويل والنسب حقيقية ومطابقة لمنهجية المشروع. معدل التعثر 8.07% موثّق من بيانات الدراسة.'
          : 'Exact arithmetic feature conversions matching the notebook EDA; 8.07% reflects the documented target rate.'
      }
      controls={
        <>
          <NumericControl label="DAYS_BIRTH" value={daysBirth} min={-25500} max={-6570} step={50} unit="d" onChange={setDaysBirth} />
          <div className="space-y-2">
            <NumericControl label="DAYS_EMPLOYED" value={isAnom ? 0 : daysEmployed} min={-15000} max={0} step={50} unit="d" onChange={(v) => setDaysEmployed(v)} />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDaysEmployed(365243)}
                className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  isAnom
                    ? 'border-[#d8aab8] bg-[#d8aab8]/15 text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--accent-secondary)]'
                }`}
              >
                {isAr ? 'جرّب شذوذ 365243' : 'Try 365243 anomaly'}
              </button>
              <button
                type="button"
                onClick={() => setOwnsCar((v) => !v)}
                className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-muted)] hover:border-[var(--accent-secondary)]"
              >
                HAS_CAR = {ownsCar ? 1 : 0}
              </button>
            </div>
          </div>
          <NumericControl label="AMT_INCOME_TOTAL" value={income} min={30000} max={600000} step={10000} unit="$" onChange={setIncome} />
          <NumericControl label="AMT_CREDIT" value={credit} min={50000} max={2000000} step={25000} unit="$" onChange={setCredit} />
          <NumericControl label="AMT_ANNUITY" value={annuity} min={5000} max={150000} step={1000} unit="$" onChange={setAnnuity} />
        </>
      }
      outputs={
        <>
          <MetricReadout label="AGE_YEARS" value={ageYears.toFixed(1)} hint={isAr ? 'سنة' : 'years'} />
          <MetricReadout
            label="EMPLOYED_YEARS"
            value={isAnom ? 'FLAG = 1' : employedYears.toFixed(1)}
            hint={isAnom ? (isAr ? 'تم رصد 365243' : '365243 flagged') : isAr ? 'سنة خبرة' : 'years'}
            accent={isAnom}
          />
          <MetricReadout label="CREDIT / INCOME" value={`${creditRatio.toFixed(2)}×`} accent={creditRatio > 5} />
          <MetricReadout label="ANNUITY %" value={`${annuityShare.toFixed(1)}%`} hint={isAr ? 'من الدخل' : 'of income'} />
        </>
      }
      visual={
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: -14, bottom: 0 }}>
              <CartesianGrid stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="name" stroke="var(--text-subtle)" fontSize={10.5} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip content={<SandboxTooltip suffix="%" />} />
              <Bar dataKey="value" name={isAr ? 'النسبة' : 'Value'} radius={[4, 4, 0, 0]} barSize={44}>
                {chartData.map((row) => (
                  <Cell key={row.name} fill={row.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
    />
  );
}

/* 4. SMARTDOC AI */
const SAMPLE_DOCS: Record<'tech' | 'biz' | 'gen', string> = {
  tech: 'FastAPI receives uploaded text documents and validates every schema using Pydantic. SQLAlchemy stores metadata inside SQLite while Alembic tracks migrations. A read-only agent exposes search, list, and retrieve endpoints without allowing edits.',
  biz: 'Quarterly revenue grew steadily as recurring enterprise contracts improved retention. The finance team reviewed annual budget forecasts, client acquisition costs, and operating margin targets before approving Q4 expansion.',
  gen: 'Community reading clubs bring neighbors together each week to share notes and summaries. Organizing short books by topic helps newcomers discover practical ideas across science, history, and daily habits.',
};

function SmartDocSandbox({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [text, setText] = useState(SAMPLE_DOCS.tech);
  const [query, setQuery] = useState('FastAPI');
  const [maxSentences, setMaxSentences] = useState(2);

  const reset = () => {
    setText(SAMPLE_DOCS.tech);
    setQuery('FastAPI');
    setMaxSentences(2);
  };

  const analysis = useMemo(() => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const lower = text.toLowerCase();
    const techHits = ['api', 'fastapi', 'sql', 'sqlite', 'pydantic', 'agent', 'alembic', 'schema', 'python', 'model'].filter((k) => lower.includes(k)).length;
    const bizHits = ['revenue', 'budget', 'contract', 'margin', 'finance', 'client', 'quarterly', 'cost'].filter((k) => lower.includes(k)).length;
    const category = techHits >= bizHits && techHits > 0 ? 'Technical' : bizHits > 0 ? 'Business' : 'General';
    const q = query.trim().toLowerCase();
    const matched = q ? sentences.filter((s) => s.toLowerCase().includes(q)) : sentences;
    const freqMap = new Map<string, number>();
    words.forEach((w) => {
      const clean = w.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]/gi, '');
      if (clean.length >= 4) freqMap.set(clean, (freqMap.get(clean) ?? 0) + 1);
    });
    const topWords = Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([word, count]) => ({ word, count }));
    return {
      wordCount: words.length,
      readSec: Math.max(1, Math.round((words.length / 200) * 60)),
      category,
      summary: sentences.slice(0, maxSentences).join(' '),
      matchedCount: matched.length,
      matchedPreview: matched[0] ?? (isAr ? 'لا توجد نتيجة مطابقة.' : 'No matching sentence found.'),
      topWords,
    };
  }, [isAr, maxSentences, query, text]);

  const whyChanged = useWhyChanged(
    lang,
    [
      {
        key: 'text',
        label: isAr ? 'نص المستند' : 'Document text',
        value: text,
        display: `${analysis.wordCount} ${isAr ? 'كلمة' : 'words'}`,
        whyUp: isAr
          ? 'تغيير النص بيخلّي المحلّل يعيد عدّ الكلمات وتحديد الكلمات المفتاحية؛ عشان كده التصنيف ممكن يتحوّل بين Technical وBusiness وGeneral.'
          : 'Changing the text updates keyword hits, top frequencies, and automatic classification.',
        whyDown: isAr
          ? 'تغيير النص بيخلّي المحلّل يعيد عدّ الكلمات وتحديد الكلمات المفتاحية؛ عشان كده التصنيف ممكن يتحوّل بين Technical وBusiness وGeneral.'
          : 'Changing the text updates keyword hits, top frequencies, and automatic classification.',
      },
      {
        key: 'query',
        label: isAr ? 'كلمة البحث' : 'Search query',
        value: query,
        display: query || (isAr ? 'فارغ' : 'empty'),
        whyUp: isAr
          ? 'وكيل البحث بيشتغل بصلاحية قراءة فقط وبيفلتر الجمل اللي فيها الكلمة دي بس من غير ما يعدّل أي محتوى.'
          : 'The read-only search filters sentences containing your keyword without modifying any document.',
        whyDown: isAr
          ? 'مسح أو تغيير كلمة البحث بيغيّر الجمل المطابقة فورًا.'
          : 'Clearing or editing the query immediately changes the matched sentence count.',
      },
      {
        key: 'maxSentences',
        label: isAr ? 'جمل الملخص' : 'Summary sentences',
        value: maxSentences,
        display: String(maxSentences),
        whyUp: isAr
          ? 'زيادة عدد الجمل بتدي ملخص أشمل وأغنى بالتفاصيل، لكنه أطول في القراءة.'
          : 'More sentences preserve additional context and detail inside the extracted summary.',
        whyDown: isAr
          ? 'تقليل عدد الجمل بيخلّي الملخص مختصر جدًا للفكرة الأساسية بس.'
          : 'Fewer sentences tighten the summary down to just the core opening point.',
      },
    ],
    isAr ? 'تطابقات البحث' : 'Matches',
    analysis.matchedCount,
    String(analysis.matchedCount),
  );

  return (
    <SandboxShell
      lang={lang}
      whyChanged={whyChanged}
      onReset={reset}
      exportFilename="smartdoc-analysis.csv"
      exportRows={[
        { metric: 'Detected Category', value: analysis.category },
        { metric: 'Word Count', value: String(analysis.wordCount) },
        { metric: 'Read Time', value: `${analysis.readSec}s` },
        { metric: 'Search Query', value: query || '(empty)' },
        { metric: 'Matching Sentences', value: String(analysis.matchedCount) },
        { metric: 'Summary Length', value: String(maxSentences) },
      ]}
      presets={[
        { id: 'tech', label: 'Technical', apply: () => { setText(SAMPLE_DOCS.tech); setQuery('FastAPI'); setMaxSentences(2); } },
        { id: 'biz', label: 'Business', apply: () => { setText(SAMPLE_DOCS.biz); setQuery('revenue'); setMaxSentences(2); } },
        { id: 'gen', label: 'General', apply: () => { setText(SAMPLE_DOCS.gen); setQuery('notes'); setMaxSentences(1); } },
      ]}
      insight={
        isAr
          ? `صُنّف المستند تلقائيًا كـ ${analysis.category} وعُثر على ${analysis.matchedCount} جملة مطابقة بوضع قراءة فقط.`
          : `Auto-classified as ${analysis.category}; read-only search returned ${analysis.matchedCount} matching sentence(s).`
      }
      title={isAr ? 'محاكي تحليل وبحث المستندات' : 'Live Document Analyzer & Search'}
      subtitle={
        isAr
          ? 'الصق أي نص أو جرّب عيّنة جاهزة وتابع التصنيف والملخص وبحث الوكيل للقراءة فقط فورًا.'
          : 'Paste text or choose a sample, set summary length, and test read-only keyword search live.'
      }
      disclaimer={
        isAr
          ? 'يعمل محليًا في المتصفح لمحاكاة خط سير FastAPI + Gemini + Read-Only Agent دون تعديل أي ملفات.'
          : 'Runs client-side in your browser to preview the document analysis and read-only retrieval workflow.'
      }
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            {([
              { id: 'tech', label: 'Technical' },
              { id: 'biz', label: 'Business' },
              { id: 'gen', label: 'General' },
            ] as const).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setText(SAMPLE_DOCS[s.id])}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 py-1 text-xs text-[var(--text-muted)] hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)]"
              >
                {s.label}
              </button>
            ))}
          </div>
          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label={isAr ? 'نص المستند' : 'Document text'}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-secondary)] focus:outline-none"
          />
          <div className="space-y-2">
            <label className="text-xs font-medium text-[var(--text-muted)]">
              {isAr ? 'استعلام الوكيل (قراءة فقط)' : 'Read-only search query'}
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent-secondary)] focus:outline-none"
            />
          </div>
          <NumericControl label={isAr ? 'عدد جمل الملخص' : 'Summary sentences'} value={maxSentences} min={1} max={4} step={1} onChange={setMaxSentences} />
        </>
      }
      outputs={
        <>
          <MetricReadout label={isAr ? 'التصنيف' : 'Category'} value={analysis.category} accent />
          <MetricReadout label={isAr ? 'عدد الكلمات' : 'Words'} value={String(analysis.wordCount)} />
          <MetricReadout label={isAr ? 'زمن القراءة' : 'Read time'} value={`${analysis.readSec}s`} />
          <MetricReadout label={isAr ? 'تطابقات البحث' : 'Matches'} value={String(analysis.matchedCount)} hint={isAr ? 'صلاحية قراءة فقط' : 'Read-only'} />
        </>
      }
      visual={
        <div className="space-y-4">
          <div className="border-b border-[var(--border-subtle)] pb-3">
            <p className="text-[11px] font-medium text-[var(--accent-secondary)]">{isAr ? 'الملخص المستخرج' : 'Extracted summary'}</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)]">{analysis.summary}</p>
            <p className="mt-2 text-[11px] text-[var(--text-subtle)]">
              {isAr ? 'نتيجة البحث: ' : 'Query hit: '}
              <span className="text-[var(--text-muted)]">{analysis.matchedPreview}</span>
            </p>
          </div>
          <div className="h-[155px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analysis.topWords} layout="vertical" margin={{ top: 0, right: 16, left: 6, bottom: 0 }}>
                <CartesianGrid stroke={GRID_STROKE} horizontal={false} />
                <XAxis type="number" allowDecimals={false} stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="word" width={78} stroke="var(--text-muted)" fontSize={10.5} tickLine={false} axisLine={false} />
                <Tooltip content={<SandboxTooltip />} />
                <Bar dataKey="count" name={isAr ? 'التكرار' : 'Count'} fill={ROSE} radius={[0, 4, 4, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      }
    />
  );
}

/* 5. DRY BEAN */
function DryBeanSandbox({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [area, setArea] = useState(52000);
  const [perimeter, setPerimeter] = useState(880);
  const [major, setMajor] = useState(320);
  const [minor, setMinor] = useState(208);

  const reset = () => {
    setArea(52000);
    setPerimeter(880);
    setMajor(320);
    setMinor(208);
  };

  const effMinor = Math.min(minor, major - 1);
  const aspect = major / Math.max(1, effMinor);
  const ecc = Math.sqrt(Math.max(0, 1 - Math.pow(effMinor / major, 2)));
  const circularity = Math.min(1, (4 * Math.PI * area) / Math.max(1, perimeter * perimeter));
  const compactness = Math.sqrt((4 * area) / Math.PI) / Math.max(1, major);

  const zArea = (area - 53048) / 29324;
  const zPerim = (perimeter - 855) / 214;
  const zAspect = (aspect - 1.58) / 0.24;
  const zEcc = (ecc - 0.75) / 0.09;

  const data = [
    { feature: isAr ? 'المساحة' : 'Area', z: Number(zArea.toFixed(2)) },
    { feature: isAr ? 'المحيط' : 'Perimeter', z: Number(zPerim.toFixed(2)) },
    { feature: isAr ? 'نسبة الأبعاد' : 'Aspect', z: Number(zAspect.toFixed(2)) },
    { feature: isAr ? 'الانحراف' : 'Eccentricity', z: Number(zEcc.toFixed(2)) },
  ];

  const whyChanged = useWhyChanged(
    lang,
    [
      {
        key: 'area',
        label: isAr ? 'المساحة' : 'Area',
        value: area,
        display: `${area.toLocaleString()} px²`,
        whyUp: isAr
          ? 'زيادة المساحة بالنسبة لنفس المحيط بتخلّي الشكل ممتلئ وأقرب للدايرة، فدرجة الاستدارة (Circularity) وZ-Score للمساحة بيزيدوا.'
          : 'Larger area for the same perimeter makes the bean fuller and raises both circularity and its Z-score.',
        whyDown: isAr
          ? 'تقليل المساحة بيصغّر الحبة وبينزّل قيمة Z-Score بتاعتها تحت المتوسط (بالسالب).'
          : 'Smaller area shrinks the seed footprint and pushes its Z-score below the dataset mean.',
      },
      {
        key: 'perimeter',
        label: isAr ? 'المحيط' : 'Perimeter',
        value: perimeter,
        display: `${perimeter} px`,
        whyUp: isAr
          ? 'زيادة المحيط لنفس المساحة معناها حواف أطول أو شكل مفرود أكتر، فبتقلّ الاستدارة.'
          : 'A longer perimeter for the same area means a less circular, more stretched outline.',
        whyDown: isAr
          ? 'تقليل المحيط لنفس المساحة بيقرّب الشكل من الدائرة الكاملة.'
          : 'A shorter perimeter around the same area brings the shape closer to a circle.',
      },
      {
        key: 'major',
        label: isAr ? 'المحور الأكبر' : 'Major axis',
        value: major,
        display: `${major} px`,
        whyUp: isAr
          ? 'تطويل المحور الأكبر بيزوّد نسبة الطول للعرض (Aspect Ratio) وبيخلّي الحبة مستطيلة أكتر.'
          : 'Stretching the major axis raises aspect ratio and eccentricity, making the bean more elongated.',
        whyDown: isAr
          ? 'تقصير المحور الأكبر بيقرّب الطول من العرض فالحبة تبقى مدمجة ومستديرة.'
          : 'Shortening the major axis brings length closer to width for a rounder, compact bean.',
      },
      {
        key: 'minor',
        label: isAr ? 'المحور الأصغر' : 'Minor axis',
        value: minor,
        display: `${minor} px`,
        whyUp: isAr
          ? 'توسيع العرض بيقرّب الحبة من الشكل الدائري فبيقلّل الانحراف (Eccentricity).'
          : 'Widening the minor axis lowers eccentricity and brings the bean closer to a round profile.',
        whyDown: isAr
          ? 'تضييق العرض بيخلّي الحبة رفيعة وطويلة أكتر فبيرفع نسبة الأبعاد.'
          : 'Narrowing the minor axis makes the bean slimmer and raises its aspect ratio.',
      },
    ],
    isAr ? 'نسبة الأبعاد' : 'Aspect ratio',
    aspect,
    aspect.toFixed(2),
  );

  return (
    <SandboxShell
      lang={lang}
      whyChanged={whyChanged}
      onReset={reset}
      exportFilename="dry-bean-geometry.csv"
      exportRows={[
        { metric: 'Area (px2)', value: String(area) },
        { metric: 'Perimeter (px)', value: String(perimeter) },
        { metric: 'Aspect Ratio', value: aspect.toFixed(3) },
        { metric: 'Eccentricity', value: ecc.toFixed(3) },
        { metric: 'Circularity', value: circularity.toFixed(3) },
        { metric: 'Compactness', value: compactness.toFixed(3) },
        { metric: 'Z-Score Area', value: zArea.toFixed(2) },
        { metric: 'Z-Score Aspect', value: zAspect.toFixed(2) },
      ]}
      presets={[
        { id: 'compact', label: isAr ? 'حبة صغيرة مستديرة' : 'Compact round', apply: () => { setArea(34000); setPerimeter(680); setMajor(225); setMinor(190); } },
        { id: 'elongated', label: isAr ? 'حبة مستطيلة' : 'Elongated bean', apply: () => { setArea(58000); setPerimeter(960); setMajor(395); setMinor(195); } },
        { id: 'large', label: isAr ? 'حبة كبيرة الحجم' : 'Large seed', apply: () => { setArea(128000); setPerimeter(1420); setMajor(540); setMinor(310); } },
      ]}
      insight={
        isAr
          ? `قبل التحجيم، المساحة (${area.toLocaleString()}) أكبر بعشرات الآلاف من المرات من نسبة الأبعاد (${aspect.toFixed(2)}) — بعد Z-Score صارا على نفس المقياس (Area: ${zArea.toFixed(2)}، Aspect: ${zAspect.toFixed(2)}).`
          : `Raw Area (${area.toLocaleString()}) dwarfs Aspect Ratio (${aspect.toFixed(2)}); after Z-scaling both share equal footing (${zArea.toFixed(2)} vs ${zAspect.toFixed(2)}).`
      }
      title={isAr ? 'حاسبة الهندسة وتوحيد المقاييس (Z-Score)' : 'Bean Geometry & StandardScaler Lab'}
      subtitle={
        isAr
          ? 'عدّل أبعاد الحبة وشاهد حساب النسب الهندسية وقيم Z-Score الموحدة لحظيًا.'
          : 'Dial raw pixel measurements to compute real shape ratios and standardized Z-scores.'
      }
      disclaimer={
        isAr
          ? 'المعادلات الهندسية دقيقة. قيم المتوسط والانحراف المعياري تقريبية لتوضيح فكرة StandardScaler.'
          : 'Shape formulas are exact geometric definitions; scaling means/stds are illustrative reference values.'
      }
      controls={
        <>
          <NumericControl label={isAr ? 'المساحة (px²)' : 'Area (px²)'} value={area} min={20000} max={180000} step={2000} onChange={setArea} />
          <NumericControl label={isAr ? 'المحيط (px)' : 'Perimeter (px)'} value={perimeter} min={500} max={1800} step={10} onChange={setPerimeter} />
          <NumericControl label={isAr ? 'المحور الأكبر (px)' : 'Major axis (px)'} value={major} min={180} max={680} step={5} onChange={setMajor} />
          <NumericControl label={isAr ? 'المحور الأصغر (px)' : 'Minor axis (px)'} value={minor} min={120} max={420} step={5} onChange={setMinor} />
        </>
      }
      outputs={
        <>
          <MetricReadout label={isAr ? 'نسبة الأبعاد' : 'Aspect ratio'} value={aspect.toFixed(2)} />
          <MetricReadout label={isAr ? 'الانحراف' : 'Eccentricity'} value={ecc.toFixed(3)} accent />
          <MetricReadout label={isAr ? 'الاستدارة' : 'Circularity'} value={circularity.toFixed(3)} />
          <MetricReadout label={isAr ? 'التماسك' : 'Compactness'} value={compactness.toFixed(3)} />
        </>
      }
      visual={
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="feature" stroke="var(--text-subtle)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} domain={[-3, 3]} />
              <Tooltip content={<SandboxTooltip />} />
              <ReferenceLine y={0} stroke="var(--text-primary)" strokeOpacity={0.35} />
              <Bar dataKey="z" name="Z-Score" radius={[4, 4, 0, 0]} barSize={38}>
                {data.map((d) => (
                  <Cell key={d.feature} fill={d.z >= 0 ? ROSE : LAVENDER} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
    />
  );
}

/* 6. RETAIL CHURN */
function RetailChurnSandbox({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [recency, setRecency] = useState(42);
  const [orders, setOrders] = useState(4);
  const [avgGap, setAvgGap] = useState(18);
  const [aov, setAov] = useState(85);

  const reset = () => {
    setRecency(42);
    setOrders(4);
    setAvgGap(18);
    setAov(85);
  };

  const silenceRatio = recency / Math.max(1, avgGap);
  const risk = Math.min(98, Math.max(4, Math.round(18 + silenceRatio * 24 - orders * 3.5)));
  const status = risk >= 65 ? (isAr ? 'خطر مرتفع' : 'At risk') : risk >= 38 ? (isAr ? 'متابعة' : 'Watchlist') : isAr ? 'نشط' : 'Active';
  const annualValue = orders * 4 * aov;
  const series = Array.from({ length: 12 }, (_, i) => ({
    wk: `W${i + 1}`,
    health: Math.round(Math.max(6, Math.min(98, 92 - Math.pow((i + 1) / 12, 1.4) * risk))),
    baseline: Math.round(Math.max(30, 88 - i * 2.1)),
  }));

  const whyChanged = useWhyChanged(
    lang,
    [
      {
        key: 'recency',
        label: isAr ? 'أيام منذ آخر طلب' : 'Days since last order',
        value: recency,
        display: `${recency} d`,
        whyUp: isAr
          ? 'كل ما فترة السكوت تطول مقارنة بمتوسط العميل، فجوة الصمت بتكبر ومؤشر خطر الانسحاب بيزيد.'
          : 'Longer silence compared to the customer’s normal gap raises the silence ratio and churn risk.',
        whyDown: isAr
          ? 'طلب قريب معناه العميل لسه متفاعل مع المتجر، فمؤشر الخطر بينزل فورًا.'
          : 'A recent order confirms active engagement and pulls churn risk down immediately.',
      },
      {
        key: 'avgGap',
        label: isAr ? 'الفجوة المعتادة' : 'Typical gap',
        value: avgGap,
        display: `${avgGap} d`,
        whyUp: isAr
          ? 'لو العميل أصلًا بيطلب كل فترة طويلة، نفس عدد أيام السكوت بيعتبر طبيعي أكتر فخطر الانسحاب بيقلّ.'
          : 'If a customer normally orders less often, the same silence window looks much less alarming.',
        whyDown: isAr
          ? 'لو العميل متعود يطلب كل كام يوم واختفى فجأة، ده إنذار أقوى إنه ممكن يكون ساب المتجر.'
          : 'If a frequent buyer suddenly stops ordering, the same gap is a stronger churn warning.',
      },
      {
        key: 'orders',
        label: isAr ? 'عدد الطلبات' : 'Orders (90d)',
        value: orders,
        display: String(orders),
        whyUp: isAr
          ? 'كثرة الطلبات بتعكس ولاء أقوى وبتقلّل مؤشر الخطر، وكمان بترفع القيمة السنوية المتوقعة للعميل.'
          : 'Higher order frequency signals stronger loyalty, lowering risk and boosting annual value.',
        whyDown: isAr
          ? 'قلة الطلبات بتضعف مؤشر الولاء وبتخلي خطر الانسحاب أعلى عند أي تأخير.'
          : 'Fewer orders weaken retention strength and lift churn sensitivity.',
      },
      {
        key: 'aov',
        label: isAr ? 'متوسط الطلب' : 'Avg order value',
        value: aov,
        display: `$${aov}`,
        whyUp: isAr
          ? 'قيمة الطلب مش بتغيّر سلوك الغياب، لكنها بترفع أهمية العميل ماليًا فخسارته بتكون أغلى.'
          : 'Average order value doesn’t change silence risk itself, but raises the revenue at stake.',
        whyDown: isAr
          ? 'انخفاض قيمة الطلب بيقلّل الأثر المالي السنوي التقديري للعميل.'
          : 'A lower average basket reduces the estimated annual revenue tied to this customer.',
      },
    ],
    isAr ? 'مؤشر الخطر' : 'Risk index',
    risk,
    `${risk}%`,
  );

  return (
    <SandboxShell
      lang={lang}
      whyChanged={whyChanged}
      onReset={reset}
      exportFilename="retail-churn-scenario.csv"
      exportRows={[
        { metric: 'Days Since Order', value: String(recency) },
        { metric: 'Typical Gap (days)', value: String(avgGap) },
        { metric: 'Orders (90 days)', value: String(orders) },
        { metric: 'Avg Order Value ($)', value: String(aov) },
        { metric: 'Silence Ratio', value: `${silenceRatio.toFixed(2)}x` },
        { metric: 'Illustrative Risk Index', value: `${risk}%` },
        { metric: 'Segment', value: status },
      ]}
      presets={[
        { id: 'loyal', label: isAr ? 'عميل نشط' : 'Loyal buyer', apply: () => { setRecency(10); setAvgGap(15); setOrders(12); setAov(120); } },
        { id: 'watch', label: isAr ? 'بدأ يبتعد' : 'Cooling down', apply: () => { setRecency(38); setAvgGap(18); setOrders(4); setAov(85); } },
        { id: 'risk', label: isAr ? 'خطر انسحاب' : 'At-risk silence', apply: () => { setRecency(115); setAvgGap(20); setOrders(1); setAov(140); } },
      ]}
      insight={
        isAr
          ? `فجوة الصمت الحالية تعادل ${silenceRatio.toFixed(2)}× من وتيرة العميل المعتادة، مما يضعه في شريحة: ${status}.`
          : `Current silence is ${silenceRatio.toFixed(2)}× this customer's typical buying gap — categorized as ${status}.`
      }
      title={isAr ? 'حاسبة فجوة الصمت وخطر انسحاب العميل' : 'Customer Churn-Gap Simulator'}
      subtitle={
        isAr
          ? 'جرّب تغيير عدد الأيام منذ آخر طلب ومعدل الشراء لتشاهد كيف يتغير مؤشر خطر الانسحاب.'
          : 'Adjust days since last order, frequency, and spend to watch illustrative churn risk react.'
      }
      disclaimer={
        isAr
          ? 'مؤشر توضيحي قائم على نسبة الصمت مقارنةً بوتيرة العميل (وليس تنبؤًا من نموذج إنتاجي حي).'
          : 'Illustrative silence-ratio heuristic — not an output from a live deployed churn classifier.'
      }
      controls={
        <>
          <NumericControl label={isAr ? 'أيام منذ آخر طلب' : 'Days since last order'} value={recency} min={0} max={180} step={2} unit="d" onChange={setRecency} />
          <NumericControl label={isAr ? 'متوسط الفجوة المعتادة' : 'Typical order gap'} value={avgGap} min={5} max={60} step={1} unit="d" onChange={setAvgGap} />
          <NumericControl label={isAr ? 'طلبات آخر 90 يوم' : 'Orders (90 days)'} value={orders} min={1} max={24} step={1} onChange={setOrders} />
          <NumericControl label={isAr ? 'متوسط قيمة الطلب' : 'Avg order value'} value={aov} min={15} max={400} step={5} unit="$" onChange={setAov} />
        </>
      }
      outputs={
        <>
          <MetricReadout label={isAr ? 'معدل الصمت' : 'Silence ratio'} value={`${silenceRatio.toFixed(2)}×`} />
          <MetricReadout label={isAr ? 'مؤشر الخطر' : 'Risk index'} value={`${risk}%`} accent={risk >= 65} />
          <MetricReadout label={isAr ? 'الحالة' : 'Segment'} value={status} accent={risk >= 65} />
          <MetricReadout label={isAr ? 'القيمة السنوية التقديرية' : 'Est. annual value'} value={`$${annualValue.toLocaleString()}`} />
        </>
      }
      visual={
        <div className="h-[245px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="sbChurnGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={ROSE} stopOpacity={0.32} />
                  <stop offset="95%" stopColor={ROSE} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="wk" stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
              <Tooltip content={<SandboxTooltip suffix="%" />} />
              <Area type="monotone" dataKey="health" name={isAr ? 'مسار العميل' : 'Customer retention'} stroke={ROSE} strokeWidth={2.2} fill="url(#sbChurnGrad)" />
              <Line type="monotone" dataKey="baseline" name={isAr ? 'الوتيرة المعتادة' : 'Healthy cadence'} stroke={LAVENDER} strokeWidth={1.8} strokeDasharray="4 4" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      }
    />
  );
}

/* 7. ONLINE RETAIL II */
function OnlineRetailSandbox({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [totalRows, setTotalRows] = useState(20000);
  const [cancelPct, setCancelPct] = useState(2.2);
  const [negPct, setNegPct] = useState(1.8);
  const [missingPct, setMissingPct] = useState(18.5);
  const [avgBasket, setAvgBasket] = useState(64);

  const reset = () => {
    setTotalRows(20000);
    setCancelPct(2.2);
    setNegPct(1.8);
    setMissingPct(18.5);
    setAvgBasket(64);
  };

  const cancelled = Math.round(totalRows * (cancelPct / 100));
  const negative = Math.round(totalRows * (negPct / 100));
  const missing = Math.round(totalRows * (missingPct / 100));
  const validRows = Math.max(0, totalRows - cancelled - negative - missing);
  const retention = (validRows / Math.max(1, totalRows)) * 100;
  const cleanRev = validRows * avgBasket;

  const barData = [
    { name: isAr ? 'الخام' : 'Raw rows', count: totalRows, color: LAVENDER },
    { name: isAr ? 'ملغاة' : 'Cancelled', count: cancelled, color: ROSE_DEEP },
    { name: isAr ? 'سالبة' : 'Negative qty', count: negative, color: ROSE_MID },
    { name: isAr ? 'ناقصة' : 'Missing ID', count: missing, color: '#5c4b59' },
    { name: isAr ? 'صافية' : 'Clean valid', count: validRows, color: ROSE },
  ];

  const whyChanged = useWhyChanged(
    lang,
    [
      {
        key: 'totalRows',
        label: isAr ? 'السجلات الخام' : 'Raw rows',
        value: totalRows,
        display: totalRows.toLocaleString(),
        whyUp: isAr
          ? 'زيادة حجم الدفعة بتكبّر عدد الصفوف الصافية والإيرادات، لكن نسب الفقد (الإلغاء والناقص) بتفضل ثابتة.'
          : 'A larger batch scales clean row counts and revenue up while keeping cleaning percentages constant.',
        whyDown: isAr
          ? 'دفعة أصغر بتقلّل العدد النهائي للصفوف الصافية والإيرادات الإجمالية.'
          : 'A smaller batch scales down the final valid rows and net revenue.',
      },
      {
        key: 'cancelPct',
        label: isAr ? 'نسبة الإلغاء' : 'Cancelled rate',
        value: cancelPct,
        display: `${cancelPct}%`,
        whyUp: isAr
          ? 'الفواتير الملغاة لازم تتشال عشان ما تنفخش أرقام المبيعات بشكل وهمي؛ فزيادة النسبة بتقلّل نسبة البقاء.'
          : 'Cancelled invoices are removed so revenue isn’t overstated, which lowers retention rate.',
        whyDown: isAr
          ? 'تقليل الإلغاءات بيحافظ على صفوف أكتر صالحة للتحليل وبيزود صافي المبيعات.'
          : 'Fewer cancellations leave more usable orders and higher clean revenue.',
      },
      {
        key: 'negPct',
        label: isAr ? 'الكميات السالبة' : 'Negative qty rate',
        value: negPct,
        display: `${negPct}%`,
        whyUp: isAr
          ? 'الكميات السالبة غالبًا مرتجعات أو أخطاء إدخال؛ استبعادها بينضّف الإيراد لكنه بيقلّل عدد الصفوف.'
          : 'Negative quantities usually represent returns or errors, so dropping them protects accuracy.',
        whyDown: isAr
          ? 'قلة المرتجعات معناها بيانات أنضف من المصدر وفقد أقل أثناء التنظيف.'
          : 'Lower return rates mean cleaner raw logs and less attrition.',
      },
      {
        key: 'missingPct',
        label: isAr ? 'المعرّف الناقص' : 'Missing CustomerID',
        value: missingPct,
        display: `${missingPct}%`,
        whyUp: isAr
          ? 'من غير رقم عميل (CustomerID) مش بنقدر ننسب الفاتورة لأي عميل في تحليلات التكرار، فبتتشال نسبة أكبر.'
          : 'Rows without a CustomerID can’t be linked to buyers, so a bigger missing rate trims usable history.',
        whyDown: isAr
          ? 'تحسّن تسجيل رقم العميل بيحافظ على جزء كبير جدًا من البيانات عشان التحليل يكون أدق.'
          : 'Better CustomerID capture preserves far more transaction history for analysis.',
      },
      {
        key: 'avgBasket',
        label: isAr ? 'متوسط الفاتورة' : 'Avg basket',
        value: avgBasket,
        display: `$${avgBasket}`,
        whyUp: isAr
          ? 'متوسط الفاتورة مش بيغيّر عدد الصفوف، لكنه بيضاعف صافي الإيراد من نفس عدد الطلبات النظيفة.'
          : 'Basket value leaves row counts unchanged while lifting net revenue per clean order.',
        whyDown: isAr
          ? 'قيمة سلة أقل بتقلّل إجمالي الإيراد الصافي من نفس عدد الطلبات.'
          : 'A smaller average basket lowers net revenue across the same valid rows.',
      },
    ],
    isAr ? 'نسبة البقاء' : 'Retention',
    retention,
    `${retention.toFixed(1)}%`,
  );

  return (
    <SandboxShell
      lang={lang}
      whyChanged={whyChanged}
      onReset={reset}
      exportFilename="online-retail-cleaning.csv"
      exportRows={[
        { metric: 'Total Raw Rows', value: String(totalRows) },
        { metric: 'Cancelled Dropped', value: String(cancelled) },
        { metric: 'Negative Qty Dropped', value: String(negative) },
        { metric: 'Missing ID Dropped', value: String(missing) },
        { metric: 'Clean Valid Rows', value: String(validRows) },
        { metric: 'Retention Rate', value: `${retention.toFixed(1)}%` },
        { metric: 'Clean Revenue ($)', value: String(cleanRev) },
      ]}
      presets={[
        { id: 'clean', label: isAr ? 'دفعة نظيفة' : 'Clean batch', apply: () => { setTotalRows(25000); setCancelPct(0.8); setNegPct(0.6); setMissingPct(4); setAvgBasket(70); } },
        { id: 'returns', label: isAr ? 'إلغاءات مرتفعة' : 'Heavy returns', apply: () => { setTotalRows(25000); setCancelPct(10); setNegPct(6.5); setMissingPct(12); setAvgBasket(60); } },
        { id: 'missing', label: isAr ? 'معرّفات ناقصة' : 'Missing IDs', apply: () => { setTotalRows(30000); setCancelPct(2.2); setNegPct(1.8); setMissingPct(26); setAvgBasket(64); } },
      ]}
      insight={
        isAr
          ? `تم استبعاد ${(totalRows - validRows).toLocaleString()} سجل غير صالح لحماية دقة التحليل، وبقي ${retention.toFixed(1)}% من البيانات.`
          : `Filtered out ${(totalRows - validRows).toLocaleString()} noisy records so ${retention.toFixed(1)}% clean rows drive seasonal totals.`
      }
      title={isAr ? 'حاسبة تنظيف الفواتير وصافي المبيعات' : 'Invoice Cleaning & Revenue Calculator'}
      subtitle={
        isAr
          ? 'حدّد حجم السجلات ونسب الإلغاء والقيم الناقصة لترى كم صفًا يبقى للتحليل الصافي.'
          : 'Enter batch size and defect rates to calculate exact clean row retention and revenue.'
      }
      disclaimer={
        isAr
          ? 'حساب عددي مباشر يوضح أثر خطوات التنظيف الموثقة في مشروع Online Retail II.'
          : 'Direct arithmetic simulator demonstrating the cleaning funnel steps documented in the project.'
      }
      controls={
        <>
          <NumericControl label={isAr ? 'إجمالي السجلات الخام' : 'Total raw records'} value={totalRows} min={1000} max={100000} step={1000} onChange={setTotalRows} />
          <NumericControl label={isAr ? 'نسبة الفواتير الملغاة' : 'Cancelled rate'} value={cancelPct} min={0} max={15} step={0.2} unit="%" onChange={setCancelPct} />
          <NumericControl label={isAr ? 'نسبة الكميات السالبة' : 'Negative qty rate'} value={negPct} min={0} max={10} step={0.2} unit="%" onChange={setNegPct} />
          <NumericControl label={isAr ? 'نسبة المعرّف الناقص' : 'Missing CustomerID'} value={missingPct} min={0} max={40} step={0.5} unit="%" onChange={setMissingPct} />
          <NumericControl label={isAr ? 'متوسط الفاتورة' : 'Avg basket value'} value={avgBasket} min={10} max={250} step={2} unit="$" onChange={setAvgBasket} />
        </>
      }
      outputs={
        <>
          <MetricReadout label={isAr ? 'الصفوف الصافية' : 'Clean records'} value={validRows.toLocaleString()} accent />
          <MetricReadout label={isAr ? 'نسبة البقاء' : 'Retention rate'} value={`${retention.toFixed(1)}%`} />
          <MetricReadout label={isAr ? 'إجمالي المستبعد' : 'Dropped rows'} value={(totalRows - validRows).toLocaleString()} />
          <MetricReadout label={isAr ? 'صافي الإيرادات' : 'Clean revenue'} value={`$${cleanRev.toLocaleString()}`} />
        </>
      }
      visual={
        <div className="h-[245px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 8, right: 14, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="name" stroke="var(--text-subtle)" fontSize={10.5} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip content={<SandboxTooltip />} />
              <Bar dataKey="count" name={isAr ? 'عدد الصفوف' : 'Rows'} radius={[4, 4, 0, 0]} barSize={38}>
                {barData.map((row) => (
                  <Cell key={row.name} fill={row.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
    />
  );
}

/* 8. AIRLINES */
function AirlinesSandbox({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [flights, setFlights] = useState(240);
  const [routes, setRoutes] = useState(32);
  const [peakPct, setPeakPct] = useState(28);
  const [buffer, setBuffer] = useState(45);

  const reset = () => {
    setFlights(240);
    setRoutes(32);
    setPeakPct(28);
    setBuffer(45);
  };

  const perRoute = flights / Math.max(1, routes);
  const peakFlights = Math.round(flights * (peakPct / 100));
  const stress = Math.min(100, Math.round((peakFlights / Math.max(10, buffer)) * 42));
  const weights = [0.05, 0.14, 0.18, 0.11, 0.19, 0.23, 0.1];
  const hours = ['04:00', '07:00', '10:00', '13:00', '16:00', '19:00', '22:00'];
  const curve = hours.map((h, i) => ({
    hour: h,
    load: Math.round(flights * weights[i] * (i === 1 || i === 5 ? peakPct / 22 : 1)),
  }));

  const whyChanged = useWhyChanged(
    lang,
    [
      {
        key: 'flights',
        label: isAr ? 'الرحلات اليومية' : 'Flights / day',
        value: flights,
        display: String(flights),
        whyUp: isAr
          ? 'زيادة عدد الرحلات على نفس المسارات والهامش الزمني بترفع الكثافة وبتكبّر ضغط ساعة الذروة.'
          : 'More daily flights across the same network increase route density and peak-hour pressure.',
        whyDown: isAr
          ? 'تقليل الرحلات اليومية بيخفف الحمل عن البوابات والجدول كله.'
          : 'Fewer flights reduce crowding at peak windows and ease schedule load.',
      },
      {
        key: 'routes',
        label: isAr ? 'المسارات' : 'Active routes',
        value: routes,
        display: String(routes),
        whyUp: isAr
          ? 'توزيع نفس عدد الرحلات على مسارات أكتر بيقلّل متوسط الرحلات لكل مسار.'
          : 'Spreading the same flights across more routes lowers average flights per route.',
        whyDown: isAr
          ? 'تركيز الرحلات في مسارات أقل بيزوّد الكثافة على كل خط طيران.'
          : 'Concentrating flights on fewer routes pushes per-route frequency higher.',
      },
      {
        key: 'peakPct',
        label: isAr ? 'تركّز الذروة' : 'Peak hour share',
        value: peakPct,
        display: `${peakPct}%`,
        whyUp: isAr
          ? 'جمع نسبة أكبر من الرحلات في نفس الساعة بيعمل عنق زجاجة ويرفع مؤشر الضغط حتى لو العدد الكلي ثابت.'
          : 'Packing a larger share of traffic into one hour creates congestion even at the same daily total.',
        whyDown: isAr
          ? 'توزيع الرحلات على ساعات اليوم بهدوء بيقلّل الذروة وبيزود مرونة التشغيل.'
          : 'Smoothing departures throughout the day lowers peak bottlenecks significantly.',
      },
      {
        key: 'buffer',
        label: isAr ? 'هامش التحضير' : 'Turnaround buffer',
        value: buffer,
        display: `${buffer} min`,
        whyUp: isAr
          ? 'زيادة الوقت الفاصل بين الرحلات بتدّي مساحة تمتص أي تأخير، فبتنزل نسبة الضغط.'
          : 'A wider turnaround buffer absorbs minor delays and drops the stress index.',
        whyDown: isAr
          ? 'تضييق هامش التحضير بيخلّي أي تأخير بسيط يسمّع في الرحلة اللي بعدها ويرفع الضغط.'
          : 'Tighter buffers leave little slack, so small delays cascade and spike stress.',
      },
    ],
    isAr ? 'ضغط الجدول' : 'Peak stress',
    stress,
    `${stress}%`,
  );

  return (
    <SandboxShell
      lang={lang}
      whyChanged={whyChanged}
      onReset={reset}
      exportFilename="airlines-schedule.csv"
      exportRows={[
        { metric: 'Flights / Day', value: String(flights) },
        { metric: 'Active Routes', value: String(routes) },
        { metric: 'Flights / Route', value: perRoute.toFixed(1) },
        { metric: 'Peak Hour Share', value: `${peakPct}%` },
        { metric: 'Peak Hour Flights', value: String(peakFlights) },
        { metric: 'Turnaround Buffer (min)', value: String(buffer) },
        { metric: 'Peak Stress Index', value: `${stress}%` },
      ]}
      presets={[
        { id: 'bal', label: isAr ? 'تشغيل متوازن' : 'Balanced day', apply: () => { setFlights(180); setRoutes(36); setPeakPct(18); setBuffer(60); } },
        { id: 'rush', label: isAr ? 'ذروة مزدحمة' : 'Rush-hour peak', apply: () => { setFlights(380); setRoutes(40); setPeakPct(38); setBuffer(35); } },
        { id: 'tight', label: isAr ? 'هامش ضيّق' : 'Tight buffers', apply: () => { setFlights(290); setRoutes(28); setPeakPct(30); setBuffer(25); } },
      ]}
      insight={
        stress > 70
          ? isAr
            ? `تركّز ${peakPct}% من الرحلات مع هامش ${buffer} دقيقة يرفع ضغط التشغيل إلى ${stress}% — يحتاج توزيعًا أهدأ.`
            : `${peakPct}% peak concentration with a ${buffer}-minute buffer elevates stress to ${stress}%.`
          : isAr
            ? `توزيع متوازن بمعدل ${perRoute.toFixed(1)} رحلة لكل مسار وضغط ذروة معتدل (${stress}%).`
            : `Balanced schedule at ${perRoute.toFixed(1)} flights/route with manageable ${stress}% peak stress.`
      }
      title={isAr ? 'مخطّط كثافة جداول الرحلات' : 'Schedule Density & Peak Load Sandbox'}
      subtitle={
        isAr
          ? 'جرّب تغيير عدد الرحلات اليومية والمسارات وهامش الزمن بين الرحلات لمتابعة ضغط الذروة.'
          : 'Vary daily flights, route count, peak share, and turnaround buffer to inspect schedule density.'
      }
      disclaimer={
        isAr
          ? 'نموذج تشغيلي مبسّط لاستكشاف مفاهيم تركز الرحلات وساعات الذروة.'
          : 'Illustrative operational load model visualizing hourly flight concentration patterns.'
      }
      controls={
        <>
          <NumericControl label={isAr ? 'الرحلات اليومية' : 'Flights per day'} value={flights} min={40} max={600} step={10} onChange={setFlights} />
          <NumericControl label={isAr ? 'عدد المسارات' : 'Active routes'} value={routes} min={5} max={120} step={1} onChange={setRoutes} />
          <NumericControl label={isAr ? 'تركّز ساعة الذروة' : 'Peak hour share'} value={peakPct} min={10} max={50} step={1} unit="%" onChange={setPeakPct} />
          <NumericControl label={isAr ? 'هامش التحضير (دقيقة)' : 'Turnaround buffer'} value={buffer} min={20} max={90} step={5} unit="m" onChange={setBuffer} />
        </>
      }
      outputs={
        <>
          <MetricReadout label={isAr ? 'رحلات / مسار' : 'Flights / route'} value={perRoute.toFixed(1)} />
          <MetricReadout label={isAr ? 'رحلات الذروة' : 'Peak flights'} value={String(peakFlights)} accent />
          <MetricReadout label={isAr ? 'ضغط الجدول' : 'Peak stress'} value={`${stress}%`} accent={stress > 70} />
          <MetricReadout label={isAr ? 'الهامش الزمني' : 'Buffer'} value={`${buffer} min`} />
        </>
      }
      visual={
        <div className="h-[245px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={curve} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="sbAirGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={LAVENDER} stopOpacity={0.32} />
                  <stop offset="95%" stopColor={LAVENDER} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="hour" stroke="var(--text-subtle)" fontSize={10.5} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip content={<SandboxTooltip />} />
              <Area type="monotone" dataKey="load" name={isAr ? 'عدد الرحلات' : 'Flights'} stroke={LAVENDER} strokeWidth={2.3} fill="url(#sbAirGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      }
    />
  );
}

/* 9. INCOME PREDICTION — Leakage & Split Math */
function IncomePipelineSandbox({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [rows, setRows] = useState(32561);
  const [trainPct, setTrainPct] = useState(80);
  const [folds, setFolds] = useState(5);
  const [clean, setClean] = useState(true);

  const reset = () => {
    setRows(32561);
    setTrainPct(80);
    setFolds(5);
    setClean(true);
  };

  const trainRows = Math.round(rows * (trainPct / 100));
  const testRows = rows - trainRows;
  const valPerFold = Math.round(trainRows / Math.max(2, folds));
  const leaked = clean ? 0 : testRows;

  const data = [
    { stage: isAr ? 'التقسيم' : 'Split', train: trainRows, test: clean ? 0 : testRows },
    { stage: isAr ? 'الترميز' : 'Encode', train: trainRows, test: clean ? 0 : testRows },
    { stage: isAr ? 'التحجيم' : 'Scale', train: trainRows, test: clean ? 0 : testRows },
    { stage: isAr ? 'التقييم' : 'Evaluate', train: 0, test: testRows },
  ];

  const whyChanged = useWhyChanged(
    lang,
    [
      {
        key: 'clean',
        label: isAr ? 'وضع Pipeline' : 'Pipeline mode',
        value: !clean,
        display: clean ? (isAr ? 'معزول' : 'Isolated') : isAr ? 'تسرّب' : 'Leakage',
        whyUp: isAr
          ? 'في التسرّب قبل التقسيم، صفوف الاختبار بتدخل في حساب المتوسط والترميز — فالنموذج بيغشّ بشكل غير مقصود ويطلع دقة أعلى من الحقيقة!'
          : 'When preprocessing runs before splitting, test rows leak into fit statistics — creating overly optimistic evaluation.',
        whyDown: isAr
          ? 'العزل الكامل داخل Pipeline بيخلّي بيانات الاختبار مخفيّة تمامًا لحد آخر خطوة، فالتقييم بيبقى صادق وحقيقي.'
          : 'Fitting inside an isolated pipeline keeps test rows unseen until evaluation, giving honest performance.',
      },
      {
        key: 'rows',
        label: isAr ? 'إجمالي الصفوف' : 'Total rows',
        value: rows,
        display: rows.toLocaleString(),
        whyUp: isAr
          ? 'زيادة الصفوف بتكبر حجم التدريب والاختبار وكل طيّة في Cross-Validation بنفس النسب.'
          : 'More total rows scale train, test, and per-fold validation counts up proportionally.',
        whyDown: isAr
          ? 'تقليل الصفوف بيصغّر عدد الأمثلة اللي النموذج بيتعلم منها واللي بيتقيّم عليها.'
          : 'Fewer rows shrink both training examples and evaluation sample size.',
      },
      {
        key: 'trainPct',
        label: isAr ? 'نسبة التدريب' : 'Train split',
        value: trainPct,
        display: `${trainPct}%`,
        whyUp: isAr
          ? 'رفع نسبة التدريب بيدي النموذج أمثلة أكتر للتعلم، لكنه بيقلّل عدد صفوف الاختبار المحجوزة.'
          : 'A larger train split gives more learning data, leaving fewer held-out test rows.',
        whyDown: isAr
          ? 'خفض نسبة التدريب بيحجز عينة اختبار أكبر للتقييم، لكنه بيقلّل بيانات التدريب.'
          : 'A smaller train split keeps a bigger test set at the expense of training volume.',
      },
      {
        key: 'folds',
        label: isAr ? 'طيّات CV' : 'CV folds',
        value: folds,
        display: String(folds),
        whyUp: isAr
          ? 'زيادة عدد الطيّات بيخلّي كل طيّة أصغر شوية لكنه بيدي تقدير أكثر استقرارًا لأداء النموذج.'
          : 'More folds make each validation slice smaller while yielding a smoother, steadier estimate.',
        whyDown: isAr
          ? 'تقليل الطيّات بيكبّر كل شريحة تحقق ويخلّي التدريب أسرع.'
          : 'Fewer folds speed up validation and create larger slices per fold.',
      },
    ],
    isAr ? 'صفوف متسرّبة' : 'Leaked rows',
    leaked,
    leaked.toLocaleString(),
  );

  return (
    <SandboxShell
      lang={lang}
      whyChanged={whyChanged}
      onReset={reset}
      exportFilename="income-pipeline-split.csv"
      exportRows={[
        { metric: 'Mode', value: clean ? 'Isolated Pipeline' : 'Pre-split Leakage' },
        { metric: 'Total Rows', value: String(rows) },
        { metric: 'Train Rows', value: String(trainRows) },
        { metric: 'Held-out Test Rows', value: String(testRows) },
        { metric: 'CV Folds', value: String(folds) },
        { metric: 'Val Rows / Fold', value: String(valPerFold) },
        { metric: 'Leaked Test Rows', value: String(leaked) },
      ]}
      presets={[
        { id: 'clean80', label: isAr ? 'تقسيم نظيف 80/20' : 'Clean 80/20', apply: () => { setClean(true); setRows(32561); setTrainPct(80); setFolds(5); } },
        { id: 'leak', label: isAr ? 'فخ التسرّب' : 'Leakage trap', apply: () => { setClean(false); setRows(32561); setTrainPct(80); setFolds(5); } },
        { id: 'cv10', label: isAr ? '10 طيّات دقيقة' : 'Strict 10-fold', apply: () => { setClean(true); setRows(32561); setTrainPct(85); setFolds(10); } },
      ]}
      insight={
        clean
          ? isAr
            ? `عزل كامل: ${testRows.toLocaleString()} صف اختبار محجوزون بالكامل ولا يلمسون مرحلة الترميز أو التحجيم.`
            : `Zero leakage: ${testRows.toLocaleString()} test rows stay strictly untouched through encoding and scaling.`
          : isAr
            ? `تحذير تسرب: ${leaked.toLocaleString()} صف من الاختبار دخلوا في حساب إحصائيات المعالجة المسبقة!`
            : `Leakage warning: ${leaked.toLocaleString()} held-out test rows polluted preprocessing statistics before evaluation.`
      }
      title={isAr ? 'حاسبة تقسيم البيانات وكشف التسرّب' : 'Train/Test Split & Leakage Calculator'}
      subtitle={
        isAr
          ? 'عدّل حجم البيانات ونسبة التدريب وبدّل بين Pipeline نظيف ومعالجة قبل التقسيم.'
          : 'Configure row count, train split, and CV folds — compare clean pipelines vs. test leakage.'
      }
      disclaimer={
        isAr
          ? 'حسابات دقيقة لعدد الصفوف في كل مرحلة لإبراز سبب أهمية العزل داخل Scikit-learn Pipeline.'
          : 'Exact split arithmetic showing how many test rows touch preprocessing statistics under each setup.'
      }
      controls={
        <>
          <ChoiceBar
            value={clean ? 'clean' : 'leak'}
            onChange={(v) => setClean(v === 'clean')}
            options={[
              { id: 'clean', label: isAr ? 'Pipeline معزول' : 'Isolated pipeline' },
              { id: 'leak', label: isAr ? 'تسرب قبل التقسيم' : 'Pre-split leakage' },
            ]}
          />
          <NumericControl label={isAr ? 'إجمالي الصفوف' : 'Total rows'} value={rows} min={1000} max={100000} step={500} onChange={setRows} />
          <NumericControl label={isAr ? 'نسبة التدريب' : 'Train split'} value={trainPct} min={50} max={90} step={5} unit="%" onChange={setTrainPct} />
          <NumericControl label={isAr ? 'عدد طيّات CV' : 'CV folds (K)'} value={folds} min={3} max={10} step={1} onChange={setFolds} />
        </>
      }
      outputs={
        <>
          <MetricReadout label={isAr ? 'صفوف التدريب' : 'Train rows'} value={trainRows.toLocaleString()} />
          <MetricReadout label={isAr ? 'صفوف الاختبار' : 'Held-out test'} value={testRows.toLocaleString()} />
          <MetricReadout label={isAr ? 'حجم كل طيّة' : 'Val rows / fold'} value={valPerFold.toLocaleString()} />
          <MetricReadout
            label={isAr ? 'صفوف متسرّبة' : 'Leaked rows'}
            value={leaked.toLocaleString()}
            accent={leaked > 0}
            hint={leaked === 0 ? (isAr ? 'عزل كامل' : 'Zero leakage') : isAr ? 'تؤثر على المقياس' : 'Pollutes fit'}
          />
        </>
      }
      visual={
        <div className="h-[245px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="stage" stroke="var(--text-subtle)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip content={<SandboxTooltip />} />
              <Bar dataKey="train" stackId="a" name={isAr ? 'تدريب' : 'Train'} fill={ROSE} />
              <Bar dataKey="test" stackId="a" name={isAr ? 'تعرض اختبار' : 'Test exposure'} fill={LAVENDER} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
    />
  );
}

/* 10. ADULT CENSUS INCOME */
function AdultCensusSandbox({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [age, setAge] = useState(38);
  const [eduYears, setEduYears] = useState(13);
  const [hours, setHours] = useState(44);
  const [capGain, setCapGain] = useState(2500);
  const [married, setMarried] = useState<'married' | 'single'>('married');

  const reset = () => {
    setAge(38);
    setEduYears(13);
    setHours(44);
    setCapGain(2500);
    setMarried('married');
  };

  const fEdu = Math.round(((eduYears - 6) / 10) * 32);
  const fAge = Math.round(Math.min(20, Math.max(0, (age - 20) * 0.52)));
  const fHours = Math.round(Math.min(20, Math.max(0, (hours - 20) * 0.45)));
  const fCap = Math.round(Math.min(18, capGain / 850));
  const fMar = married === 'married' ? 14 : 2;
  const totalIndex = Math.min(96, Math.max(4, fEdu + fAge + fHours + fCap + fMar));
  const annualHours = hours * 52;

  const contrib = [
    { factor: isAr ? 'التعليم' : 'Education', score: fEdu },
    { factor: isAr ? 'العمر' : 'Age', score: fAge },
    { factor: isAr ? 'ساعات العمل' : 'Hours/wk', score: fHours },
    { factor: isAr ? 'رأس المال' : 'Capital gain', score: fCap },
    { factor: isAr ? 'الحالة' : 'Marital', score: fMar },
  ];

  const whyChanged = useWhyChanged(
    lang,
    [
      {
        key: 'married',
        label: isAr ? 'الحالة الاجتماعية' : 'Marital status',
        value: married === 'single',
        display: married === 'married' ? (isAr ? 'متزوج' : 'Married') : isAr ? 'أعزب' : 'Single',
        whyUp: isAr
          ? 'في أنماط بيانات Census التاريخية، فئة الأعزب عادةً ترتبط بمتوسط عمر أصغر وبمساهمة أقل في المؤشر التوضيحي.'
          : 'In the historical Census patterns, single status tends to correlate with earlier career age and lower index weight.',
        whyDown: isAr
          ? 'في أنماط بيانات Census التاريخية، فئة المتزوج بترتبط بوزن أعلى لأن كتير منهم في منتصف المسار المهني.'
          : 'In the historical Census patterns, married status carries a higher directional weight.',
      },
      {
        key: 'age',
        label: isAr ? 'العمر' : 'Age',
        value: age,
        display: `${age} y`,
        whyUp: isAr
          ? 'زيادة العمر غالبًا بترتبط بسنوات خبرة وتدرّج وظيفي أطول، فبترفع المؤشر التوضيحي تدريجيًا.'
          : 'Higher age generally tracks longer career tenure, nudging the illustrative index upward.',
        whyDown: isAr
          ? 'العمر الأصغر عادةً في بداية السلم المهني، فمساهمته في المؤشر بتكون أقل.'
          : 'Younger age typically reflects early-career stages with smaller directional weight.',
      },
      {
        key: 'eduYears',
        label: isAr ? 'سنوات التعليم' : 'Education years',
        value: eduYears,
        display: `${eduYears} y`,
        whyUp: isAr
          ? 'التعليم هو أقوى عامل في المؤشر هنا؛ كل سنة زيادة بترفع احتمالية الانتقال لفئة الدخل الأعلى بوضوح.'
          : 'Education carries the largest weight here, lifting the directional index strongly.',
        whyDown: isAr
          ? 'انخفاض سنوات التعليم بيقلّل وزن أقوى عامل تمييزي في هذا النموذج التوضيحي.'
          : 'Fewer education years lower the strongest single contributor in this explorer.',
      },
      {
        key: 'hours',
        label: isAr ? 'ساعات العمل' : 'Hours / week',
        value: hours,
        display: `${hours} h`,
        whyUp: isAr
          ? 'زيادة ساعات العمل الأسبوعية بترفع إجمالي الساعات السنوية ومساهمة الجهد في المؤشر.'
          : 'Working more hours per week increases annual hours and pushes the index slightly upward.',
        whyDown: isAr
          ? 'تقليل ساعات العمل بيخفض الساعات السنوية ووزن هذا العامل.'
          : 'Fewer weekly hours reduce annual hours and its contribution score.',
      },
      {
        key: 'capGain',
        label: isAr ? 'رأس المال' : 'Capital gain',
        value: capGain,
        display: `$${capGain.toLocaleString()}`,
        whyUp: isAr
          ? 'أي مكاسب رأسمالية أو استثمارية بتكون إشارة قوية جدًا على دخل سنوي أعلى.'
          : 'Positive capital gains strongly signal higher overall income brackets in Census data.',
        whyDown: isAr
          ? 'تقليل مكاسب رأس المال بيعتمد المؤشر أكتر على التعليم والخبرة وساعات العمل.'
          : 'Lower capital gains shift the index back to education, experience, and work hours.',
      },
    ],
    isAr ? 'المؤشر التوضيحي' : 'Profile index',
    totalIndex,
    `${totalIndex}%`,
  );

  return (
    <SandboxShell
      lang={lang}
      whyChanged={whyChanged}
      onReset={reset}
      exportFilename="adult-census-profile.csv"
      exportRows={[
        { metric: 'Age', value: String(age) },
        { metric: 'Education Years', value: String(eduYears) },
        { metric: 'Hours / Week', value: String(hours) },
        { metric: 'Capital Gain ($)', value: String(capGain) },
        { metric: 'Marital Status', value: married },
        { metric: 'Annual Hours', value: String(annualHours) },
        { metric: 'Illustrative Index', value: `${totalIndex}%` },
        { metric: 'Bracket Hint', value: totalIndex >= 52 ? '> $50K' : '<= $50K' },
      ]}
      presets={[
        { id: 'early', label: isAr ? 'بداية المسار' : 'Early career', apply: () => { setAge(24); setEduYears(12); setHours(38); setCapGain(0); setMarried('single'); } },
        { id: 'mid', label: isAr ? 'خبرة متوسطة' : 'Mid-career grad', apply: () => { setAge(39); setEduYears(14); setHours(45); setCapGain(2000); setMarried('married'); } },
        { id: 'cap', label: isAr ? 'رأس مال مرتفع' : 'High capital', apply: () => { setAge(48); setEduYears(16); setHours(50); setCapGain(12000); setMarried('married'); } },
      ]}
      insight={
        isAr
          ? `أكبر عامل مساهمة في هذا السيناريو هو: ${[...contrib].sort((a, b) => b.score - a.score)[0].factor}، والمؤشر التوضيحي ${totalIndex}%.`
          : `Strongest contributor in this profile is ${[...contrib].sort((a, b) => b.score - a.score)[0].factor}, yielding an illustrative ${totalIndex}% index.`
      }
      title={isAr ? 'مجرّب خصائص الدخل التفاعلي' : 'Census Profile Explorer'}
      subtitle={
        isAr
          ? 'أدخل العمر وسنوات التعليم وساعات العمل والمكاسب لترى وزن كل عامل في التمييز بين فئتي الدخل.'
          : 'Adjust age, education years, weekly hours, and capital gain to inspect directional factor weights.'
      }
      disclaimer={
        isAr
          ? 'مؤشر توضيحي مبني على أنماط EDA العامة في بيانات Census (ليس مخرج نموذج مدرّب فعلي على الخادم).'
          : 'Educational EDA-inspired directional index — not a live prediction from a trained server model.'
      }
      controls={
        <>
          <ChoiceBar
            value={married}
            onChange={setMarried}
            options={[
              { id: 'married', label: isAr ? 'متزوج' : 'Married' },
              { id: 'single', label: isAr ? 'أعزب' : 'Single' },
            ]}
          />
          <NumericControl label={isAr ? 'العمر' : 'Age'} value={age} min={18} max={75} step={1} unit="y" onChange={setAge} />
          <NumericControl label={isAr ? 'سنوات التعليم' : 'Education years'} value={eduYears} min={6} max={16} step={1} unit="y" onChange={setEduYears} />
          <NumericControl label={isAr ? 'ساعات العمل / أسبوع' : 'Hours per week'} value={hours} min={10} max={70} step={1} unit="h" onChange={setHours} />
          <NumericControl label={isAr ? 'مكاسب رأس المال' : 'Capital gain'} value={capGain} min={0} max={20000} step={500} unit="$" onChange={setCapGain} />
        </>
      }
      outputs={
        <>
          <MetricReadout label={isAr ? 'المؤشر التوضيحي' : 'Profile index'} value={`${totalIndex}%`} accent />
          <MetricReadout label={isAr ? 'الفئة التقديرية' : 'Bracket hint'} value={totalIndex >= 52 ? '> $50K' : '<= $50K'} accent={totalIndex >= 52} />
          <MetricReadout label={isAr ? 'ساعات سنوية' : 'Annual hours'} value={annualHours.toLocaleString()} />
          <MetricReadout label={isAr ? 'مساهمة التعليم' : 'Edu weight'} value={`+${fEdu}`} />
        </>
      }
      visual={
        <div className="h-[245px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={contrib} layout="vertical" margin={{ top: 4, right: 16, left: 6, bottom: 0 }}>
              <CartesianGrid stroke={GRID_STROKE} horizontal={false} />
              <XAxis type="number" stroke="var(--text-subtle)" fontSize={10} tickLine={false} axisLine={false} domain={[0, 35]} />
              <YAxis type="category" dataKey="factor" width={82} stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<SandboxTooltip />} />
              <Bar dataKey="score" name={isAr ? 'المساهمة' : 'Weight'} fill={ROSE} radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
    />
  );
}

export function ProjectNumericSandbox({
  project,
  lang,
}: {
  project: ProjectItem;
  lang: Language;
}) {
  switch (project.id) {
    case 'aerotrust':
      return <AerotrustSandbox lang={lang} />;
    case 'aircraft-fuel-stability':
      return <FuelStabilitySandbox lang={lang} />;
    case 'home-credit-default-risk-eda':
      return <HomeCreditSandbox lang={lang} />;
    case 'smartdoc-ai':
      return <SmartDocSandbox lang={lang} />;
    case 'dry-bean-dataset':
      return <DryBeanSandbox lang={lang} />;
    case 'retail-churn':
      return <RetailChurnSandbox lang={lang} />;
    case 'online-retail-ii':
      return <OnlineRetailSandbox lang={lang} />;
    case 'airlines':
      return <AirlinesSandbox lang={lang} />;
    case 'income-prediction':
      return <IncomePipelineSandbox lang={lang} />;
    default:
      return <AdultCensusSandbox lang={lang} />;
  }
}
