import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { asc, desc, sql } from 'drizzle-orm'
import { Dashboard } from '@/components/dashboard/dashboard'
import { cameras, incidents } from '@/lib/db/schema'
import { db } from '@/lib/db'
import type { IncidentStatus, StoredCamera, StoredIncident } from '@/components/dashboard/command-center-types'
import { canAccessDashboard, getAccess } from '@/lib/session'

export const metadata: Metadata = {
  title: 'لوحة غرفة العمليات',
  robots: { index: false, follow: false },
}

function normalizeStatus(status: string): IncidentStatus {
  return status === 'handled' || status === 'filtered' ? status : 'ongoing'
}

export default async function SupervisorPage() {
  const access = await getAccess()

  // Signed out (or auth backend unavailable) -> sign in.
  if (!access) redirect('/sign-in')
  // Signed in but not an active admin/supervisor -> back to the public site.
  if (!canAccessDashboard(access)) redirect('/')

  const [incidentResult, cameraResult] = await Promise.allSettled([
    db
      .select({
        id: incidents.id,
        type: incidents.type,
        severity: incidents.severity,
        agency: incidents.agency,
        title: incidents.title,
        location: incidents.location,
        status: incidents.status,
        confidence: incidents.confidence,
        occurredAt: incidents.occurredAt,
        cameraId: incidents.cameraId,
        source: sql<string | null>`${incidents.metadata}->>'source'`,
      })
      .from(incidents)
      .orderBy(desc(incidents.occurredAt))
      .limit(500),
    db
      .select({ id: cameras.id, number: cameras.number, location: cameras.location, status: cameras.status, severity: cameras.severity })
      .from(cameras)
      .orderBy(asc(cameras.number))
      .limit(200),
  ])

  const initialIncidents: StoredIncident[] = incidentResult.status === 'fulfilled'
    ? incidentResult.value.map((row) => ({ ...row, status: normalizeStatus(row.status), occurredAt: row.occurredAt.toISOString() }))
    : []
  const initialCameras: StoredCamera[] = cameraResult.status === 'fulfilled' ? cameraResult.value : []
  const dataUnavailable = incidentResult.status === 'rejected' || cameraResult.status === 'rejected'

  return (
    <Dashboard
      isAdmin={access.role === 'admin'}
      userName={access.name}
      initialIncidents={initialIncidents}
      initialCameras={initialCameras}
      dataUnavailable={dataUnavailable}
    />
  )
}
