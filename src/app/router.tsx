import type { ComponentType } from 'react'
import { createBrowserRouter, createMemoryRouter, redirect } from 'react-router'
import { RootLayout } from './RootLayout'
import { RouteError } from './RouteError'

// Each page is its own chunk: `lazy` downloads a page's code only when its route is visited,
// so the 404 page never downloads the 3D code.
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
})

// shortcut: the claude.ai preview frame cannot change its URL path, so `npm run build:preview` keeps
// the current route in memory instead. Links still work; the address bar just doesn't change.
const createRouter = import.meta.env.VITE_MEMORY_ROUTER ? createMemoryRouter : createBrowserRouter

export const router = createRouter([
  {
    path: '/',
    Component: RootLayout,
    ErrorBoundary: RouteError,
    children: [
      { index: true, lazy: page(() => import('../pages/LandingPage')) },
      // Old addresses from the multi-page version: everything now lives on the one page. Share links keep their ?build=.
      { path: 'apex-400', loader: () => redirect('/#design') },
      { path: 'configure', loader: ({ request }) => redirect(`/${new URL(request.url).search}`) },
      { path: '*', Component: RouteError },
    ],
  },
], { basename: import.meta.env.VITE_MEMORY_ROUTER ? undefined : import.meta.env.BASE_URL })
