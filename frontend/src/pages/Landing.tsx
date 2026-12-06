import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Logo } from '../components/Logo'
import { PulseLine } from '../components/PulseLine'
import { WakingBanner } from '../components/WakingBanner'
import { LANGUAGES, setLanguage, type Language } from '../i18n'

const PORTFOLIO_URL = 'https://gdv-portfolio.pages.dev'
const GITHUB_URL = 'https://github.com/GenthimDeV'
const FEATURES = ['dashboard', 'lifecycle', 'sla', 'conversation'] as const

const enterClass =
  'rounded-control bg-accent-text px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-text/90'

const PREVIEW_KPIS = [
  { key: 'open', value: '24', bars: [3, 5, 4, 7, 6, 8, 7] },
  { key: 'time', value: '3,8 h', bars: [8, 7, 7, 5, 6, 4, 4] },
  { key: 'resolved', value: '112', bars: [2, 3, 5, 4, 6, 7, 9] },
] as const
const PREVIEW_ROWS = [
  { prio: 'bg-chart-urgent', w: 'w-3/4' },
  { prio: 'bg-chart-high', w: 'w-2/3' },
  { prio: 'bg-chart-medium', w: 'w-4/5' },
  { prio: 'bg-chart-low', w: 'w-1/2' },
] as const

/**
 * Vista previa del panel dibujada con HTML/CSS (sin imágenes). Es decorativa: aria-hidden y
 * las filas son barras, no texto, así que no añade contenido que traducir ni leer.
 */
function DashboardPreview() {
  const { t } = useTranslation()
  return (
    <div
      aria-hidden="true"
      className="select-none overflow-hidden rounded-panel border border-white/10 bg-surface shadow-raised"
    >
      <div className="flex items-center gap-1.5 border-b border-line bg-bg px-3 py-2">
        <span className="size-2 rounded-full bg-line" />
        <span className="size-2 rounded-full bg-line" />
        <span className="size-2 rounded-full bg-line" />
      </div>
      <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
        {PREVIEW_KPIS.map(({ key, value, bars }) => (
          <div key={key} className="p-3 sm:p-4">
            <p className="truncate text-[0.6875rem] font-medium text-text-3">
              {t(`landing.preview.${key}`)}
            </p>
            <p className="mt-1 font-display text-xl font-bold text-text sm:text-2xl">{value}</p>
            <div className="mt-2 flex h-5 items-end gap-0.5">
              {bars.map((h, i) => (
                <span
                  key={i}
                  style={{ height: `${h * 11}%` }}
                  className="w-full rounded-sm bg-accent-300"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="p-3 sm:p-4">
        <p className="text-[0.6875rem] font-semibold text-text-2">
          {t('landing.preview.attention')}
        </p>
        <ul className="mt-2 grid gap-2">
          {PREVIEW_ROWS.map(({ prio, w }, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className={`size-2 shrink-0 rounded-full ${prio}`} />
              <span className="h-2 w-12 shrink-0 rounded-sm bg-line" />
              <span className={`h-2 rounded-sm bg-bg ${w}`} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** Página pública de `/` para visitantes sin sesión. */
export function Landing() {
  const { t, i18n } = useTranslation()
  return (
    <div className="flex min-h-screen flex-col">
      <WakingBanner />
      <header className="bg-sidebar">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Logo tone="light" />
          <div className="flex items-center gap-3">
            <label htmlFor="landing-lang" className="sr-only">
              {t('header.language')}
            </label>
            <select
              id="landing-lang"
              value={i18n.language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="rounded-control border border-white/20 bg-sidebar-2 px-2 py-1 text-sm text-white"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang.toUpperCase()}
                </option>
              ))}
            </select>
            <Link to="/login" className={enterClass}>
              {t('landing.enter')}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden bg-sidebar text-white">
          <PulseLine className="pointer-events-none absolute inset-x-0 top-1/2 h-24 w-full -translate-y-1/2 text-accent-300/20" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:py-20 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <h1 className="font-display text-3xl font-bold md:text-5xl">{t('landing.title')}</h1>
              <p className="mt-4 max-w-xl text-lg text-white/80">{t('landing.lead')}</p>
              <div className="mt-6">
                <Link to="/login" className={`${enterClass} inline-block px-6 py-3 text-base`}>
                  {t('landing.enter')}
                </Link>
              </div>
              <p
                role="note"
                className="mt-8 max-w-xl rounded-control bg-prio-high-bg px-4 py-3 text-sm text-prio-high"
              >
                <strong className="font-semibold">{t('landing.demoTitle')}</strong>{' '}
                {t('landing.demoBody')}
              </p>
            </div>
            <DashboardPreview />
          </div>
        </section>

        <section aria-labelledby="landing-features" className="border-t border-line bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-10">
            <h2 id="landing-features" className="font-display text-2xl font-bold">
              {t('landing.featuresTitle')}
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {FEATURES.map((key) => (
                <li key={key} className="panel bg-bg p-4">
                  <h3 className="font-semibold">{t(`landing.features.${key}.title`)}</h3>
                  <p className="mt-1 text-sm text-text-2">{t(`landing.features.${key}.body`)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-sm text-text-3">
          <p>{t('landing.footer')}</p>
          <nav aria-label={t('landing.links')} className="flex gap-4">
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-text underline"
            >
              {t('landing.portfolio')}
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-text underline"
            >
              GitHub
            </a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
