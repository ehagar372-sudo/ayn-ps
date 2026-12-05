'use client'

import { useMemo, useState } from 'react'
import { Activity, CalendarDays, CheckCircle2, Clock3, Database, ShieldOff } from 'lucide-react'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { INCIDENT_TYPE_LABEL, LOG_STATUS_LABEL, LOGS, type IncidentType } from '@/lib/surveillance-data'
import type { StoredIncident } from './command-center-types'

type Source = 'database' | 'demo'
type AnalyticsRecord = {
  id: string
  type: string
  status: string
  day: string
  hour: number
}

const TYPE_COLOR: Record<IncidentType, string> = {
  fight: 'bg-police',
  traffic: 'bg-blue',
  fall: 'bg-medical',
  suspicious: 'bg-suspicious',
}

const DATE_PARTS = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Cairo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const DAY_LABEL = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  weekday: 'short',
  timeZone: 'Africa/Cairo',
})

const HOUR_FORMAT = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Africa/Cairo',
})

function dateKey(date: Date) {
  const parts = DATE_PARTS.formatToParts(date)
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}`
}

function addDays(key: string, days: number) {
  const date = new Date(`${key}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function dayDifference(start: string, end: string) {
  return Math.round((new Date(`${end}T00:00:00Z`).getTime() - new Date(`${start}T00:00:00Z`).getTime()) / 86_400_000)
}

function demoHour(time: string) {
  const match = time.match(/(\d{1,2}):(\d{2})\s*([مص])/)
  if (!match) return 0
  return (Number(match[1]) % 12) + (match[3] === 'م' ? 12 : 0)
}

function recordHour(timestamp: string) {
  const hour = Number(HOUR_FORMAT.formatToParts(new Date(timestamp)).find((part) => part.type === 'hour')?.value ?? 0)
  return Math.min(23, hour)
}

function Metric({ label, value, tone, icon: Icon }: { label: string; value: number; tone: string; icon: typeof Activity }) {
  return (
    <div className="animate-card-enter flex items-start justify-between gap-2 rounded-xl border border-border bg-secondary/40 p-3">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-[11px] text-muted-foreground">{label}</span>
        <AnimatedNumber value={value} className={`text-2xl font-bold tabular-nums ${tone}`} />
      </div>
      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
    </div>
  )
}

export function AnalyticsPanel({
  storedIncidents,
  dataUnavailable,
}: {
  storedIncidents: StoredIncident[]
  dataUnavailable: boolean
}) {
  const [source, setSource] = useState<Source>('database')
  const [typeFilter, setTypeFilter] = useState<IncidentType | 'all'>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const today = dateKey(new Date())

  const dataset = useMemo<AnalyticsRecord[]>(() => {
    if (source === 'database') {
      return storedIncidents.map((row) => ({
        id: row.id,
        type: row.type,
        status: row.status,
        day: dateKey(new Date(row.occurredAt)),
        hour: recordHour(row.occurredAt),
      }))
    }
    return LOGS.map((row) => ({
      id: row.id,
      type: row.type,
      status: row.status,
      day: today,
      hour: demoHour(row.time),
    }))
  }, [source, storedIncidents, today])

  const filtered = useMemo(() => dataset.filter((row) => {
    if (typeFilter !== 'all' && row.type !== typeFilter) return false
    if (dateFrom && row.day < dateFrom) return false
    if (dateTo && row.day > dateTo) return false
    return true
  }), [dataset, dateFrom, dateTo, typeFilter])

  const totals = {
    total: filtered.length,
    ongoing: filtered.filter((row) => row.status === 'ongoing').length,
    handled: filtered.filter((row) => row.status === 'handled').length,
    filtered: filtered.filter((row) => row.status === 'filtered').length,
  }

  const byType = (Object.keys(INCIDENT_TYPE_LABEL) as IncidentType[]).map((type) => ({
    type,
    count: filtered.filter((row) => row.type === type).length,
  }))
  const maxType = Math.max(1, ...byType.map((item) => item.count))
  const byHour = Array.from({ length: 24 }, (_, hour) => filtered.filter((row) => row.hour === hour).length)
  const maxHour = Math.max(1, ...byHour)
  const dayEnd = dateTo || today
  const rangeStart = dateFrom || addDays(dayEnd, -6)
  const sevenDayStart = addDays(dayEnd, -6)
  const chartStart = rangeStart > dayEnd ? dayEnd : rangeStart > sevenDayStart ? rangeStart : sevenDayStart
  const dayCount = Math.min(7, Math.max(1, dayDifference(chartStart, dayEnd) + 1))
  const days = Array.from({ length: dayCount }, (_, index) => addDays(chartStart, index))
  const dailyCounts = days.map((day) => filtered.filter((row) => row.day === day).length)
  const maxDaily = Math.max(1, ...dailyCounts)
  const invalidRange = Boolean(dateFrom && dateTo && dateFrom > dateTo)

  return (
    <section id="sec-analytics" aria-labelledby="analytics-title" className="glass scroll-mt-24 rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="analytics-title" className="text-sm font-bold">التحليلات التفاعلية</h2>
          <p className="mt-1 text-xs text-muted-foreground">تتغير المؤشرات والرسوم حسب مصدر البيانات والفلاتر المحددة.</p>
        </div>
        <div className="flex rounded-xl border border-border bg-secondary/50 p-1" role="group" aria-label="مصدر التحليلات">
          <button type="button" aria-pressed={source === 'database'} onClick={() => setSource('database')} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${source === 'database' ? 'bg-cyan/15 text-cyan' : 'text-muted-foreground hover:text-foreground'}`}>
            <span className="inline-flex items-center gap-1.5"><Database className="size-3.5" aria-hidden />السجلات المحفوظة</span>
          </button>
          <button type="button" aria-pressed={source === 'demo'} onClick={() => setSource('demo')} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${source === 'demo' ? 'bg-cyan/15 text-cyan' : 'text-muted-foreground hover:text-foreground'}`}>
            بيانات العرض
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-background/70 px-3 text-xs text-muted-foreground">
          النوع
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as IncidentType | 'all')} className="min-w-0 flex-1 bg-transparent text-foreground outline-none">
            <option value="all" className="bg-card">كل الأنواع</option>
            {(Object.keys(INCIDENT_TYPE_LABEL) as IncidentType[]).map((type) => <option key={type} value={type} className="bg-card">{INCIDENT_TYPE_LABEL[type]}</option>)}
          </select>
        </label>
        <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-background/70 px-3 text-xs text-muted-foreground">
          <CalendarDays className="size-3.5" aria-hidden />من
          <input type="date" aria-label="تاريخ البداية للتحليلات" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className="min-w-0 flex-1 bg-transparent text-foreground outline-none" />
        </label>
        <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-background/70 px-3 text-xs text-muted-foreground">
          <CalendarDays className="size-3.5" aria-hidden />إلى
          <input type="date" aria-label="تاريخ النهاية للتحليلات" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className="min-w-0 flex-1 bg-transparent text-foreground outline-none" />
        </label>
      </div>

      {invalidRange && <p role="alert" className="mt-3 text-xs font-medium text-medical">تاريخ البداية يجب أن يسبق تاريخ النهاية.</p>}
      {dataUnavailable && source === 'database' && <p role="status" className="mt-3 text-xs text-medical">تعذر تحميل بعض سجلات قاعدة البيانات؛ يمكنك اختيار بيانات العرض التوضيحية.</p>}
      <p className="mt-2 text-[10px] text-muted-foreground">
        {source === 'database' ? `مصدر فعلي: آخر ${storedIncidents.length} سجلًا محمّلًا من قاعدة البيانات.` : 'بيانات تجريبية ثابتة؛ نطاق التاريخ يطابق تاريخ العرض فقط.'}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Metric label="إجمالي الأحداث" value={totals.total} tone="text-foreground" icon={Activity} />
        <Metric label="قيد المتابعة" value={totals.ongoing} tone="text-medical" icon={Clock3} />
        <Metric label="تم التعامل" value={totals.handled} tone="text-resolved" icon={CheckCircle2} />
        <Metric label={source === 'demo' ? 'مستبعدة في المثال' : 'مستبعدة'} value={totals.filtered} tone="text-cyan" icon={ShieldOff} />
      </dl>

      <div className="mt-4 grid gap-3 xl:grid-cols-2">
        <div className="rounded-xl border border-border bg-secondary/30 p-3">
          <div className="mb-3 flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold">كثافة الأحداث حسب الساعة</span>
            <span className="text-[10px] text-muted-foreground">{source === 'demo' ? 'مثال' : 'سجلات محفوظة'}</span>
          </div>
          {filtered.length ? (
            <div className="flex h-24 items-end gap-1" role="img" aria-label="مخطط تفاعلي للأحداث حسب ساعة اليوم">
              {byHour.map((count, hour) => (
                <div key={hour} className={`animate-chart-bar min-w-0 flex-1 rounded-t-sm transition-[height,background-color] duration-500 ${count === maxHour && count > 0 ? 'bg-cyan' : 'bg-blue/35'}`} style={{ height: `${count ? Math.max(7, (count / maxHour) * 100) : 2}%` }} title={`${hour}:00 · ${count}`} />
              ))}
            </div>
          ) : <p className="py-8 text-center text-xs text-muted-foreground">لا توجد أحداث ضمن الفلاتر الحالية.</p>}
          <div className="mt-1 flex justify-between font-mono text-[9px] text-muted-foreground" dir="ltr"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>
        </div>

        <div className="rounded-xl border border-border bg-secondary/30 p-3">
          <div className="mb-3 flex items-center justify-between gap-2 text-xs"><span className="font-semibold">التوزيع حسب النوع</span><span className="text-[10px] text-muted-foreground">يتبع الفلاتر</span></div>
          <ul className="flex flex-col gap-3">
            {byType.map(({ type, count }, index) => (
              <li key={type} style={{ animationDelay: `${index * 35}ms` }} className="animate-card-enter flex items-center gap-2 text-xs">
                <span className="w-28 shrink-0 truncate text-muted-foreground">{INCIDENT_TYPE_LABEL[type]}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-background"><span className={`animate-chart-bar block h-full rounded-full ${TYPE_COLOR[type]} transition-[width] duration-500`} style={{ width: `${(count / maxType) * 100}%` }} /></span>
                <span className="w-6 text-end font-mono tabular-nums text-foreground" dir="ltr">{count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-secondary/30 p-3 xl:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold">اتجاه الأحداث اليومي</span>
            <span className="text-[10px] text-muted-foreground">آخر {days.length} أيام ضمن النطاق المحدد</span>
          </div>
          {invalidRange ? <p className="py-6 text-center text-xs text-muted-foreground">صحح نطاق التاريخ لعرض الاتجاه.</p> : (
            <div className="grid grid-cols-7 gap-2" role="img" aria-label="عدد الأحداث المسجلة لكل يوم ضمن النطاق المختار">
              {days.map((day, index) => (
                <div key={day} className="flex min-w-0 flex-col items-center gap-1.5">
                  <span className="font-mono text-[9px] tabular-nums text-muted-foreground" dir="ltr">{dailyCounts[index]}</span>
                  <div className="flex h-16 w-full items-end justify-center rounded-t-sm bg-background/60">
                    <span className="animate-chart-bar block w-2/3 rounded-t-sm bg-cyan" style={{ height: `${dailyCounts[index] ? Math.max(7, dailyCounts[index] / maxDaily * 100) : 2}%` }} />
                  </div>
                  <span className="w-full truncate text-center text-[9px] text-muted-foreground" dir="ltr">{DAY_LABEL.format(new Date(`${day}T12:00:00Z`))}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {source === 'demo' && <p className="mt-2 text-[10px] leading-5 text-muted-foreground">الرسوم التوضيحية مشتقة من LOGS الحالية، وليست من نموذج AI أو قياس حركة مرور حقيقي.</p>}
    </section>
  )
}
