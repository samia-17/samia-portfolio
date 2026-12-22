import { useMemo, useState } from 'react';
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
import { RotateCcw } from 'lucide-react';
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

function SandboxShell({
  title,
  subtitle,
  disclaimer,
  onReset,
  lang,
  controls,
  outputs,
  visual,
}: {
  title: string;
  subtitle: string;
  disclaimer: string;
  onReset: () => void;
  lang: Language;
  controls: React.ReactNode;
  outputs: React.ReactNode;
  visual: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-[var(--text-primary)] sm:text-lg">
            {title}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-subtle)]">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'ar' ? 'إعادة ضبط' : 'Reset'}</span>
        </button>
      </div>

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

  return (
    <SandboxShell
      lang={lang}
      onReset={reset}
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

  return (
    <SandboxShell
      lang={lang}
      onReset={reset}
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

  return (
    <SandboxShell
      lang={lang}
      onReset={reset}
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

  return (
    <SandboxShell
      lang={lang}
      onReset={reset}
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

  return (
    <SandboxShell
      lang={lang}
      onReset={reset}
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

  return (
    <SandboxShell
      lang={lang}
      onReset={reset}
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

  return (
    <SandboxShell
      lang={lang}
      onReset={reset}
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

  return (
    <SandboxShell
      lang={lang}
      onReset={reset}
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

  return (
    <SandboxShell
      lang={lang}
      onReset={reset}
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

  return (
    <SandboxShell
      lang={lang}
      onReset={reset}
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
