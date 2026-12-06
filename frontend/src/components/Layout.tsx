import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ErrorBoundary } from './ErrorBoundary'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { WakingBanner } from './WakingBanner'

/** Clave i18n del título de cada ruta (para `document.title`). */
function titleKey(pathname: string): string {
  if (pathname === '/') return 'nav.dashboard'
  if (pathname === '/tickets') return 'nav.tickets'
  if (pathname === '/tickets/nuevo') return 'pages.newTicket'
  if (pathname.startsWith('/tickets/')) return 'pages.ticketDetail'
  if (pathname === '/asignados') return 'nav.assigned'
  if (pathname === '/agentes') return 'nav.agents'
  if (pathname === '/informes') return 'nav.reports'
  return 'pages.notFound'
}

export function Layout() {
  const { t, i18n } = useTranslation()
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  // Título del documento por pantalla (y por idioma).
  useEffect(() => {
    document.title = `${t(titleKey(pathname))} · ${t('app.name')}`
  }, [pathname, t, i18n.language])

  // Al salir del layout (logout) el título vuelve al nombre de la app.
  useEffect(() => () => void (document.title = 'Pulso'), [])

  // Al navegar dentro de la app el foco pasa al contenido, para que teclado y lector no queden atrás.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-text focus:shadow-lg"
        onClick={(event) => {
          // El enlace ancla no debe tocar la URL del router.
          event.preventDefault()
          mainRef.current?.focus()
        }}
      >
        {t('pages.skipToContent')}
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <WakingBanner />
        <Header />
        <main
          id="contenido"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto w-full max-w-page flex-1 scroll-mt-16 px-4 py-5 outline-none md:px-6 lg:px-8"
        >
          <ErrorBoundary
            key={pathname}
            fallback={
              <div role="alert" className="flex flex-col items-center gap-3 py-14 text-center">
                <p className="font-display text-lg font-semibold">{t('pages.crashTitle')}</p>
                <p className="max-w-md text-sm text-text-2">{t('pages.crashBody')}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="rounded-md bg-accent-text px-4 py-2 text-sm font-semibold text-white hover:bg-accent-text/90"
                >
                  {t('pages.crashReload')}
                </button>
              </div>
            }
          >
            <Suspense
              fallback={
                <p role="status" className="py-14 text-center text-sm text-text-3">
                  {t('pages.loading')}
                </p>
              }
            >
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}
