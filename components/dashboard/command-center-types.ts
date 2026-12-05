export type IncidentStatus = 'ongoing' | 'handled' | 'filtered'
export type DataSource = 'database' | 'demo'
export type IncidentKind = 'incident' | 'report' | 'demo'

export type DashboardIncident = {
  id: string
  kind: IncidentKind
  source: DataSource
  type: string
  severity: string
  agency: string
  title: string
  location: string
  status: IncidentStatus
  occurredAt: string
  cameraId?: string | null
  confidence?: number
  timeLabel?: string
}

export type StoredIncident = Omit<DashboardIncident, 'kind' | 'source' | 'timeLabel'> & {
  source: string | null
}

export type DashboardCamera = {
  id: string
  number: string
  location: string
  status: string
  severity: string
  source: DataSource
}

export type StoredCamera = Omit<DashboardCamera, 'source'>

export type DashboardSelection =
  | { entity: 'incident'; value: DashboardIncident }
  | { entity: 'camera'; value: DashboardCamera }
