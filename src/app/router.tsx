import type { ComponentType } from 'react'
import { createBrowserRouter } from 'react-router'
import { RootLayout } from './RootLayout'
import { RouteError } from './RouteError'

// Each page is its own chunk: `lazy` downloads a page's code only when its route is visited,
// so Three.js (added later to the configurator) never loads on the landing or intro page.
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
})

export const router = createBrowserRouter([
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
