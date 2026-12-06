import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '../components/PageHeader'

export function NotFound() {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col gap-3">
      <PageHeader title={t('pages.notFound')} />
      <Link to="/" className="inline-block self-start text-accent-text underline">
        {t('pages.backHome')}
      </Link>
    </section>
  )
}
