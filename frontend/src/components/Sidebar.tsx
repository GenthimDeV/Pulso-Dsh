import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../auth/AuthContext'
import { ApiStatus } from './ApiStatus'
import { Logo } from './Logo'
import { AgentsIcon, AssignedIcon, DashboardIcon, ReportsIcon, TicketsIcon } from './icons'

const ITEMS = [
  { to: '/', key: 'dashboard', end: true, agentOnly: true, Icon: DashboardIcon },
  { to: '/tickets', key: 'tickets', end: false, agentOnly: false, Icon: TicketsIcon },
  { to: '/asignados', key: 'assigned', end: false, agentOnly: true, Icon: AssignedIcon },
  { to: '/agentes', key: 'agents', end: false, agentOnly: true, Icon: AgentsIcon },
  { to: '/informes', key: 'reports', end: false, agentOnly: true, Icon: ReportsIcon },
] as const

/**
 * Menú lateral oscuro, fijo a la altura de la ventana en escritorio.
 * En móvil pasa arriba y sus enlaces hacen scroll horizontal.
 */
export function Sidebar() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const items = ITEMS.filter((item) => !item.agentOnly || user?.role === 'agent')
  return (
    <aside className="flex shrink-0 flex-col gap-2 bg-sidebar p-3 text-slate-300 md:sticky md:top-0 md:h-screen md:w-sidebar md:gap-7 md:px-3 md:py-5">
      <div className="flex items-center justify-between md:px-2">
        <Logo tone="light" />
        <div className="md:hidden">
          <ApiStatus />
        </div>
      </div>
      <nav aria-label={t('nav.main')} className="-mx-1 overflow-x-auto px-1">
        <ul className="flex gap-1 md:flex-col md:gap-0.5">
          {items.map(({ to, key, end, Icon }) => (
            <li key={key}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `relative flex items-center gap-3 rounded-control px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-sidebar-active text-white before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-accent-300 max-md:before:hidden'
                      : 'hover:bg-sidebar-2 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`size-[1.125rem] shrink-0 ${isActive ? 'text-accent-300' : 'text-slate-400'}`}
                    />
                    {t(`nav.${key}`)}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto hidden rounded-control border border-sidebar-active bg-sidebar-2/60 px-3 py-2.5 md:block">
        <ApiStatus />
      </div>
    </aside>
  )
}
