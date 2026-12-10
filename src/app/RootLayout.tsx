import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

export function RootLayout() {
  // The configurator is a full-screen tool; it shows the model credit in its own panel instead of the footer.
  const isTool = useLocation().pathname === '/configure'
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="min-h-dvh">
        <Outlet />
      </main>
      {!isTool && <SiteFooter />}
      <ScrollRestoration />
    </>
  )
}
