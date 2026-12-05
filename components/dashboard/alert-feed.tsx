'use client'

import { useState } from 'react'
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  MapPin,
  Navigation,
  Radio,
  Send,
  Siren,
  XCircle,
} from 'lucide-react'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { SEVERITY_CLASS, type Alert } from '@/lib/surveillance-data'

const ACTION_STYLE = {
  confirm: 'bg-cyan text-primary-foreground hover:shadow-[0_0_18px_-2px_var(--cyan)]',
  dismiss:
    'border border-border bg-secondary/60 text-muted-foreground hover:text-foreground hover:border-foreground/30',
  stream: 'border border-cyan/40 bg-cyan/10 text-cyan hover:bg-cyan/20',
}

const ACTION_ICON = { confirm: Send, dismiss: XCircle, stream: Radio }

const SEVERITY_BADGE: Record<Alert['severity'], string> = {
  police: 'حرج',
  medical: 'متوسط',
  suspicious: 'منخفض',
  resolved: 'منخفض',
}

type AlertStatus = 'ongoing' | 'handled' | 'filtered'
const STATUS_LABEL: Record<AlertStatus, string> = {
  ongoing: 'قيد المتابعة',
  handled: 'تم التعامل (تجريبي)',
  filtered: 'مستبعد (تجريبي)',
}

const SEVERITY_ORDER: Alert['severity'][] = ['police', 'medical', 'suspicious', 'resolved']
const SEVERITY_GROUP: Record<Alert['severity'], string> = {
  police: 'عاجل',
  medical: 'طبي',
  suspicious: 'للمراجعة',
  resolved: 'مكتمل',
}

function timeOfDay(value: string) {
  const match = value.match(/(\d{1,2}):(\d{2})\s*([مص])/)
  if (!match) return 0
  const hour = (Number(match[1]) % 12) + (match[3] === 'م' ? 12 : 0)
  return hour * 60 + Number(match[2])
}

function AlertCard({
  alert,
  status,
  animationIndex,
  isRead,
  onAction,
  onViewDetail,
  onMarkRead,
}: {
  alert: Alert
  status: AlertStatus
  animationIndex: number
  isRead: boolean
  onAction: (id: string, kind: 'confirm' | 'dismiss' | 'stream') => void
  onViewDetail: (alert: Alert) => void
  onMarkRead: (id: string) => void
}) {
  const sev = SEVERITY_CLASS[alert.severity]
  const Icon = alert.severity === 'police' ? Siren : AlertTriangle
  return (
    <li
      style={{ animationDelay: `${animationIndex * 45}ms` }}
      className={`relative flex flex-col gap-3 overflow-hidden rounded-xl border border-border bg-secondary/30 p-3 transition-colors animate-slide-in-feed hover:border-cyan/30 ${!isRead ? 'ring-1 ring-cyan/20' : ''} ${
        alert.severity === 'police'
          ? 'border-s-4 border-s-police'
          : alert.severity === 'medical'
            ? 'border-s-4 border-s-medical'
            : 'border-s-4 border-s-suspicious'
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl border ${sev.bg} ${sev.border} ${sev.text}`}
        >
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-start gap-2">
              {!isRead && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-cyan animate-pulse-dot" aria-label="غير مقروء" />}
              <button type="button" onClick={() => { onMarkRead(alert.id); onViewDetail(alert) }} className="text-start text-sm font-bold leading-snug text-pretty hover:text-cyan focus-visible:rounded-sm">
                {alert.title}
              </button>
            </div>
            <span
              className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold ${sev.bg} ${sev.border} ${sev.text}`}
            >
              {SEVERITY_BADGE[alert.severity]}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="size-3" aria-hidden />
              {alert.camera} - {alert.location}
            </span>
            <span className="tabular-nums">{alert.time}</span>
            <span className="font-mono" dir="ltr">
              {alert.id}
            </span>
            <span className={`rounded-full border px-2 py-0.5 font-semibold ${status === 'ongoing' ? 'border-medical/40 bg-medical/10 text-medical' : status === 'handled' ? 'border-resolved/40 bg-resolved/10 text-resolved' : 'border-border bg-secondary text-muted-foreground'}`}>
              {STATUS_LABEL[status]}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
          <div
            className={`h-full rounded-full ${
              alert.severity === 'medical'
                ? 'bg-medical'
                : alert.severity === 'suspicious'
                  ? 'bg-suspicious'
                  : 'bg-police'
            }`}
            style={{ width: `${alert.confidence}%` }}
          />
        </div>
        <span className={`text-[11px] font-bold tabular-nums ${sev.text}`}>نسبة التأكد: {alert.confidence}%</span>
      </div>

      <div
        className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${sev.bg} ${sev.border} ${sev.text}`}
      >
        <BellRing className="size-3.5 shrink-0" aria-hidden />
        <span className="text-pretty">{alert.agencyLabel}</span>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
        <Navigation className="size-3 shrink-0 text-cyan" aria-hidden />
        <span className="font-semibold text-foreground">{alert.gps.district}</span>
        <span className="font-mono tabular-nums" dir="ltr">
          {alert.gps.lat} · {alert.gps.lng}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {alert.actions.map((a) => {
          const ActionIcon = ACTION_ICON[a.kind]
          return (
            <button
              key={a.label}
              type="button"
              disabled={status !== 'ongoing' && a.kind !== 'stream'}
              onClick={() => onAction(alert.id, a.kind)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-45 ${ACTION_STYLE[a.kind]}`}
            >
              <ActionIcon className="size-3.5" aria-hidden />
              {a.kind === 'stream' ? 'عرض موقع الكاميرا' : a.kind === 'confirm' ? 'تأكيد تجريبي' : 'استبعاد تجريبي'}
            </button>
          )
        })}
      </div>
    </li>
  )
}

export function AlertFeed({
  alerts,
  statuses,
  resolvedCount,
  onAction,
  onViewDetail,
}: {
  alerts: Alert[]
  statuses: Record<string, AlertStatus>
  resolvedCount: number
  onAction: (id: string, kind: 'confirm' | 'dismiss' | 'stream') => void
  onViewDetail: (alert: Alert) => void
}) {
  const [readIds, setReadIds] = useState<string[]>([])
  const unreadCount = alerts.filter((alert) => !readIds.includes(alert.id)).length
  const orderedAlerts = [...alerts].sort((a, b) => {
    const severityDifference = SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity)
    return severityDifference || timeOfDay(b.time) - timeOfDay(a.time)
  })
  const groups = SEVERITY_ORDER
    .map((severity) => ({ severity, alerts: orderedAlerts.filter((alert) => alert.severity === severity) }))
    .filter((group) => group.alerts.length > 0)
  const markRead = (id: string) => setReadIds((current) => current.includes(id) ? current : [...current, id])

  return (
    <aside
      id="sec-alerts"
      aria-labelledby="alerts-title"
      className="glass flex min-h-0 scroll-mt-24 flex-col rounded-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
        <h2 id="alerts-title" className="flex items-center gap-2 text-sm font-bold">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full rounded-full bg-police text-police animate-pulse-dot" />
          </span>
          مركز الإشعارات
          <span className="text-xs font-normal text-muted-foreground" dir="ltr">(Notifications)</span>
        </h2>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-cyan/30 bg-cyan/10 px-2.5 py-1 text-[10px] font-semibold text-cyan" aria-label={`${unreadCount} غير مقروء`}>
            غير مقروء <AnimatedNumber value={unreadCount} />
          </span>
          <button type="button" disabled={unreadCount === 0} onClick={() => setReadIds(alerts.map((alert) => alert.id))} className="rounded-lg px-2 py-1.5 text-[10px] font-semibold text-muted-foreground transition-colors hover:text-cyan disabled:cursor-not-allowed disabled:opacity-40">
            تعليم الكل كمقروء
          </button>
          <span className="flex size-7 items-center justify-center rounded-full bg-police text-xs font-bold text-destructive-foreground shadow-[0_0_14px_-2px_var(--police)]">
            <AnimatedNumber value={alerts.filter((alert) => (statuses[alert.id] ?? 'ongoing') === 'ongoing').length} />
          </span>
        </div>
      </div>

      <ul className="flex max-h-[34rem] min-h-0 flex-col gap-3 overflow-y-auto p-3">
        {groups.map((group) => (
          <li key={group.severity} className="flex flex-col gap-2">
            <h3 className="flex items-center justify-between px-1 text-[11px] font-semibold text-muted-foreground">
              <span>{SEVERITY_GROUP[group.severity]}</span>
              <span className="font-mono tabular-nums" dir="ltr">{group.alerts.length}</span>
            </h3>
            <ul className="flex flex-col gap-2">
              {group.alerts.map((alert, index) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  status={statuses[alert.id] ?? 'ongoing'}
                  animationIndex={index}
                  isRead={readIds.includes(alert.id)}
                  onMarkRead={markRead}
                  onViewDetail={onViewDetail}
                  onAction={onAction}
                />
              ))}
            </ul>
          </li>
        ))}
        {alerts.length === 0 && (
          <li className="flex flex-col items-center gap-2 py-12 text-center text-sm text-muted-foreground">
            <CheckCircle2 className="size-8 text-resolved" aria-hidden />
            لا توجد إشعارات تطابق المرشحات الحالية
          </li>
        )}
      </ul>

      <div className="flex flex-col gap-1 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>تم تغيير حالة {resolvedCount} تنبيه محليًا خلال هذه الجلسة</span>
        <span>حالات القراءة مؤقتة ولا تُحفظ.</span>
        <span className="flex items-center gap-1.5 text-suspicious">
          <span className="size-1.5 rounded-full bg-suspicious" />
          بيانات وإجراءات تجريبية؛ لا يوجد إرسال فعلي
        </span>
      </div>
    </aside>
  )
}
