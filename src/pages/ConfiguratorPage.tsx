import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { OptionsPanel } from '../configurator/OptionsPanel'
import { SummaryPanel } from '../configurator/SummaryPanel'
import { ViewerToolbar } from '../configurator/ViewerToolbar'
import { calculatePrice, formatPrice } from '../domain/pricing'
import { decodeConfig } from '../domain/share'
import { useConfigStore } from '../store/useConfigStore'

const ConfiguratorViewer = lazy(() => import('../three/ConfiguratorViewer'))

export default function ConfiguratorPage() {
  const viewerRef = useRef<HTMLDivElement>(null)
  const [params, setParams] = useSearchParams()
  const loadConfig = useConfigStore((s) => s.loadConfig)
  const total = useConfigStore((s) => calculatePrice(s.config).total)

  // A shared link (?build=...) wins over the remembered build. Invalid links fall back safely and say so.
  const [shared] = useState(() => {
    const code = params.get('build')
    return code === null ? null : decodeConfig(code)
  })
  const [notice, setNotice] = useState(
    !shared ? '' : shared.valid ? 'Shared build loaded.' : 'That share link was incomplete or invalid, so some options were reset to defaults.',
  )
  useEffect(() => {
    if (!shared) return
    loadConfig(shared.config)
    setParams({}, { replace: true }) // later reloads use the remembered build, not the old link
  }, [shared, loadConfig, setParams])

  return (
    <div className="pt-(--spacing-header) lg:grid lg:h-dvh lg:grid-cols-[minmax(300px,22rem)_1fr_minmax(300px,22rem)] lg:overflow-hidden">
      <h1 className="sr-only">Configure your Apex 400</h1>

      <div
        ref={viewerRef}
        data-viewer
        className="relative h-[58svh] min-h-80 bg-[radial-gradient(ellipse_at_50%_40%,var(--color-raised),var(--color-bg)_70%)] lg:order-2 lg:h-auto"
      >
        <Suspense fallback={null}>
          <ConfiguratorViewer />
        </Suspense>
        {notice && (
          <p role="status" className="absolute top-4 left-1/2 w-max max-w-[90%] -translate-x-1/2 rounded-full border border-line bg-bg/90 px-4 py-2 text-xs">
            {notice}
            <button type="button" className="ml-3 underline" onClick={() => setNotice('')}>
              Dismiss
            </button>
          </p>
        )}
        <ViewerToolbar fullscreenTarget={viewerRef} />
      </div>

      <aside aria-label="Options" className="border-line lg:order-1 lg:overflow-y-auto lg:border-r">
        <OptionsPanel />
      </aside>

      <aside aria-label="Summary" className="border-t border-line lg:order-3 lg:overflow-y-auto lg:border-t-0 lg:border-l">
        <SummaryPanel />
      </aside>

      {/* Mobile: the total stays visible while scrolling through options. */}
      <div className="sticky bottom-0 z-20 flex items-center justify-between border-t border-line bg-bg/95 px-5 py-3 backdrop-blur lg:hidden">
        <span className="text-sm text-muted">Total</span>
        <span className="font-display text-xl tabular-nums">{formatPrice(total)}</span>
      </div>
    </div>
  )
}
