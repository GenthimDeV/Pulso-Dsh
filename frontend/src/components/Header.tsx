import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { displayName } from '../api/tickets'
import { useAuth } from '../auth/AuthContext'
import { LANGUAGES, setLanguage, type Language } from '../i18n'
import { BellIcon, LogoutIcon, PlusIcon, SearchIcon } from './icons'
import { UserAvatar } from './TicketBadges'

const CONTROL = 'h-9 rounded-control border border-line bg-surface text-sm'

/**
 * Barra superior compacta y fija: búsqueda, idioma, notificaciones (decorativas en el demo),
 * "Nuevo ticket" y la sesión. El título de cada página vive justo debajo, en su PageHeader.
 */
export function Header() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [query, setQuery] = useState('')

  function onSearch(event: FormEvent) {
    event.preventDefault()
    const search = query.trim()
    void navigate(search ? `/tickets?search=${encodeURIComponent(search)}` : '/tickets')
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
      <div className="mx-auto flex max-w-page flex-wrap items-center gap-2 px-4 py-2.5 md:px-6 lg:px-8">
        <form
          role="search"
          onSubmit={onSearch}
          className="relative min-w-0 flex-1 basis-48 md:max-w-md"
        >
          <label htmlFor="header-search" className="sr-only">
            {t('header.searchLabel')}
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-3" />
          <input
            id="header-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('header.searchPlaceholder')}
            className={`${CONTROL} w-full bg-bg pr-3 pl-9 placeholder:text-text-3`}
          />
        </form>

        <div className="ml-auto flex items-center gap-2">
          <label htmlFor="header-lang" className="sr-only">
            {t('header.language')}
          </label>
          <select
            id="header-lang"
            value={i18n.language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className={`${CONTROL} px-2`}
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang.toUpperCase()}
              </option>
            ))}
          </select>

          <button
            type="button"
            aria-label={t('header.notifications')}
            className={`${CONTROL} grid w-9 place-items-center text-text-2 hover:bg-bg`}
          >
            <BellIcon className="size-[1.125rem]" />
          </button>

          <Link
            to="/tickets/nuevo"
            className="flex h-9 items-center gap-1.5 rounded-control bg-accent-text px-3 text-sm font-semibold text-white hover:bg-accent-700"
          >
            <PlusIcon className="size-4" />
            {t('header.newTicket')}
          </Link>

          {user && (
            <div className="flex items-center gap-2.5 border-l border-line pl-3">
              <UserAvatar user={user} className="size-8 text-xs" />
              <div className="hidden text-sm leading-tight lg:block">
                <p className="font-medium">{displayName(user)}</p>
                {user.role && <p className="text-xs text-text-3">{t(`auth.role.${user.role}`)}</p>}
              </div>
              <button
                type="button"
                onClick={() => void logout().then(() => navigate('/login', { replace: true }))}
                className={`${CONTROL} flex items-center gap-1.5 px-2.5 font-medium hover:bg-bg`}
              >
                <LogoutIcon className="size-4" />
                <span className="max-sm:sr-only">{t('auth.logout')}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
