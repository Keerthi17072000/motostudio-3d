import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { buttonClass } from '../components/button'

// Used both for unknown URLs (404) and for errors thrown while loading or rendering a page.
export function RouteError() {
  const error = useRouteError()
  const notFound = !error || (isRouteErrorResponse(error) && error.status === 404)

  return (
    <section className="container-site pt-[calc(var(--spacing-header)+var(--spacing-section))] pb-(--spacing-section)">
      <h1 className="font-display text-h1 uppercase">{notFound ? 'Page not found' : 'Something went wrong'}</h1>
      <p className="mt-6 max-w-xl text-lead text-muted">
        {notFound ? 'This page does not exist.' : 'The page failed to load. Try again, or return home.'}
      </p>
      <Link to="/" className={buttonClass('secondary', 'mt-10')}>
        Back to MotoStudio 3D
      </Link>
    </section>
  )
}
