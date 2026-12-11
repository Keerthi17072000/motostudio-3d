import { isRouteErrorResponse, Link, useRouteError } from 'react-router'

// Used both for unknown URLs (404) and for errors thrown while loading or rendering a page.
export function RouteError() {
  const error = useRouteError()
  const notFound = !error || (isRouteErrorResponse(error) && error.status === 404)

  return (
    <section className="mx-auto max-w-xl px-6 py-24">
      <h1 className="text-3xl font-semibold">{notFound ? 'Page not found' : 'Something went wrong'}</h1>
      <p className="mt-3 opacity-70">
        {notFound ? 'This page does not exist.' : 'The page failed to load. Try again, or return home.'}
      </p>
      <Link to="/" className="mt-6 inline-block underline underline-offset-4">
        Back to MotoStudio 3D
      </Link>
    </section>
  )
}
