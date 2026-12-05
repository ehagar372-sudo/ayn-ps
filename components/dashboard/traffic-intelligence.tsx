import { Activity, CarFront, Clock3, TriangleAlert } from 'lucide-react'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { INCIDENT_TYPE_LABEL, LOGS, type IncidentType, type LogEntry } from '@/lib/surveillance-data'

const TYPE_TONE: Record<IncidentType, string> = {
  fight: 'bg-police',
  traffic: 'bg-blue',
  fall: 'bg-medical',
  suspicious: 'bg-suspicious',
}

export function TrafficIntelligence({ entries = LOGS, source = 'demo' }: { entries?: LogEntry[]; source?: 'demo' | 'database' }) {
  const trafficCount = entries.filter((entry) => entry.type === 'traffic').length
  const followUpCount = entries.filter((entry) => entry.status === 'ongoing').length
  const typeCounts = (Object.keys(INCIDENT_TYPE_LABEL) as IncidentType[]).map((type) => ({
    type,
    count: entries.filter((entry) => entry.type === type).length,
  }))
  const maximum = Math.max(1, ...typeCounts.map((item) => item.count))

  return (
    <section id="sec-traffic-intelligence" aria-labelledby="traffic-intelligence-title" className="glass flex flex-col gap-4 rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="traffic-intelligence-title" className="text-sm font-bold">ذكاء حركة المرور</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {source === 'demo' ? 'قراءة وصفية من سجل العرض الثابت، وليست قياسًا مروريًا مباشرًا.' : 'ملخص وصفي من السجلات التي يمررها التطبيق؛ لا يمثل تدفقًا مروريًا حيًا.'}
          </p>
        </div>
        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${source === 'demo' ? 'border-suspicious/40 bg-suspicious/10 text-suspicious' : 'border-resolved/40 bg-resolved/10 text-resolved'}`}>
          {source === 'demo' ? 'بيانات نموذجية' : 'سجلات قاعدة البيانات'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-secondary/35 p-3">
          <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><Activity className="size-3.5" aria-hidden />{source === 'demo' ? 'أحداث في المثال' : 'سجلات محمّلة'}</span>
          <AnimatedNumber value={entries.length} className="mt-1 block text-2xl font-bold tabular-nums text-foreground" />
        </div>
        <div className="rounded-xl border border-border bg-secondary/35 p-3">
          <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><CarFront className="size-3.5" aria-hidden />{source === 'demo' ? 'حوادث سير نموذجية' : 'سجلات حوادث السير'}</span>
          <AnimatedNumber value={trafficCount} className="mt-1 block text-2xl font-bold tabular-nums text-cyan" />
        </div>
        <div className="col-span-2 rounded-xl border border-border bg-secondary/35 p-3 sm:col-span-1">
          <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><Clock3 className="size-3.5" aria-hidden />{source === 'demo' ? 'قيد المتابعة في المثال' : 'قيد المتابعة'}</span>
          <AnimatedNumber value={followUpCount} className="mt-1 block text-2xl font-bold tabular-nums text-medical" />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-secondary/30 p-3">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold"><TriangleAlert className="size-4 text-cyan" aria-hidden />توزيع الأنواع في السجل النموذجي</div>
        <ul className="flex flex-col gap-3">
          {typeCounts.map(({ type, count }, index) => (
            <li key={type} style={{ animationDelay: `${index * 40}ms` }} className="animate-card-enter flex items-center gap-3 text-xs">
              <span className="w-28 shrink-0 truncate text-muted-foreground">{INCIDENT_TYPE_LABEL[type]}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-background">
                <span className={`animate-chart-bar block h-full rounded-full ${TYPE_TONE[type]} transition-[width] duration-700`} style={{ width: `${(count / maximum) * 100}%` }} />
              </span>
              <span className="w-5 text-end font-mono tabular-nums text-foreground" dir="ltr">{count}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
