import { lazy } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { queryClient } from './api/queryClient'
import { AuthProvider } from './auth/AuthContext'
import { RequireAuth, RequireRole } from './auth/guards'
import { AGENT_ONLY, ALL_ROLES } from './auth/roles'
import { Layout } from './components/Layout'
import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { NoProfile } from './pages/NoProfile'
import { NotFound } from './pages/NotFound'
import { TicketList } from './pages/TicketList'

// Páginas pesadas (gráficas, detalle, formularios) en trozos aparte: el primer render no las descarga.
const Agents = lazy(() => import('./pages/Agents').then((m) => ({ default: m.Agents })))
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })))
const NewTicket = lazy(() => import('./pages/NewTicket').then((m) => ({ default: m.NewTicket })))
const Reports = lazy(() => import('./pages/Reports').then((m) => ({ default: m.Reports })))
const TicketDetail = lazy(() =>
  import('./pages/TicketDetail').then((m) => ({ default: m.TicketDetail })),
)

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="login" element={<Login />} />
            <Route element={<RequireAuth publicHome={<Landing />} />}>
              <Route path="sin-perfil" element={<NoProfile />} />
              <Route element={<Layout />}>
                <Route element={<RequireRole roles={ALL_ROLES} />}>
                  <Route path="tickets" element={<TicketList />} />
                  <Route path="tickets/nuevo" element={<NewTicket />} />
                  <Route path="tickets/:code" element={<TicketDetail />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
                <Route element={<RequireRole roles={AGENT_ONLY} />}>
                  <Route index element={<Dashboard />} />
                  <Route path="asignados" element={<TicketList variant="mine" />} />
                  <Route path="agentes" element={<Agents />} />
                  <Route path="informes" element={<Reports />} />
                </Route>
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
