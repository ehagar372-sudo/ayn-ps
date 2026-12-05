'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  Activity,
  Bell,
  CalendarClock,
  BrainCircuit,
  Camera,
  ClipboardList,
  Cpu,
  FileText,
  House,
  LayoutDashboard,
  Lock,
  LogOut,
  Map as MapIcon,
  Megaphone,
  Presentation,
  ScanEye,
  Settings,
  ShieldCheck,
  Siren,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { AinLogo } from '@/components/brand/ain-logo'
import { AnimatedNumber } from '@/components/ui/animated-number'
import type { View } from './header'

type NavItem = {
  key: string
  label: string
  icon: LucideIcon
  /** id of a section inside the dashboard page */
  target?: string
  /** switches the main view instead of scrolling */
  view?: View
  /** real page route: rendered as a link */
  href?: string
  /** only shown to admins */
  adminOnly?: boolean
  /** item has no working feature yet */
  disabled?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard, view: 'dashboard' },
  { key: 'cameras', label: 'الكاميرات', icon: Camera, target: 'sec-cameras' },
  { key: 'map', label: 'الخريطة', icon: MapIcon, target: 'sec-map' },
  { key: 'alerts', label: 'التنبيهات', icon: Bell, target: 'sec-alerts' },
  { key: 'events', label: 'آخر الأحداث', icon: Siren, target: 'sec-events' },
  { key: 'analytics', label: 'التحليلات', icon: Activity, target: 'sec-analytics' },
  { key: 'ai-insights', label: 'الرادار ومخاطر الحوادث', icon: ScanEye, target: 'sec-ai-insights' },
  { key: 'ai-assistant', label: 'مساعد الحوادث', icon: BrainCircuit, target: 'sec-ai-assistant' },
  { key: 'false-alarms', label: 'مراجعة الإنذارات', icon: ShieldCheck, target: 'sec-false-alarms' },
  { key: 'traffic-intelligence', label: 'ذكاء المرور', icon: Activity, target: 'sec-traffic-intelligence' },
  { key: 'logs', label: 'سجل الحوادث', icon: ClipboardList, target: 'sec-logs' },
  { key: 'timeline', label: 'الخط الزمني', icon: CalendarClock, target: 'sec-timeline' },
  { key: 'pitch', label: 'عن المشروع والتقنية', icon: Presentation, view: 'pitch' },
  { key: 'home', label: 'الصفحة الرئيسية', icon: House, href: '/' },
  { key: 'citizen-report', label: 'نموذج بلاغ المواطنين', icon: Megaphone, href: '/report' },
  { key: 'supervisors', label: 'إدارة المشرفين', icon: Users, href: '/supervisor/manage', adminOnly: true },
  { key: 'reports', label: 'التقارير', icon: FileText, href: '/supervisor/reports' },
  { key: 'system', label: 'النظام', icon: Cpu, href: '/supervisor/system', adminOnly: true },
  { key: 'settings', label: 'الإعدادات', icon: Settings, href: '/supervisor/settings' },
]

function OverviewDonut({ percent }: { percent: number }) {
  const r = 38
  const c = 2 * Math.PI * r
  const offset = c - (Math.min(100, Math.max(0, percent)) / 100) * c
  return (
    <div className="relative size-[104px] shrink-0">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <defs>
          <linearGradient id="ain-donut" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: 'var(--cyan)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--violet)' }} />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="8" className="stroke-border" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          stroke="url(#ain-donut)"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold tabular-nums" dir="ltr">
          {percent}%
        </span>
        <span className="text-[9px] leading-tight text-muted-foreground">وضع طبيعي</span>
      </div>
    </div>
  )
}

export function Sidebar({
  view,
  activeKey,
  onViewChange,
  onNavigate,
  onSignOut,
  open,
  onClose,
  cameraTotal,
  cameraNormal,
  activeAlerts,
  resolvedCount,
  isAdmin = false,
  userName,
}: {
  view: View
  activeKey: string
  onViewChange: (v: View) => void
  onNavigate: (sectionId: string) => void
  onSignOut: () => void
  open: boolean
  onClose: () => void
  cameraTotal: number
  cameraNormal: number
  activeAlerts: number
  resolvedCount: number
  isAdmin?: boolean
  userName?: string
}) {
  const panelRef = useRef<HTMLElement>(null)
  const [isMobile, setIsMobile] = useState(false)
  const percent = cameraTotal ? Math.round((cameraNormal / cameraTotal) * 100) : 0

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023px)')
    const update = () => setIsMobile(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!open || !isMobile) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusable = () => panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')
    focusable()?.[0]?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const items = focusable()
      if (!items?.length) return event.preventDefault()
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [isMobile, onClose, open])

  const isActive = (item: NavItem) => {
    if (item.key === 'pitch') return view === 'pitch'
    return view === 'dashboard' && activeKey === item.key
  }

  const handleClick = (item: NavItem) => {
    if (item.disabled) return
    if (item.view === 'pitch') {
      onViewChange('pitch')
    } else if (item.key === 'dashboard') {
      onViewChange('dashboard')
      onNavigate('top')
    } else if (item.target) {
      onNavigate(item.target)
    }
    onClose()
  }

  const rows = [
    { label: 'الكاميرات في العرض', value: cameraTotal, tone: 'text-foreground' },
    { label: 'كاميرات عليها تنبيه', value: cameraTotal - cameraNormal, tone: 'text-police' },
    { label: 'تنبيهات نشطة', value: activeAlerts, tone: 'text-medical' },
    { label: 'تم التعامل (محليًا)', value: resolvedCount, tone: 'text-resolved' },
  ]

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}
      <aside
        id="operations-sidebar"
        ref={panelRef}
        role={isMobile && open ? 'dialog' : undefined}
        aria-modal={isMobile && open ? true : undefined}
        aria-label="القائمة الرئيسية"
        inert={isMobile && !open}
        className={`glass fixed inset-y-3 start-3 z-50 flex w-64 shrink-0 flex-col gap-4 overflow-y-auto rounded-2xl p-3 transition-transform duration-300 lg:sticky lg:bottom-auto lg:start-auto lg:top-3 lg:z-20 lg:h-[calc(100vh-1.5rem)] lg:translate-x-0 ${
          open ? 'translate-x-0' : 'translate-x-[120%]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-1 pt-1">
          <div className="flex items-center gap-2.5">
            <AinLogo className="text-cyan" />
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold">نظام عين</span>
              <span className="text-[10px] text-muted-foreground" dir="ltr">
                AI Surveillance
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary lg:hidden"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <nav aria-label="أقسام لوحة التحكم" className="flex flex-col gap-1">
          {NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin).map((item) => {
            const Icon = item.icon
            const active = isActive(item)
            const className = `flex h-10 items-center gap-3 rounded-xl border px-3 text-sm transition-all duration-300 ${
              active
                ? 'border-blue/40 bg-blue/15 font-semibold text-foreground shadow-[0_0_18px_-6px_var(--blue)]'
                : item.disabled
                  ? 'cursor-not-allowed border-transparent text-muted-foreground/50'
                  : 'border-transparent text-muted-foreground hover:bg-secondary/70 hover:text-foreground'
            }`

            if (item.href) {
              return (
                <Link key={item.key} href={item.href} onClick={onClose} className={className}>
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className="flex-1 truncate text-start">{item.label}</span>
                </Link>
              )
            }

            return (
              <button
                key={item.key}
                type="button"
                disabled={item.disabled}
                aria-disabled={item.disabled}
                aria-current={active ? 'page' : undefined}
                title={item.disabled ? 'غير متاح حاليًا' : item.label}
                onClick={() => handleClick(item)}
                className={className}
              >
                <Icon className={`size-4 shrink-0 ${active ? 'text-cyan' : ''}`} aria-hidden />
                <span className="flex-1 truncate text-start">{item.label}</span>
                {item.disabled && (
                  <span className="flex items-center gap-1 text-[10px]">
                    <Lock className="size-3" aria-hidden />
                    غير متاح حاليًا
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <section
          aria-label="ملخص العرض"
          className="mt-auto flex flex-col gap-3 rounded-xl border border-border bg-secondary/40 p-3"
        >
          <span className="text-xs font-semibold">ملخص العرض الحالي</span>
          <div className="flex items-center gap-3">
            <OverviewDonut percent={percent} />
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              نسبة الكاميرات التي لا تحمل تنبيهًا نشطًا من الكاميرات المعروضة.
            </p>
          </div>
          <ul className="flex flex-col gap-1.5">
            {rows.map((row) => (
              <li key={row.label} className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">{row.label}</span>
                <AnimatedNumber value={row.value} className={`font-semibold tabular-nums ${row.tone}`} />
              </li>
            ))}
          </ul>
        </section>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-cyan/30 bg-cyan/10 text-sm font-bold text-cyan">
            {(userName?.trim()?.[0] ?? 'م').toUpperCase()}
          </span>
          <div className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="truncate text-xs font-semibold">{userName?.trim() || 'مشرف غرفة العمليات'}</span>
            <span className="truncate text-[10px] text-muted-foreground">{isAdmin ? 'مدير النظام' : 'مشرف'}</span>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="تسجيل الخروج"
            title="تسجيل الخروج"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-police/15 hover:text-police"
          >
            <LogOut className="size-4" aria-hidden />
          </button>
        </div>
      </aside>
    </>
  )
}
