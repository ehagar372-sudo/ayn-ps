'use client'

import { Radio } from 'lucide-react'
import { CAMERAS, type Camera } from '@/lib/surveillance-data'

const POSITIONS = [
  { left: '28%', top: '32%' },
  { left: '68%', top: '28%' },
  { left: '61%', top: '68%' },
  { left: '34%', top: '72%' },
]

type RadarCamera = Pick<Camera, 'id' | 'number' | 'location' | 'status'>

export function RadarScan({
  activeAlerts,
  focusedId,
  onFocus,
  cameras = CAMERAS,
  source = 'demo',
}: {
  activeAlerts: number
  focusedId: string | null
  onFocus: (id: string) => void
  cameras?: RadarCamera[]
  source?: 'demo' | 'connected'
}) {
  return (
    <section id="sec-ai-insights" aria-labelledby="radar-title" className="glass flex flex-col gap-4 rounded-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="radar-title" className="text-sm font-bold">رادار غرفة العمليات</h2>
          <p className="mt-1 text-xs text-muted-foreground">مسح بصري تخطيطي؛ لا يعرض إحداثيات جغرافية أو تحليلًا حيًا.</p>
        </div>
        <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${source === 'demo' ? 'border-suspicious/40 bg-suspicious/10 text-suspicious' : 'border-resolved/40 bg-resolved/10 text-resolved'}`}>
          <Radio className="size-3.5" aria-hidden />
          {source === 'demo' ? 'بيانات نموذجية' : 'كاميرات موصولة'}
        </span>
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
        <div
          className="relative isolate size-48 shrink-0 overflow-hidden rounded-full border border-cyan/35 bg-background/80 shadow-[inset_0_0_36px_-18px_var(--cyan)]"
          role="group"
          aria-label="رادار تخطيطي تفاعلي للكاميرات"
        >
          <span className="pointer-events-none absolute inset-[12%] rounded-full border border-cyan/20" />
          <span className="pointer-events-none absolute inset-[28%] rounded-full border border-cyan/20" />
          <span className="pointer-events-none absolute inset-[44%] rounded-full border border-cyan/20" />
          <span className="pointer-events-none absolute inset-y-0 start-1/2 w-px -translate-x-1/2 bg-cyan/15" />
          <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-cyan/15" />
          <span className="animate-radar-sweep pointer-events-none absolute inset-0 rounded-full" />
          {cameras.map((camera, index) => {
            const position = POSITIONS[index % POSITIONS.length]
            const selected = focusedId === camera.id
            return (
              <button
                key={camera.id}
                type="button"
                onClick={() => onFocus(camera.id)}
                aria-label={`تركيز على ${camera.location}`}
                aria-pressed={selected}
                title={`${camera.location} — ${camera.status === 'alert' ? 'تنبيه نموذجي' : 'حالة طبيعية نموذجية'}`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-3 focus-visible:outline-none"
                style={position}
              >
                {camera.status === 'alert' && <span className="absolute inset-1 rounded-full bg-police/30 animate-ping" aria-hidden />}
                <span className={`relative block size-2.5 rounded-full ${camera.status === 'alert' ? 'bg-police' : 'bg-cyan'} ${selected ? 'ring-4 ring-cyan/40' : ''} shadow-[0_0_14px_currentColor] transition-transform group-hover:scale-125`} />
              </button>
            )
          })}
          <span className="pointer-events-none absolute inset-x-0 bottom-5 text-center font-mono text-[9px] tracking-[0.25em] text-cyan/70" dir="ltr">
            AIN / DEMO RADAR
          </span>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-1">
          <div className="rounded-xl border border-border bg-secondary/40 p-3">
            <p className="text-[11px] text-muted-foreground">كاميرات في العرض</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-cyan" dir="ltr">{cameras.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-secondary/40 p-3">
            <p className="text-[11px] text-muted-foreground">تنبيهات ظاهرة</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-medical" dir="ltr">{activeAlerts}</p>
          </div>
          <p className="col-span-2 text-[11px] leading-5 text-muted-foreground sm:col-span-1">
            {source === 'demo' ? 'النقاط والمسح رسوم واجهة على بيانات كاميرات ثابتة، وليست مواقع حقيقية.' : 'المواقع ما زالت تخطيطية؛ استبدل مواضع النقاط بإحداثيات مزود الخرائط عند ربطه.'}
          </p>
        </div>
      </div>
    </section>
  )
}
