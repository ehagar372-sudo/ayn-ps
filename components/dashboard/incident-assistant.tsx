'use client'

import { useMemo, useState } from 'react'
import { Clipboard, FileText, Sparkles } from 'lucide-react'
import { type Alert } from '@/lib/surveillance-data'

export type IncidentDraftMode = 'summary' | 'report'
export type IncidentDraftGenerator = (alert: Alert, mode: IncidentDraftMode) => Promise<string>

const SEVERITY_LABEL: Record<Alert['severity'], string> = {
  police: 'مرتفع',
  medical: 'متوسط',
  suspicious: 'منخفض',
  resolved: 'منخفض',
}

function createTemplateDraft(alert: Alert, mode: IncidentDraftMode) {
  if (mode === 'summary') {
    return [
      `ملخص توضيحي — ${alert.id}`,
      `${alert.title} في ${alert.location} قرب ${alert.camera}.`,
      `الوقت المسجل في العينة: ${alert.time}. مستوى الخطورة المعروض: ${SEVERITY_LABEL[alert.severity]}.`,
      `قيمة الثقة التجريبية: ${alert.confidence}%.`,
      'هذه صياغة قالب محلي من بيانات عرض ثابتة وليست ملخصًا مولّدًا بنموذج ذكاء اصطناعي.',
    ].join('\n')
  }

  return [
    'مسودة تقرير حادثة — للعرض فقط',
    `المعرف: ${alert.id}`,
    `العنوان: ${alert.title}`,
    `الموقع: ${alert.location} — ${alert.camera}`,
    `وقت العينة: ${alert.time}`,
    `الجهة المقترحة في بيانات المثال: ${alert.agencyLabel}`,
    `مستوى الخطورة: ${SEVERITY_LABEL[alert.severity]} · الثقة المعروضة: ${alert.confidence}%`,
    'المسودة مركّبة محليًا من حقول العينة، ولا يتم إرسالها أو توليدها بواسطة AI فعلي.',
  ].join('\n')
}

export function IncidentAssistant({ alerts, generator }: { alerts: Alert[]; generator?: IncidentDraftGenerator }) {
  const [selectedId, setSelectedId] = useState(alerts[0]?.id ?? '')
  const [mode, setMode] = useState<IncidentDraftMode>('summary')
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState('')
  const selected = alerts.find((alert) => alert.id === selectedId) ?? alerts[0] ?? null

  const summaryLabel = useMemo(() => mode === 'summary' ? 'ملخص' : 'تقرير', [mode])

  async function generateDraft() {
    if (!selected || pending) return
    setPending(true)
    setNotice('')
    try {
      const result = generator ? await generator(selected, mode) : createTemplateDraft(selected, mode)
      setDraft(result)
    } catch {
      setNotice('تعذر إعداد المسودة الآن.')
    } finally {
      setPending(false)
    }
  }

  async function copyDraft() {
    if (!draft) return
    try {
      await navigator.clipboard.writeText(draft)
      setNotice('تم نسخ المسودة.')
    } catch {
      setNotice('تعذر النسخ من هذا المتصفح؛ يمكنك تحديد النص ونسخه يدويًا.')
    }
  }

  return (
    <section id="sec-ai-assistant" aria-labelledby="assistant-title" className="glass flex flex-col gap-4 rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="assistant-title" className="flex items-center gap-2 text-sm font-bold">
            <Sparkles className="size-4 text-cyan" aria-hidden />
            مساعد الحوادث
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {generator ? 'يُستخدم الموصل الذي يمرره التطبيق لإعداد المسودة.' : 'مسودة قالبية من العينة؛ لا يوجد نموذج AI متصل.'}
          </p>
        </div>
        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${generator ? 'border-resolved/40 bg-resolved/10 text-resolved' : 'border-suspicious/40 bg-suspicious/10 text-suspicious'}`}>
          {generator ? 'موصل AI مفعّل' : 'قالب محلي تجريبي'}
        </span>
      </div>

      {alerts.length ? (
        <>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground" htmlFor="assistant-incident">
              اختيار عينة
              <select
                id="assistant-incident"
                value={selected?.id ?? ''}
                onChange={(event) => {
                  setSelectedId(event.target.value)
                  setDraft('')
                  setNotice('')
                }}
                className="h-10 min-w-0 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-cyan/60 focus:ring-2 focus:ring-cyan/20"
              >
                {alerts.map((alert) => <option key={alert.id} value={alert.id}>{alert.id} — {alert.title}</option>)}
              </select>
            </label>
            <div className="flex rounded-xl border border-border bg-secondary/50 p-1" role="group" aria-label="نوع المسودة">
              <button type="button" aria-pressed={mode === 'summary'} onClick={() => { setMode('summary'); setDraft('') }} className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${mode === 'summary' ? 'bg-cyan/15 text-cyan' : 'text-muted-foreground hover:text-foreground'}`}>
                <span className="inline-flex items-center gap-1.5"><Sparkles className="size-3.5" aria-hidden />ملخص</span>
              </button>
              <button type="button" aria-pressed={mode === 'report'} onClick={() => { setMode('report'); setDraft('') }} className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${mode === 'report' ? 'bg-cyan/15 text-cyan' : 'text-muted-foreground hover:text-foreground'}`}>
                <span className="inline-flex items-center gap-1.5"><FileText className="size-3.5" aria-hidden />تقرير</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={generateDraft} disabled={!selected || pending} className="inline-flex h-10 items-center gap-2 rounded-xl bg-cyan px-4 text-sm font-bold text-primary-foreground transition-colors hover:bg-cyan/90 disabled:cursor-not-allowed disabled:opacity-50">
              <Sparkles className="size-4" aria-hidden />
              {pending ? 'جارٍ إعداد المسودة...' : `إنشاء ${summaryLabel} توضيحي`}
            </button>
            {draft && <button type="button" onClick={copyDraft} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-secondary/50 px-4 text-sm font-semibold text-muted-foreground transition-colors hover:border-cyan/40 hover:text-foreground"><Clipboard className="size-4" aria-hidden />نسخ</button>}
          </div>

          {draft ? (
            <pre className="whitespace-pre-wrap rounded-xl border border-cyan/20 bg-background/70 p-4 font-sans text-sm leading-7 text-foreground" aria-live="polite">{draft}</pre>
          ) : (
            <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">اختر عينة ثم أنشئ ملخصًا أو تقريرًا توضيحيًا.</p>
          )}
          {notice && <p role="status" className="text-xs text-muted-foreground">{notice}</p>}
        </>
      ) : (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">لا توجد عينات تنبيه متاحة للمساعدة.</p>
      )}
    </section>
  )
}
