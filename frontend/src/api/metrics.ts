import { apiFetch } from './client'
import type { Priority, Status } from './tickets'

export const RANGES = ['today', '7d', '30d'] as const
export type Range = (typeof RANGES)[number]
export const DEFAULT_RANGE: Range = '7d'

export interface DailyPoint {
  date: string
  count: number
}

export interface WeeklyResolution {
  week_start: string
  avg_hours: number | null
  resolved: number
}

export interface MetricsSummary {
  range: Range
  generated_at: string
  open: { count: number; week_ago: number }
  unassigned: { count: number; urgent: number; oldest_created_at: string | null }
  by_priority: Record<Priority, number>
  by_status: Record<Status, number>
  resolved: { count: number; previous: number }
  sla: { breached: number; at_risk: number }
  resolution: { target_hours: number; weekly: WeeklyResolution[] }
  rejected: { count: number; latest: { from: Status; to: Status } | null }
  series: { open: DailyPoint[]; resolved: DailyPoint[] }
}

export function fetchMetrics(range: Range, signal?: AbortSignal): Promise<MetricsSummary> {
  return apiFetch<MetricsSummary>('/metrics/summary/', { signal, params: { range } })
}

export const REPORT_RANGES = ['4w', '12w'] as const
export type ReportRange = (typeof REPORT_RANGES)[number]
export const DEFAULT_REPORT_RANGE: ReportRange = '12w'

/** Agregados del periodo de un grupo; `sla_met` son resueltos del periodo dentro de plazo. */
interface ReportGroup {
  created: number
  resolved: number
  avg_hours: number | null
  sla_met: number
}

export interface ReportWeek {
  week_start: string
  created: number
  resolved: number
}

export interface ReportCategory extends ReportGroup {
  id: number
  name: string
}

export interface ReportPriority extends ReportGroup {
  priority: Priority
  sla_target_hours: number
}

export interface ReportAgent extends Omit<ReportGroup, 'created'> {
  id: number
  username: string
  first_name: string
  last_name: string
  team: string
}

export interface MetricsReports {
  range: ReportRange
  generated_at: string
  period_start: string
  totals: ReportGroup
  weekly: ReportWeek[]
  by_category: ReportCategory[]
  by_priority: ReportPriority[]
  by_agent: ReportAgent[]
}

export function fetchReports(range: ReportRange, signal?: AbortSignal): Promise<MetricsReports> {
  return apiFetch<MetricsReports>('/metrics/reports/', { signal, params: { range } })
}
