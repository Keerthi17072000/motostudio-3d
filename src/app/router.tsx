import type { ComponentType } from 'react'
import { createBrowserRouter, createMemoryRouter } from 'react-router'
import { RootLayout } from './RootLayout'
import { RouteError } from './RouteError'

// Each page is its own chunk: `lazy` downloads a page's code only when its route is visited,
// so Three.js (added later to the configurator) never loads on the landing or intro page.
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
      { path: 'apex-400', lazy: page(() => import('../pages/IntroPage')) },
      { path: 'configure', lazy: page(() => import('../pages/ConfiguratorPage')) },
      { path: '*', Component: RouteError },
    ],
  },
])
