'use client'

import { useState } from 'react'
import {
  AlertTriangle,
  BrainCircuit,
  ChevronLeft,
  ClipboardList,
  Eye,
  Filter,
  LayoutDashboard,
  Radio,
  ScanEye,
  Send,
  ShieldCheck,
  Siren,
  Video,
  Zap,
} from 'lucide-react'

const PROBLEMS = [
  { icon: Siren, text: 'تأخر الإبلاغ عن الجرائم والمشاجرات لدقائق حرجة بسبب اعتماد المراقبة على العين البشرية.' },
  { icon: AlertTriangle, text: 'حوادث الطرق تُكتشف غالباً بعد وصول بلاغ من المواطنين، لا من الكاميرا التي رصدتها.' },
  { icon: Eye, text: 'مشغّل واحد لا يستطيع مراقبة أكثر من 4-6 شاشات بفاعلية، بينما تضم المدن آلاف الكاميرات.' },
]

const SOLUTIONS = [
  { icon: ScanEye, text: 'هدف مستقبلي: تحليل بث الكاميرات بعد ربط مصدر حي ونموذج كشف معتمد.' },
  { icon: Zap, text: 'التوجيه الآلي المقترح يحتاج تكاملًا فعليًا مع جهات الاستجابة ولم يُفعّل بعد.' },
  { icon: ShieldCheck, text: 'فلترة البلاغات فكرة ضمن نطاق المشروع؛ لا يوجد نموذج استنتاج متصل في النسخة الحالية.' },
]

const STEPS = [
  {
    icon: Video,
    title: 'استقبال البث المباشر',
    en: 'CCTV Ingestion',
    detail: 'مسار مقترح لربط مصادر بث؛ لا يوجد مصدر كاميرا حي موصول في النسخة الحالية.'
  },
  {
    icon: BrainCircuit,
    title: 'رصد الذكاء الاصطناعي',
    en: 'AI Detection',
    detail: 'تصنيفات الأحداث في العرض أمثلة ثابتة؛ لم يُدمج نموذج رؤية حاسوبية أو تُقَس دقته بعد.'
  },
  {
    icon: Filter,
    title: 'فلترة البلاغات الكاذبة',
    en: 'False Alarm Engine',
    detail: 'طبقة تحقق مقترحة؛ لا توجد قياسات فعلية لنسبة تقليل التنبيهات في هذه النسخة.'
  },
  {
    icon: Send,
    title: 'توجيه البلاغ فورياً',
    en: 'Automated Dispatch',
    detail: 'التوجيه إلى الجهات والإرسال الخارجي غير مفعّلين؛ أزرار العرض لا ترسل بلاغات فعلية.'
  },
  {
    icon: ClipboardList,
    title: 'سجل غرفة التحكم',
    en: 'Command Log',
    detail: 'بلاغات المواطنين تُحفظ في قاعدة البيانات؛ أما أحداث العرض وقراراته فلا تُؤرشف كتشغيل فعلي.'
  },
]

const FEATURES = [
  {
    icon: Radio,
    title: 'ربط مصادر البث',
    detail: 'ميزة مستهدفة؛ لا يوجد بث كاميرات حي متصل في النسخة الحالية.',
    metric: 'غير متصل',
    metricLabel: 'حالة البث',
  },
  {
    icon: Send,
    title: 'توجيه البلاغات',
    detail: 'التوجيه إلى جهات الاستجابة تصور مستقبلي، والأزرار الحالية لا ترسل بلاغات خارجية.',
    metric: 'غير مفعّل',
    metricLabel: 'الإرسال الخارجي',
  },
  {
    icon: ShieldCheck,
    title: 'فلترة التنبيهات',
    detail: 'لا يوجد نموذج كشف متصل أو قياس منشور لمعدل الإنذارات الكاذبة.',
    metric: 'لا قياسات',
    metricLabel: 'نتائج الكشف',
  },
  {
    icon: LayoutDashboard,
    title: 'لوحة وتقارير العمليات',
    detail: 'تقارير البلاغات المحفوظة متاحة من قاعدة البيانات؛ أقسام الرصد الرئيسية ما زالت بيانات عرض.',
    metric: 'جزئي',
    metricLabel: 'حالة التنفيذ',
  },
]

function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold tracking-widest text-cyan" dir="ltr">
          {eyebrow}
        </span>
        <h2 id={id} className="text-2xl font-bold text-balance md:text-3xl">
          {title}
        </h2>
      </div>
      {children}
    </section>
  )
}

export function PitchView({ onOpenDashboard }: { onOpenDashboard: () => void }) {
  const [activeStep, setActiveStep] = useState(1)

  return (
    <div className="flex flex-col gap-16 pb-8 animate-fade-up">
      <section className="glass relative overflow-hidden rounded-2xl p-8 md:p-14">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-[size:40px_40px] opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="relative flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex max-w-2xl flex-col gap-5">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan/40 bg-cyan/10 px-3 py-1 text-xs font-semibold text-cyan">
              <span className="size-1.5 rounded-full bg-cyan animate-pulse-dot" />
              تصور تقني — النسخة الحالية للعرض فقط
            </span>
            <h2 className="text-3xl font-bold leading-tight text-balance md:text-5xl">
              مشروع عين: تصور لغرفة عمليات مرورية أكثر ترابطًا
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground text-pretty md:text-lg">
              تصور لمنصة تربط الرصد المروري وغرفة العمليات. النسخة الحالية واجهة توضيحية؛ لا تتصل ببث كاميرات حي ولا تشغّل نموذج كشف أو إرسال تلقائي.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenDashboard}
                className="flex items-center gap-2 rounded-xl bg-cyan px-5 py-3 text-sm font-bold text-primary-foreground transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_28px_-4px_var(--cyan)]"
              >
                استكشف لوحة العرض
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <a
                href="#how-it-works"
                className="flex items-center gap-2 rounded-xl border border-border bg-secondary/60 px-5 py-3 text-sm font-semibold text-foreground transition-all duration-300 hover:border-cyan/50"
              >
                كيف يعمل النظام؟
              </a>
            </div>
          </div>

          <dl className="grid w-full grid-cols-3 gap-3 lg:w-auto lg:min-w-[22rem]">
            {[
              { v: 'مقترح', l: 'مصادر البث' },
              { v: 'غير مقاسة', l: 'دقة الكشف' },
              { v: 'غير متاح', l: 'زمن الاستجابة' },
            ].map((s) => (
              <div key={s.l} className="flex flex-col gap-1 rounded-xl border border-border bg-background/60 p-4 text-center">
                <dd className="text-lg font-bold text-cyan text-balance" dir="auto">
                  {s.v}
                </dd>
                <dt className="text-[11px] text-muted-foreground">{s.l}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Section id="problem-solution" eyebrow="01 — THE PROBLEM & SOLUTION" title="المشكلة التي نحلّها، والحل الذي نقدّمه">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="glass flex flex-col gap-4 rounded-2xl border-t-2 border-t-police p-6">
            <h3 className="flex items-center gap-2 text-lg font-bold text-police">
              <AlertTriangle className="size-5" aria-hidden />
              المشكلة: المراقبة البشرية تتأخر
            </h3>
            <ul className="flex flex-col gap-3">
              {PROBLEMS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3 rounded-xl border border-border bg-background/50 p-3 text-sm leading-relaxed text-pretty">
                  <Icon className="mt-0.5 size-4 shrink-0 text-police" aria-hidden />
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <div className="glass flex flex-col gap-4 rounded-2xl border-t-2 border-t-cyan p-6 glow-cyan">
            <h3 className="flex items-center gap-2 text-lg font-bold text-cyan">
              <Eye className="size-5" aria-hidden />
              الحل: مشروع عين
            </h3>
            <ul className="flex flex-col gap-3">
              {SOLUTIONS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3 rounded-xl border border-cyan/20 bg-cyan/5 p-3 text-sm leading-relaxed text-pretty">
                  <Icon className="mt-0.5 size-4 shrink-0 text-cyan" aria-hidden />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

        <Section id="how-it-works" eyebrow="02 — PROPOSED FLOW" title="مسار العمل المقترح بعد اكتمال التكاملات">
        <div className="glass rounded-2xl p-6">
          <ol className="flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-0">
            {STEPS.map((step, i) => {
              const Icon = step.icon
              const active = activeStep === i
              return (
                <li key={step.title} className="flex flex-1 items-stretch gap-0 lg:flex-col">
                  <button
                    type="button"
                    onClick={() => setActiveStep(i)}
                    aria-pressed={active}
                    className={`flex w-full flex-1 flex-col items-center gap-3 rounded-xl border p-4 text-center transition-all duration-300 ${
                      active
                        ? 'border-cyan/60 bg-cyan/10 glow-cyan scale-[1.02]'
                        : 'border-border bg-background/50 hover:border-cyan/40'
                    }`}
                  >
                    <span
                      className={`flex size-12 items-center justify-center rounded-xl border ${
                        active ? 'border-cyan bg-cyan text-primary-foreground' : 'border-border bg-secondary text-cyan'
                      }`}
                    >
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <span className="text-sm font-bold">{step.title}</span>
                    <span className="text-[10px] tracking-wider text-muted-foreground" dir="ltr">
                      {step.en}
                    </span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <div className="hidden h-0.5 w-6 shrink-0 self-center lg:block flow-line" aria-hidden />
                  )}
                </li>
              )
            })}
          </ol>
          <p className="mt-5 rounded-xl border border-cyan/20 bg-cyan/5 p-4 text-sm leading-relaxed text-pretty">
            <span className="me-2 font-bold text-cyan">الخطوة {activeStep + 1}:</span>
            {STEPS[activeStep].detail}
          </p>
        </div>
      </Section>

        <Section id="features" eyebrow="03 — CURRENT STATUS" title="الأهداف وحالة التنفيذ الحالية">
        <div className="grid gap-4 sm:grid-cols-2">
        {FEATURES.map(({ icon: Icon, title, detail, metric, metricLabel }, index) => (
          <article key={title} style={{ animationDelay: `${index * 55}ms` }} className="animate-card-enter glass flex flex-col gap-4 rounded-2xl p-6 lift hover:border-cyan/50">
              <div className="flex items-start justify-between gap-4">
                <span className="flex size-11 items-center justify-center rounded-xl border border-cyan/30 bg-cyan/10 text-cyan">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="text-end">
                  <span className="block text-xl font-bold tabular-nums text-cyan" dir="ltr">
                    {metric}
                  </span>
                  <span className="text-[11px] text-muted-foreground">{metricLabel}</span>
                </div>
              </div>
              <h3 className="text-base font-bold text-balance">{title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{detail}</p>
            </article>
          ))}
        </div>
      </Section>

      <section className="glass flex flex-col items-center gap-4 rounded-2xl border-cyan/30 p-8 text-center glow-cyan">
        <h2 className="text-2xl font-bold text-balance">تصور قابل للتكامل بعد استكمال الربط والاختبارات</h2>
        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground text-pretty">
          يعتمد التشغيل الفعلي على ربط مصادر الفيديو، اعتماد نموذج الكشف، واختبار واجهات الجهات المستقبلة. لا تتوفر هذه التكاملات في الإصدار الحالي.
        </p>
        <button
          type="button"
          onClick={onOpenDashboard}
          className="flex items-center gap-2 rounded-xl bg-cyan px-5 py-3 text-sm font-bold text-primary-foreground transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_28px_-4px_var(--cyan)]"
        >
          الانتقال إلى غرفة العمليات
          <ChevronLeft className="size-4" aria-hidden />
        </button>
      </section>
    </div>
  )
}
