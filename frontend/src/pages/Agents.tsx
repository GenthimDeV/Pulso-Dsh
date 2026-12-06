import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { displayName, fetchAgents, type Agent } from '../api/tickets'
import { PageHeader } from '../components/PageHeader'
import { UserAvatar } from '../components/TicketBadges'
import { useFormatters } from '../i18n/format'

const CARD = 'panel'

function AgentCard({ agent }: { agent: Agent }) {
  const { t } = useTranslation()
  const f = useFormatters()
  const total = agent.assigned + agent.in_progress
  const over = total > agent.capacity
  const percent = agent.capacity > 0 ? Math.min(total / agent.capacity, 1) * 100 : 0
  const name = displayName(agent)

  return (
    <li className={`${CARD} flex flex-col gap-3 p-4`}>
      <div className="flex items-center gap-3">
        <UserAvatar user={agent} className="size-9 text-sm" />
        <div className="min-w-0">
          <h2 className="truncate font-display text-base font-semibold">{name}</h2>
          <p className="truncate text-xs text-text-3">{agent.team}</p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="flex items-center gap-1.5 text-xs text-text-2">
            <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-st-assigned" />
            {t('tickets.status.assigned')}
          </dt>
          <dd className="font-display text-lg font-bold">{f.number(agent.assigned)}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 text-xs text-text-2">
            <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-st-in-progress" />
            {t('tickets.status.in_progress')}
          </dt>
          <dd className="font-display text-lg font-bold">{f.number(agent.in_progress)}</dd>
        </div>
      </dl>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between text-xs text-text-2">
          <span>{t('agentsPage.load')}</span>
          <span className={over ? 'font-semibold text-prio-urgent' : ''}>
            {t('agentsPage.ofCapacity', {
              total: f.number(total),
              capacity: f.number(agent.capacity),
            })}
          </span>
        </div>
        <div
          role="img"
          aria-label={t('dashboard.agents.load', {
            assigned: agent.assigned,
            inProgress: agent.in_progress,
            capacity: agent.capacity,
          })}
          className="flex h-3 overflow-hidden rounded-md bg-prio-low-bg"
        >
          <div className="flex h-3" style={{ width: `${percent}%` }}>
            <div
              className="bg-st-assigned"
              style={{ width: `${total ? (agent.assigned / total) * 100 : 0}%` }}
            />
            <div
              className="bg-st-in-progress"
              style={{ width: `${total ? (agent.in_progress / total) * 100 : 0}%` }}
            />
          </div>
        </div>
        {over && <p className="text-xs text-prio-urgent">{t('agentsPage.over')}</p>}
      </div>

      <Link
        to={`/tickets?assignee=${agent.id}`}
        aria-label={t('agentsPage.viewTicketsOf', { name })}
        className="mt-auto inline-flex h-8 items-center justify-center rounded-md border border-line text-sm font-semibold hover:bg-bg"
      >
        {t('agentsPage.viewTickets')}
      </Link>
    </li>
  )
}

export function Agents() {
  const { t } = useTranslation()
  const agents = useQuery({ queryKey: ['agents'], queryFn: ({ signal }) => fetchAgents(signal) })

  return (
    <section className="flex flex-col gap-4">
      <PageHeader title={t('nav.agents')} subtitle={t('agentsPage.subtitle')} />

      {agents.isError ? (
        <p role="alert" className="py-10 text-center text-sm text-text-3">
          {t('dashboard.error')}
        </p>
      ) : !agents.data ? (
        <div
          aria-hidden="true"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
        >
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-[var(--radius-panel)] bg-line" />
          ))}
        </div>
      ) : agents.data.length === 0 ? (
        <p className="py-10 text-center text-sm text-text-3">{t('dashboard.agents.empty')}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {agents.data.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </ul>
      )}
    </section>
  )
}
