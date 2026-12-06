import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  DEFAULT_REPORT_RANGE,
  REPORT_RANGES,
  fetchReports,
  type MetricsReports,
  type ReportRange,
} from '../api/metrics'
import { displayName } from '../api/tickets'
import { KpiCell, KpiStrip, Sparkline } from '../components/Kpi'
import { PageHeader } from '../components/PageHeader'
import { isoWeek, useFormatters } from '../i18n/format'
import { downloadCsv, toCsv } from '../lib/csv'

const CREATED_COLOR = '#4c6fff'
const RESOLVED_COLOR = '#0e7c66'
const GRID_COLOR = '#eef0f3'
const AXIS_TICK = { fontSize: 11, fill: '#5b6477' }
const CARD = 'panel'

function parseRange(value: string | null): ReportRange {
  return REPORT_RANGES.find((range) => range === value) ?? DEFAULT_REPORT_RANGE
}

interface TableRow {
  key: string | number
  label: string
  /** Valores numéricos ya formateados; la barra de proporción se pinta en la columna `barColumn`. */
  values: string[]
  /** Valores para el CSV si difieren de los de la tabla (p. ej. columnas numéricas sin unidades). */
  csvValues?: string[]
  share?: number
}

interface TableTotal {
  label: string
  values: string[]
  csvValues?: string[]
}

function ReportTable({
  id,
  title,
  note,
  firstHeader,
  headers,
  csvHeaders,
  rows,
  total,
  barColumn,
  exportName,
  range,
}: {
  id: string
  title: string
  note?: string
  firstHeader: string
  headers: string[]
  /** Cabeceras del CSV si difieren de las de la tabla. */
  csvHeaders?: string[]
  rows: TableRow[]
  total?: TableTotal
  /** Índice (en `headers`) de la columna que lleva la barra de proporción. */
  barColumn: number
  exportName: string
  range: ReportRange
}) {
  const { t, i18n } = useTranslation()
  const separator = i18n.language.startsWith('es') ? ';' : ','

  function exportCsv() {
    const lines = [
      [firstHeader, ...(csvHeaders ?? headers)],
      ...rows.map((row) => [row.label, ...(row.csvValues ?? row.values)]),
    ]
    if (total) lines.push([total.label, ...(total.csvValues ?? total.values)])
    downloadCsv(`informe-${exportName}-${range}.csv`, toCsv(lines, separator))
  }

  return (
    <section aria-labelledby={id} className={`${CARD} flex h-full min-w-0 flex-col`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex flex-col gap-1">
          <h2 id={id} className="font-display text-base font-semibold">
            {title}
          </h2>
          {note && <span className="text-[0.8125rem] text-text-3">{note}</span>}
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="min-h-9 rounded-md border border-line bg-surface px-3.5 text-[0.8125rem] font-semibold hover:bg-bg"
        >
          {t('reportsPage.exportCsv')}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-120 text-sm">
          <thead>
            <tr className="border-y border-line bg-bg text-left text-xs text-text-2">
              <th scope="col" className="px-5 py-2 font-semibold">
                {firstHeader}
              </th>
              {headers.map((header) => (
                <th key={header} scope="col" className="px-4 py-2 text-right font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-b border-line last:border-b-0">
                <th scope="row" className="px-5 py-2.5 text-left font-medium">
                  {row.label}
                </th>
                {row.values.map((value, index) => (
                  <td key={index} className="px-4 py-2.5 text-right tabular-nums">
                    {index === barColumn && row.share !== undefined ? (
                      <span className="flex items-center justify-end gap-2.5">
                        <span
                          aria-hidden="true"
                          className="hidden h-2 w-20 overflow-hidden rounded-sm bg-prio-low-bg sm:block"
                        >
                          <span
                            className="block h-2 bg-accent"
                            style={{ width: `${row.share * 100}%` }}
                          />
                        </span>
                        {value}
                      </span>
                    ) : (
                      value
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {total && (
            <tfoot>
              <tr className="border-t border-line bg-bg font-semibold">
                <th scope="row" className="px-5 py-2.5 text-left">
                  {total.label}
                </th>
                {total.values.map((value, index) => (
                  <td key={index} className="px-4 py-2.5 text-right tabular-nums">
                    {value}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  )
}

function Skeleton({ className }: { className: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-panel bg-line ${className}`} />
}

function Kpis({ data }: { data: MetricsReports }) {
  const { t } = useTranslation()
  const f = useFormatters()
  const { totals } = data
  const slaPercent = totals.resolved > 0 ? totals.sla_met / totals.resolved : null

  return (
    <KpiStrip label={t('reportsPage.kpi.label')}>
      <KpiCell
        title={t('reportsPage.kpi.created')}
        value={f.number(totals.created)}
        note={t('reportsPage.kpi.createdNote')}
        trend={
          <Sparkline values={data.weekly.map((week) => week.created)} className="text-accent" />
        }
      />
      <KpiCell
        title={t('reportsPage.kpi.resolved')}
        value={f.number(totals.resolved)}
        note={t('reportsPage.kpi.resolvedNote')}
        trend={
          <Sparkline
            values={data.weekly.map((week) => week.resolved)}
            className="text-st-resolved"
          />
        }
      />
      <KpiCell
        title={t('reportsPage.kpi.avgTime')}
        value={
          totals.avg_hours === null
            ? '—'
            : t('dashboard.hours', {
                value: f.number(totals.avg_hours, { maximumFractionDigits: 1 }),
              })
        }
        note={t('reportsPage.kpi.avgTimeNote')}
      />
      <KpiCell
        title={t('reportsPage.kpi.sla')}
        value={slaPercent === null ? '—' : f.number(slaPercent, { style: 'percent' })}
        note={t('reportsPage.kpi.slaNote', { met: totals.sla_met, total: totals.resolved })}
      />
    </KpiStrip>
  )
}

function WeeklyChart({ data }: { data: MetricsReports }) {
  const { t } = useTranslation()
  const f = useFormatters()
  const points = data.weekly.map((week) => ({
    label: t('reportsPage.weekly.weekShort', { n: isoWeek(week.week_start) }),
    created: week.created,
    resolved: week.resolved,
  }))
  const summary = t('reportsPage.weekly.summary', {
    created: data.totals.created,
    resolved: data.totals.resolved,
    weeks: data.weekly.length,
  })

  return (
    <section aria-labelledby="h-weekly" className={`${CARD} flex min-w-0 flex-col gap-4 p-5`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="h-weekly" className="font-display text-base font-semibold">
            {t('reportsPage.weekly.title')}
          </h2>
          <span className="text-[0.8125rem] text-text-3">{t('reportsPage.weekly.subtitle')}</span>
        </div>
        <div className="flex gap-4 text-xs text-text-2">
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-[3px]"
              style={{ background: CREATED_COLOR }}
            />
            {t('reportsPage.weekly.created')}
          </span>
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-[3px]"
              style={{ background: RESOLVED_COLOR }}
            />
            {t('reportsPage.weekly.resolved')}
          </span>
        </div>
      </div>
      <div role="img" aria-label={summary} className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid stroke={GRID_COLOR} vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={AXIS_TICK} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={AXIS_TICK} />
            <Tooltip
              cursor={{ fill: GRID_COLOR }}
              formatter={(value, name) => [
                f.number(Number(value)),
                t(`reportsPage.weekly.${String(name)}`),
              ]}
              labelFormatter={(label, items) => {
                const start = data.weekly.find(
                  (w) => t('reportsPage.weekly.weekShort', { n: isoWeek(w.week_start) }) === label,
                )
                const first = items?.length ? start?.week_start : undefined
                return first
                  ? t('reportsPage.weekly.weekOf', {
                      label: String(label),
                      date: f.date(first, { day: 'numeric', month: 'short' }),
                    })
                  : String(label)
              }}
            />
            <Bar dataKey="created" fill={CREATED_COLOR} radius={[3, 3, 0, 0]} maxBarSize={22} />
            <Bar dataKey="resolved" fill={RESOLVED_COLOR} radius={[3, 3, 0, 0]} maxBarSize={22} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

function useCellFormats() {
  const { t } = useTranslation()
  const f = useFormatters()
  return {
    count: (value: number) => f.number(value, { useGrouping: false }),
    /** Horas como número plano (sin unidad) para el CSV; vacío si no hay dato. */
    hoursNumber: (value: number | null) =>
      value === null ? '' : f.number(value, { maximumFractionDigits: 1, useGrouping: false }),
    hours: (value: number | null) =>
      value === null
        ? '—'
        : t('dashboard.hours', { value: f.number(value, { maximumFractionDigits: 1 }) }),
    /** SLA cumplido sobre resueltos, en porcentaje entero; sin resueltos no hay dato. */
    sla: (met: number, resolved: number) =>
      resolved > 0 ? f.number(met / resolved, { style: 'percent', maximumFractionDigits: 0 }) : '—',
    share: (value: number, total: number) => (total > 0 ? value / total : 0),
  }
}

function Tables({ data }: { data: MetricsReports }) {
  const { t } = useTranslation()
  const c = useCellFormats()
  const { totals } = data
  const col = {
    created: t('reportsPage.col.created'),
    resolved: t('reportsPage.col.resolved'),
    avgTime: t('reportsPage.col.avgTime'),
    sla: t('reportsPage.col.sla'),
  }
  const totalRow = (label: string) => ({
    label,
    values: [
      c.count(totals.created),
      c.count(totals.resolved),
      c.hours(totals.avg_hours),
      c.sla(totals.sla_met, totals.resolved),
    ],
  })

  const categories: TableRow[] = data.by_category.map((row) => ({
    key: row.id,
    label: row.name,
    share: c.share(row.resolved, totals.resolved),
    values: [
      c.count(row.created),
      c.count(row.resolved),
      c.hours(row.avg_hours),
      c.sla(row.sla_met, row.resolved),
    ],
  }))
  const priorities: TableRow[] = data.by_priority.map((row) => ({
    key: row.priority,
    label: t(`tickets.priority.${row.priority}`),
    share: c.share(row.resolved, totals.resolved),
    values: [
      c.count(row.created),
      c.count(row.resolved),
      `${c.hours(row.avg_hours)} / ${c.hours(row.sla_target_hours)}`,
      c.sla(row.sla_met, row.resolved),
    ],
    csvValues: [
      c.count(row.created),
      c.count(row.resolved),
      c.hoursNumber(row.avg_hours),
      c.hoursNumber(row.sla_target_hours),
      c.sla(row.sla_met, row.resolved),
    ],
  }))
  const agents: TableRow[] = data.by_agent.map((row) => ({
    key: row.id,
    label: displayName(row),
    share: c.share(row.resolved, totals.resolved),
    values: [c.count(row.resolved), c.hours(row.avg_hours), c.sla(row.sla_met, row.resolved)],
  }))

  return (
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 min-w-0 xl:col-span-6">
        <ReportTable
          id="h-by-category"
          title={t('reportsPage.byCategory.title')}
          firstHeader={t('reportsPage.byCategory.name')}
          headers={[col.created, col.resolved, col.avgTime, col.sla]}
          rows={categories}
          total={totalRow(t('reportsPage.total'))}
          barColumn={1}
          exportName="categorias"
          range={data.range}
        />
      </div>
      <div className="col-span-12 min-w-0 xl:col-span-6">
        <ReportTable
          id="h-by-priority"
          title={t('reportsPage.byPriority.title')}
          note={t('reportsPage.byPriority.note')}
          firstHeader={t('reportsPage.byPriority.name')}
          headers={[col.created, col.resolved, t('reportsPage.byPriority.avgVsTarget'), col.sla]}
          rows={priorities}
          csvHeaders={[
            col.created,
            col.resolved,
            t('reportsPage.col.avgHours'),
            t('reportsPage.col.targetHours'),
            col.sla,
          ]}
          total={{
            ...totalRow(t('reportsPage.total')),
            csvValues: [
              c.count(totals.created),
              c.count(totals.resolved),
              c.hoursNumber(totals.avg_hours),
              '',
              c.sla(totals.sla_met, totals.resolved),
            ],
          }}
          barColumn={1}
          exportName="prioridades"
          range={data.range}
        />
      </div>
      <div className="col-span-12 min-w-0">
        <ReportTable
          id="h-by-agent"
          title={t('reportsPage.byAgent.title')}
          note={t('reportsPage.byAgent.note')}
          firstHeader={t('reportsPage.byAgent.name')}
          headers={[col.resolved, col.avgTime, col.sla]}
          rows={agents}
          barColumn={0}
          exportName="agentes"
          range={data.range}
        />
      </div>
    </div>
  )
}

export function Reports() {
  const { t } = useTranslation()
  const f = useFormatters()
  const [params, setParams] = useSearchParams()
  const range = parseRange(params.get('range'))

  const reports = useQuery({
    queryKey: ['reports', range],
    queryFn: ({ signal }) => fetchReports(range, signal),
    placeholderData: keepPreviousData,
  })
  const data = reports.data
  const empty = data !== undefined && data.totals.created === 0 && data.totals.resolved === 0

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        title={t('nav.reports')}
        subtitle={
          data
            ? t('reportsPage.subtitleSince', {
                date: f.date(data.period_start, { dateStyle: 'medium' }),
              })
            : t('reportsPage.subtitle')
        }
        actions={
          <div
            role="group"
            aria-label={t('reportsPage.range.label')}
            className="flex gap-0.5 rounded-xl border border-line bg-surface p-1 text-[0.8125rem] font-semibold"
          >
            {REPORT_RANGES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === range}
                onClick={() =>
                  setParams(
                    (previous) => {
                      const next = new URLSearchParams(previous)
                      if (option === DEFAULT_REPORT_RANGE) next.delete('range')
                      else next.set('range', option)
                      return next
                    },
                    { replace: true },
                  )
                }
                className={`min-h-9 rounded-lg px-3.5 ${
                  option === range ? 'bg-sidebar text-white' : 'text-text-2 hover:bg-bg'
                }`}
              >
                {t(`reportsPage.range.${option}`)}
              </button>
            ))}
          </div>
        }
      />

      {reports.isError ? (
        <div role="alert" className="flex flex-col items-center gap-3 py-14 text-center">
          <p className="text-sm text-text-2">{t('reportsPage.error')}</p>
          <button
            type="button"
            onClick={() => void reports.refetch()}
            className="min-h-10 rounded-md border border-line bg-surface px-4 text-sm font-semibold hover:bg-bg"
          >
            {t('tickets.retry')}
          </button>
        </div>
      ) : !data ? (
        <div aria-busy="true" aria-label={t('reportsPage.loading')} className="flex flex-col gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-80" />
        </div>
      ) : empty ? (
        <p className="py-14 text-center text-sm text-text-3">{t('reportsPage.empty')}</p>
      ) : (
        <div className={`flex flex-col gap-4 ${reports.isPlaceholderData ? 'opacity-60' : ''}`}>
          <Kpis data={data} />
          <WeeklyChart data={data} />
          <Tables data={data} />
        </div>
      )}
    </section>
  )
}
