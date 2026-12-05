'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Camera, FileText, Search, Siren, X } from 'lucide-react'
import { CAMERAS, INCIDENT_TYPE_LABEL, LOGS, type Camera as DemoCamera, type IncidentType } from '@/lib/surveillance-data'
import type { DashboardCamera, DashboardIncident, DashboardSelection, StoredCamera, StoredIncident } from './command-center-types'

const DEMO_SEVERITY: Record<IncidentType, string> = {
  fight: 'police',
  traffic: 'police',
  fall: 'medical',
  suspicious: 'suspicious',
}

function timeToIso(label: string) {
  const match = label.match(/(\d{1,2}):(\d{2})\s*([مص])/)
  const date = new Date()
  if (match) date.setHours((Number(match[1]) % 12) + (match[3] === 'م' ? 12 : 0), Number(match[2]), 0, 0)
  return date.toISOString()
}

function cameraFromDatabase(camera: StoredCamera): DashboardCamera {
  return { ...camera, source: 'database' }
}

function cameraFromDemo(camera: DemoCamera): DashboardCamera {
  return { id: camera.id, number: camera.number, location: camera.location, status: camera.status, severity: camera.severity, source: 'demo' }
}

function incidentFromDatabase(incident: StoredIncident): DashboardIncident {
  return {
    ...incident,
    kind: incident.source === 'citizen-report' ? 'report' : 'incident',
    source: 'database',
  }
}

function incidentsFromDemo(): DashboardIncident[] {
  return LOGS.map((log) => ({
    id: log.id,
    kind: 'demo',
    source: 'demo',
    type: log.type,
    severity: DEMO_SEVERITY[log.type],
    agency: log.agency,
    title: INCIDENT_TYPE_LABEL[log.type],
    location: log.location,
    status: log.status,
    occurredAt: timeToIso(log.time),
    timeLabel: log.time,
  }))
}

type SearchResult = {
  key: string
  title: string
  description: string
  label: string
  source: string
  selection: DashboardSelection
}

export function GlobalSearch({
  open,
  onClose,
  storedIncidents,
  storedCameras,
  dataUnavailable,
  onSelect,
}: {
  open: boolean
  onClose: () => void
  storedIncidents: StoredIncident[]
  storedCameras: StoredCamera[]
  dataUnavailable: boolean
  onSelect: (selection: DashboardSelection) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveIndex(0)
    inputRef.current?.focus()
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose, open])

  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    if (!term) return []

    const databaseCameras = storedCameras.map(cameraFromDatabase)
    const knownCameraIds = new Set(databaseCameras.map((camera) => camera.id))
    const demoCameras = CAMERAS.filter((camera) => !knownCameraIds.has(camera.id)).map(cameraFromDemo)
    const cameras: DashboardCamera[] = [...databaseCameras, ...demoCameras]
    const incidents = [...storedIncidents.map(incidentFromDatabase), ...incidentsFromDemo()]
    const cameraResults: SearchResult[] = cameras
      .filter((camera) => `${camera.id} ${camera.number} ${camera.location}`.toLocaleLowerCase().includes(term))
      .map((camera) => ({
        key: `camera-${camera.source}-${camera.id}`,
        title: `كاميرا ${camera.number} — ${camera.location}`,
        description: camera.status === 'alert' ? 'تنبيه في بيانات العرض' : 'بيانات كاميرا متاحة',
        label: 'كاميرا',
        source: camera.source === 'database' ? 'قاعدة البيانات' : 'عينة توضيحية',
        selection: { entity: 'camera', value: camera } as DashboardSelection,
      }))
    const incidentResults: SearchResult[] = incidents
      .filter((incident) => incident.kind !== 'report')
      .filter((incident) => `${incident.id} ${incident.title} ${incident.location} ${incident.type}`.toLocaleLowerCase().includes(term))
      .map((incident) => ({
        key: `incident-${incident.source}-${incident.id}`,
        title: incident.title,
        description: `${incident.location} · ${incident.id}`,
        label: incident.kind === 'report' ? 'بلاغ مواطن' : 'حادثة',
        source: incident.source === 'database' ? 'قاعدة البيانات' : 'عينة توضيحية',
        selection: { entity: 'incident', value: incident } as DashboardSelection,
      }))
    const reportResults = incidents
      .filter((incident) => incident.kind === 'report')
      .filter((incident) => `${incident.id} ${incident.title} ${incident.location}`.toLocaleLowerCase().includes(term))
      .map((incident) => ({
        key: `report-${incident.id}`,
        title: incident.title,
        description: `${incident.location} · ${incident.id}`,
        label: 'تقرير مواطن',
        source: 'محفوظ فعليًا',
        selection: { entity: 'incident', value: incident } as DashboardSelection,
      }))

    return [...cameraResults, ...reportResults, ...incidentResults].slice(0, 18)
  }, [query, storedCameras, storedIncidents])

  if (!open) return null

  const choose = (result: SearchResult) => {
    onSelect(result.selection)
    onClose()
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % results.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => (index - 1 + results.length) % results.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      choose(results[activeIndex])
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-background/75 p-3 pt-[10vh] backdrop-blur-md" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="global-search-title"
        onKeyDown={(event) => {
          if (event.key !== 'Tab') return
          const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('input, button:not([disabled])'))
          if (!items.length) return
          const first = items[0]
          const last = items[items.length - 1]
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
        }}
        className="glass flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="size-5 shrink-0 text-cyan" aria-hidden />
          <h2 id="global-search-title" className="sr-only">البحث الشامل</h2>
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="global-search-results"
            aria-activedescendant={results[activeIndex] ? `search-result-${activeIndex}` : undefined}
            aria-autocomplete="list"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setActiveIndex(0) }}
            onKeyDown={handleKeyDown}
            placeholder="ابحث في الكاميرات والحوادث والبلاغات..."
            className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
          <button type="button" onClick={onClose} aria-label="إغلاق البحث" className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"><X className="size-4" aria-hidden /></button>
        </div>

        <div className="overflow-y-auto p-2">
          {!query.trim() ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">اكتب رقم كاميرا أو رقم حادثة أو موقعًا للبحث.</p>
          ) : results.length ? (
            <ul id="global-search-results" role="listbox" aria-label="نتائج البحث" className="flex flex-col gap-1">
              {results.map((result, index) => {
                const Icon = result.label === 'كاميرا' ? Camera : result.label.includes('تقرير') ? FileText : Siren
                return (
                  <li key={result.key}>
                    <button id={`search-result-${index}`} type="button" role="option" aria-selected={index === activeIndex} onMouseEnter={() => setActiveIndex(index)} onClick={() => choose(result)} className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-start transition-colors ${index === activeIndex ? 'bg-cyan/10 text-foreground' : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground'}`}>
                      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background/70 text-cyan"><Icon className="size-4" aria-hidden /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{result.title}</span>
                        <span className="mt-1 block truncate text-xs text-muted-foreground">{result.description}</span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1 text-[10px] text-muted-foreground"><span>{result.label}</span><span>{result.source}</span></span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
              <Search className="size-6 text-muted-foreground" aria-hidden />
              <p className="text-sm font-semibold">لا توجد نتائج مطابقة</p>
              <p className="text-xs text-muted-foreground">جرّب رقمًا أو موقعًا مختلفًا.</p>
            </div>
          )}
          {dataUnavailable && <p role="status" className="border-t border-border px-3 py-2 text-[11px] text-medical">تعذر تحميل بعض سجلات قاعدة البيانات؛ تشمل النتائج المتاحة بيانات العرض فقط.</p>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2 text-[10px] text-muted-foreground"><span>↑ ↓ للتنقل · Enter لفتح النتيجة</span><span>آخر {storedIncidents.length} سجل محفوظ · حتى 18 نتيجة</span></div>
      </section>
    </div>
  )
}
