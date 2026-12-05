'use client'

import { useState } from 'react'
import { CalendarClock, Camera, Check, CircleAlert, Database, MapPin, X } from 'lucide-react'
import { INCIDENT_TYPE_LABEL, LOG_STATUS_LABEL, type IncidentType, type LogStatus } from '@/lib/surveillance-data'
import type { DashboardCamera, DashboardIncident, DashboardSelection, IncidentStatus } from './command-center-types'

const SEVERITY_LABEL: Record<string, string> = {
  police: 'مرتفع',
  medical: 'متوسط',
  suspicious: 'منخفض',
  resolved: 'منخفض',
}

const STATUS_STYLE: Record<LogStatus, string> = {
  ongoing: 'border-medical/40 bg-medical/10 text-medical',
  handled: 'border-resolved/40 bg-resolved/10 text-resolved',
  filtered: 'border-border bg-secondary/60 text-muted-foreground',
}

const DATE_FORMAT = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Africa/Cairo',
})

export function IncidentDetailsDrawer({
  selection,
  onClose,
  onStatusChange,
}: {
  selection: DashboardSelection | null
  onClose: () => void
  onStatusChange: (selection: Extract<DashboardSelection, { entity: 'incident' }>, status: IncidentStatus) => Promise<void>
}) {
  if (!selection) return null

  return selection.entity === 'camera' ? (
    <CameraDetails camera={selection.value} onClose={onClose} />
  ) : (
    <IncidentDetails incident={selection.value} onClose={onClose} onStatusChange={onStatusChange} />
  )
}

function DrawerFrame({ title, subtitle, onClose, children }: { title: string; subtitle: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-background/75 p-0 backdrop-blur-md sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="incident-detail-title"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose()
          if (event.key === 'Tab') {
            const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not([disabled])'))
            if (!items.length) return
            const first = items[0]
            const last = items[items.length - 1]
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
          }
        }}
        className="glass flex max-h-[90dvh] w-full flex-col overflow-y-auto rounded-t-3xl p-5 shadow-2xl sm:max-w-xl sm:rounded-3xl sm:p-6"
      >
        <header className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-cyan">{subtitle}</p>
            <h2 id="incident-detail-title" className="mt-1 text-lg font-bold text-balance">{title}</h2>
          </div>
          <button autoFocus type="button" onClick={onClose} aria-label="إغلاق التفاصيل" className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"><X className="size-4" aria-hidden /></button>
        </header>
        {children}
      </section>
    </div>
  )
}

function CameraDetails({ camera, onClose }: { camera: DashboardCamera; onClose: () => void }) {
  return (
    <DrawerFrame title={`كاميرا ${camera.number} — ${camera.location}`} subtitle={camera.source === 'demo' ? 'كاميرا نموذجية' : 'قاعدة بيانات الكاميرات'} onClose={onClose}>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <Detail label="المعرف" value={camera.id} icon={<Camera className="size-4" aria-hidden />} />
        <Detail label="الموقع" value={camera.location} icon={<MapPin className="size-4" aria-hidden />} />
        <Detail label="الحالة" value={camera.status === 'alert' ? 'عليها تنبيه نموذجي' : 'صورة ثابتة / غير متصلة'} icon={<Camera className="size-4" aria-hidden />} />
        <Detail label="مستوى العرض" value={SEVERITY_LABEL[camera.severity] ?? camera.severity} icon={<CircleAlert className="size-4" aria-hidden />} />
      </dl>
      <p className="mt-4 rounded-xl border border-suspicious/30 bg-suspicious/5 p-3 text-xs leading-6 text-muted-foreground">
        لا يوجد بث مباشر متصل لهذه الكاميرا في الواجهة الحالية. المعلومات هنا للبحث والتنقل فقط.
      </p>
    </DrawerFrame>
  )
}

function IncidentDetails({ incident, onClose, onStatusChange }: {
  incident: DashboardIncident
  onClose: () => void
  onStatusChange: (selection: Extract<DashboardSelection, { entity: 'incident' }>, status: IncidentStatus) => Promise<void>
}) {
  const [pendingStatus, setPendingStatus] = useState<IncidentStatus | null>(null)
  const [error, setError] = useState('')
  const isDemo = incident.source === 'demo'
  const sourceLabel = isDemo ? 'حدث توضيحي' : incident.kind === 'report' ? 'بلاغ مواطن محفوظ' : 'سجل حادثة محفوظ'

  async function updateStatus(status: IncidentStatus) {
    if (pendingStatus) return
    setPendingStatus(status)
    setError('')
    try {
      await onStatusChange({ entity: 'incident', value: incident }, status)
    } catch {
      setError(isDemo ? 'تعذر تحديث حالة عينة العرض.' : 'تعذر تحديث الحالة عبر واجهة النظام.')
    } finally {
      setPendingStatus(null)
    }
  }

  const status = incident.status as LogStatus

  return (
    <DrawerFrame title={incident.title} subtitle={sourceLabel} onClose={onClose}>
      <p className="mt-2 font-mono text-xs text-muted-foreground" dir="ltr">{incident.id}</p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <Detail label="النوع" value={INCIDENT_TYPE_LABEL[incident.type as IncidentType] ?? incident.type} icon={<CircleAlert className="size-4" aria-hidden />} />
        <Detail label="الموقع" value={incident.location} icon={<MapPin className="size-4" aria-hidden />} />
        <Detail label="وقت الحادثة" value={incident.timeLabel ?? DATE_FORMAT.format(new Date(incident.occurredAt))} icon={<CalendarClock className="size-4" aria-hidden />} />
        <Detail label="الخطورة" value={SEVERITY_LABEL[incident.severity] ?? incident.severity} icon={<CircleAlert className="size-4" aria-hidden />} />
        {incident.agency && <Detail label="الجهة" value={incident.agency} icon={<Database className="size-4" aria-hidden />} />}
        <div className="flex flex-col gap-1 rounded-xl border border-border bg-secondary/35 p-3">
          <dt className="text-[11px] text-muted-foreground">الحالة</dt>
          <dd><span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[status] ?? STATUS_STYLE.ongoing}`}>{LOG_STATUS_LABEL[status] ?? status}</span></dd>
        </div>
        {typeof incident.confidence === 'number' && <Detail label="الثقة المسجلة" value={`${incident.confidence}%`} icon={<Check className="size-4" aria-hidden />} />}
      </dl>

      <div className={`mt-4 flex flex-col gap-3 rounded-xl border p-3 ${isDemo ? 'border-suspicious/30 bg-suspicious/5' : 'border-border bg-secondary/25'}`}>
        <p className="text-xs leading-6 text-muted-foreground">
          {isDemo ? 'تغيير الحالة محلي لهذه الجلسة فقط، ولا يُحفظ أو يُرسل.' : 'تحديث الحالة يستخدم واجهة incidents الحالية، المحمية بجلسة مشرف أو مدير نشط.'}
        </p>
        <StatusActions status={status} pending={pendingStatus !== null} onSelect={updateStatus} />
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-police">{error}</p>}
    </DrawerFrame>
  )
}

function Detail({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-secondary/35 p-3">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="flex min-w-0 items-center gap-2 text-sm font-medium text-foreground">
        <span className="shrink-0 text-cyan">{icon}</span>
        <span className="min-w-0 break-words">{value}</span>
      </dd>
    </div>
  )
}

function StatusActions({ status, pending, onSelect }: { status: string; pending: boolean; onSelect: (status: IncidentStatus) => void }) {
  const actions: { value: IncidentStatus; label: string }[] = [
    { value: 'ongoing', label: 'قيد المتابعة' },
    { value: 'handled', label: 'تم التعامل' },
    { value: 'filtered', label: 'مستبعد' },
  ]
  return (
    <div className="flex flex-wrap gap-2">
      {actions.filter((action) => action.value !== status).map((action) => (
        <button key={action.value} type="button" disabled={pending} onClick={() => onSelect(action.value)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background/70 px-3 text-xs font-semibold text-muted-foreground transition-colors hover:border-cyan/40 hover:text-cyan disabled:cursor-wait disabled:opacity-50">
          {pending ? 'جارٍ التحديث...' : action.label}
        </button>
      ))}
    </div>
  )
}
