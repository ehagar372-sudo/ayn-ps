'use client'

import { useState } from 'react'
import { CheckCircle2, ShieldAlert } from 'lucide-react'
import { type Alert } from '@/lib/surveillance-data'

type AlertStatus = 'ongoing' | 'handled' | 'filtered'

export function FalseAlarmReview({
  alerts,
  statuses,
  onDismiss,
}: {
  alerts: Alert[]
  statuses: Record<string, AlertStatus>
  onDismiss: (id: string) => void
}) {
  const [threshold, setThreshold] = useState(75)
  const candidates = alerts.filter((alert) => alert.confidence <= threshold && (statuses[alert.id] ?? 'ongoing') === 'ongoing')

  return (
    <section id="sec-false-alarms" aria-labelledby="false-alarms-title" className="glass flex flex-col gap-4 rounded-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="false-alarms-title" className="flex items-center gap-2 text-sm font-bold"><ShieldAlert className="size-4 text-medical" aria-hidden />مراجعة التنبيهات منخفضة الثقة</h2>
          <p className="mt-1 text-xs text-muted-foreground">قائمة إرشادية من بيانات العرض، لا يصنّفها نموذج AI فعلي.</p>
        </div>
        <span className="rounded-full border border-suspicious/40 bg-suspicious/10 px-2.5 py-1 text-[10px] font-semibold text-suspicious">تجريبي</span>
      </div>

      <label htmlFor="false-alarm-threshold" className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="shrink-0">حد الثقة للمراجعة</span>
        <input id="false-alarm-threshold" type="range" min="50" max="95" step="5" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} className="h-2 min-w-0 flex-1 accent-cyan" />
        <span className="w-10 text-end font-mono tabular-nums text-foreground" dir="ltr">≤ {threshold}%</span>
      </label>

      <ul className="flex flex-col gap-2">
        {candidates.map((alert, index) => (
          <li key={alert.id} style={{ animationDelay: `${index * 45}ms` }} className="animate-card-enter flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary/35 p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{alert.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{alert.location} · {alert.id}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-medical/40 bg-medical/10 px-2.5 py-1 text-xs font-bold text-medical" dir="ltr">{alert.confidence}%</span>
              <button type="button" onClick={() => onDismiss(alert.id)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-muted-foreground transition-colors hover:border-cyan/40 hover:text-foreground">
                <CheckCircle2 className="size-3.5" aria-hidden />استبعاد توضيحي
              </button>
            </div>
          </li>
        ))}
        {candidates.length === 0 && (
          <li className="rounded-xl border border-dashed border-border px-4 py-7 text-center text-sm text-muted-foreground">
            لا توجد عينات ضمن هذا الحد حاليًا.
          </li>
        )}
      </ul>
      <p className="text-[11px] leading-5 text-muted-foreground">قرارات المراجعة محلية للجلسة ولا تُحفظ في قاعدة البيانات أو تُرسل إلى جهة.</p>
    </section>
  )
}
