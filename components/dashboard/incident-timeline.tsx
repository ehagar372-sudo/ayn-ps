'use client'

import { useMemo, useState } from 'react'
import { CalendarClock, Database, FileText, Search } from 'lucide-react'
import { INCIDENT_TYPE_LABEL, LOG_STATUS_LABEL, LOGS, type IncidentType, type LogStatus } from '@/lib/surveillance-data'
import type { DashboardIncident, StoredIncident } from './command-center-types'

const DATE_FORMAT = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Africa/Cairo',
})

type StatusFilter = 'all' | LogStatus

const TYPE_OPTIONS: { value: IncidentType | 'all'; label: string }[] = [
  { value: 'all', label: 'كل الأنواع' },
  { value: 'fight', label: INCIDENT_TYPE_LABEL.fight },
  { value: 'traffic', label: INCIDENT_TYPE_LABEL.traffic },
  { value: 'fall', label: INCIDENT_TYPE_LABEL.fall },
  { value: 'suspicious', label: INCIDENT_TYPE_LABEL.suspicious },
]

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'كل الحالات' },
  { value: 'ongoing', label: LOG_STATUS_LABEL.ongoing },
  { value: 'handled', label: LOG_STATUS_LABEL.handled },
  { value: 'filtered', label: LOG_STATUS_LABEL.filtered },
]

const DEMO_SEVERITY: Record<IncidentType, string> = {
  fight: 'police',
  traffic: 'police',
  fall: 'medical',
  suspicious: 'suspicious',
}

const STATUS_STYLE: Record<LogStatus, string> = {
  ongoing: 'border-medical/40 bg-medical/10 text-medical',
  handled: 'border-resolved/40 bg-resolved/10 text-resolved',
  filtered: 'border-border bg-secondary/60 text-muted-foreground',
}

function demoTimestamp(label: string) {
  const match = label.match(/(\d{1,2}):(\d{2})\s*([مص])/)
  const date = new Date()
  if (match) {
    const rawHour = Number(match[1]) % 12
    const hour = rawHour + (match[3] === 'م' ? 12 : 0)
    date.setHours(hour, Number(match[2]), 0, 0)
  }
  return date.toISOString()
}

function demoIncidents(statuses: Record<string, LogStatus>): DashboardIncident[] {
  return LOGS.map((log) => ({
    id: log.id,
    kind: 'demo',
    source: 'demo',
    type: log.type,
    severity: DEMO_SEVERITY[log.type],
    agency: log.agency,
    title: INCIDENT_TYPE_LABEL[log.type],
    location: log.location,
    status: statuses[log.id] ?? log.status,
    occurredAt: demoTimestamp(log.time),
    timeLabel: log.time,
  }))
}

function fromStored(row: StoredIncident): DashboardIncident {
  return {
    ...row,
    kind: row.source === 'citizen-report' ? 'report' : 'incident',
    source: 'database',
  }
}

const SOURCE_LABEL: Record<DashboardIncident['source'], string> = {
  database: 'محفوظة في قاعدة البيانات',
  demo: 'عينة توضيحية',
}

export function IncidentTimeline({
  storedIncidents,
  demoStatuses,
  dataUnavailable,
  onSelect,
}: {
  storedIncidents: StoredIncident[]
  demoStatuses: Record<string, LogStatus>
  dataUnavailable: boolean
  onSelect: (event: DashboardIncident) => void
}) {
  const [typeFilter, setTypeFilter] = useState<IncidentType | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [sourceFilter, setSourceFilter] = useState<'all' | DashboardIncident['source']>('all')
  const [query, setQuery] = useState('')

  const events = useMemo(() => {
    const all = [...storedIncidents.map(fromStored), ...demoIncidents(demoStatuses)]
    const term = query.trim().toLocaleLowerCase()
    return all
      .filter((event) => typeFilter === 'all' || event.type === typeFilter)
      .filter((event) => statusFilter === 'all' || event.status === statusFilter)
      .filter((event) => sourceFilter === 'all' || event.source === sourceFilter)
      .filter((event) => !term || `${event.id} ${event.title} ${event.location} ${event.agency}`.toLocaleLowerCase().includes(term))
      .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime())
  }, [demoStatuses, query, sourceFilter, statusFilter, storedIncidents, typeFilter])

  return (
    <section id="sec-timeline" aria-labelledby="timeline-title" className="glass flex flex-col gap-4 rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="timeline-title" className="flex items-center gap-2 text-sm font-bold"><CalendarClock className="size-4 text-cyan" aria-hidden />الخط الزمني للأحداث</h2>
          <p className="mt-1 text-xs text-muted-foreground">الأحداث مرتبة زمنيًا، مع تمييز السجلات المحفوظة عن بيانات العرض.</p>
        </div>
        <span className="rounded-full border border-border bg-secondary/50 px-2.5 py-1 text-[10px] text-muted-foreground">{events.length} حدث ضمن النطاق المعروض</span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <label className="relative flex h-10 items-center gap-2 rounded-xl border border-border bg-background/70 px-3 sm:col-span-2 xl:col-span-1">
          <Search className="size-4 text-muted-foreground" aria-hidden />
          <span className="sr-only">بحث في الخط الزمني</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="بحث في الأحداث" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </label>
        <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-background/70 px-3 text-xs text-muted-foreground">
          النوع
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as IncidentType | 'all')} className="min-w-0 flex-1 bg-transparent text-foreground outline-none">
            {TYPE_OPTIONS.map((option) => <option key={option.value} value={option.value} className="bg-card">{option.label}</option>)}
          </select>
        </label>
        <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-background/70 px-3 text-xs text-muted-foreground">
          الحالة
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as StatusFilter)} className="min-w-0 flex-1 bg-transparent text-foreground outline-none">
            {STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value} className="bg-card">{option.label}</option>)}
          </select>
        </label>
        <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-background/70 px-3 text-xs text-muted-foreground">
          المصدر
          <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value as 'all' | DashboardIncident['source'])} className="min-w-0 flex-1 bg-transparent text-foreground outline-none">
            <option value="all" className="bg-card">الكل</option>
            <option value="database" className="bg-card">محفوظة</option>
            <option value="demo" className="bg-card">توضيحية</option>
          </select>
        </label>
      </div>

      {dataUnavailable && (
        <p role="status" className="rounded-xl border border-medical/30 bg-medical/5 px-3 py-2 text-xs text-medical">
          تعذر تحميل بعض السجلات المحفوظة الآن؛ تعرض القائمة البيانات المتاحة فقط.
        </p>
      )}

      <ol className="relative flex max-h-[34rem] flex-col gap-2 overflow-y-auto pe-1">
        {events.map((event) => {
          const typeLabel = INCIDENT_TYPE_LABEL[event.type as IncidentType] ?? event.type
          const status = event.status as LogStatus
          return (
            <li key={`${event.source}-${event.id}`} className="relative">
              <span className="absolute bottom-0 end-[1.05rem] top-10 w-px bg-border" aria-hidden />
              <button type="button" onClick={() => onSelect(event)} className="group flex w-full items-start gap-3 rounded-xl border border-transparent p-3 text-start transition-colors hover:border-cyan/20 hover:bg-secondary/35 focus-visible:border-cyan/40">
                <span className={`relative z-10 mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border ${event.source === 'database' ? 'border-cyan/30 bg-cyan/10 text-cyan' : 'border-suspicious/30 bg-suspicious/10 text-suspicious'}`}>
                  {event.kind === 'report' ? <FileText className="size-4" aria-hidden /> : <span className={`size-2 rounded-full ${event.source === 'database' ? 'bg-cyan' : 'bg-suspicious'}`} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-semibold group-hover:text-cyan">{event.title || typeLabel}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[status] ?? STATUS_STYLE.ongoing}`}>{LOG_STATUS_LABEL[status] ?? status}</span>
                  </span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">{event.location}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                    <span dir="ltr">{event.timeLabel ?? DATE_FORMAT.format(new Date(event.occurredAt))}</span>
                    <span className="inline-flex items-center gap-1"><Database className="size-3" aria-hidden />{SOURCE_LABEL[event.source]}{event.kind === 'report' ? ' · بلاغ مواطن' : ''}</span>
                    <span className="font-mono" dir="ltr">{event.id}</span>
                  </span>
                </span>
              </button>
            </li>
          )
        })}
        {events.length === 0 && (
          <li className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            {dataUnavailable ? 'لا توجد سجلات متاحة للعرض حاليًا.' : 'لا توجد أحداث تطابق الفلاتر المحددة.'}
          </li>
        )}
      </ol>
    </section>
  )
}
