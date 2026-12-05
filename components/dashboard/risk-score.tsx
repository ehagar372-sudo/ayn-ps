import { AlertTriangle, Info } from 'lucide-react'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { type Alert, SEVERITY_CLASS } from '@/lib/surveillance-data'

const SEVERITY_LABEL: Record<Alert['severity'], string> = {
  police: 'مرتفع',
  medical: 'متوسط',
  suspicious: 'منخفض',
  resolved: 'منخفض',
}

export function RiskScore({ alert, connectedScore }: { alert: Alert | null; connectedScore?: number }) {
  if (!alert) {
    return (
      <section className="glass flex min-h-56 flex-col justify-center rounded-2xl p-5" aria-labelledby="risk-title">
        <h2 id="risk-title" className="text-sm font-bold">مؤشر المخاطر التوضيحي</h2>
        <p className="mt-3 text-sm text-muted-foreground">لا توجد عينة تنبيه لعرض المؤشر.</p>
      </section>
    )
  }

  const isDemo = connectedScore === undefined
  const score = Math.max(0, Math.min(100, connectedScore ?? alert.confidence))
  const severity = SEVERITY_CLASS[alert.severity]
  const angle = `${score * 3.6}deg`

  return (
    <section id="sec-risk-score" aria-labelledby="risk-title" className="glass flex flex-col gap-4 rounded-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="risk-title" className="text-sm font-bold">مؤشر المخاطر</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {isDemo ? 'يعرض قيمة الثقة التجريبية للعينة المحددة.' : 'يعرض درجة مخاطرة من موصل التطبيق.'}
          </p>
        </div>
        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${isDemo ? 'border-suspicious/40 bg-suspicious/10 text-suspicious' : 'border-resolved/40 bg-resolved/10 text-resolved'}`}>
          {isDemo ? 'عينة فقط' : 'موصل متصل'}
        </span>
      </div>

      <div className="flex items-center gap-4 sm:gap-5">
        <div className="relative size-28 shrink-0 rounded-full p-2" style={{ background: `conic-gradient(var(--cyan) ${angle}, var(--border) ${angle})` }} role="img" aria-label={`مؤشر توضيحي ${score} من 100`}>
          <div className="flex size-full flex-col items-center justify-center rounded-full border border-border bg-card text-center">
            <AnimatedNumber value={score} className="text-2xl font-bold tabular-nums text-cyan" />
            <span className="text-[10px] text-muted-foreground" dir="ltr">/ 100</span>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <span className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${severity.border} ${severity.bg} ${severity.text}`}>
            <AlertTriangle className="size-3.5" aria-hidden />
            أولوية {SEVERITY_LABEL[alert.severity]}
          </span>
          <p className="truncate text-sm font-semibold">{alert.title}</p>
          <p className="text-xs text-muted-foreground">{alert.location} · {alert.time}</p>
          <p className="flex items-center gap-1.5 text-[11px] leading-5 text-muted-foreground">
            <Info className="size-3.5 shrink-0" aria-hidden />
            {isDemo ? 'القيمة مأخوذة من ثقة بيانات العرض، وليست ناتج استدلال فعلي.' : 'النتيجة مقدمة من موصل المخاطر الذي يمرره التطبيق.'}
          </p>
        </div>
      </div>
    </section>
  )
}
