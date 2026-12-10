import { useEffect, useState, type RefObject } from 'react'
import { cameraPresets } from '../three/cameraPresets'
import { useConfigStore, type CameraPreset } from '../store/useConfigStore'

export function ViewerToolbar({ fullscreenTarget }: { fullscreenTarget: RefObject<HTMLElement | null> }) {
  const preset = useConfigStore((s) => s.cameraPreset)
  const setPreset = useConfigStore((s) => s.setCameraPreset)
  const resetView = useConfigStore((s) => s.resetView)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement !== null)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const toggleFullscreen = () => {
    // Some browsers and embedded frames refuse fullscreen; the promise rejects and nothing else changes.
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    else fullscreenTarget.current?.requestFullscreen().catch(() => {})
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-3 md:p-5">
      <div role="group" aria-label="Camera view" className="pointer-events-auto flex max-w-full overflow-x-auto rounded-full border border-line bg-bg/80 p-1 backdrop-blur">
        {(Object.keys(cameraPresets) as CameraPreset[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={preset === id}
            onClick={() => setPreset(id)}
            className={`h-8 shrink-0 rounded-full px-3 text-xs font-semibold transition-colors ${
              preset === id ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
            }`}
          >
            {cameraPresets[id].label}
          </button>
        ))}
      </div>
      <div className="pointer-events-auto flex gap-2">
        <button type="button" onClick={resetView} className="h-10 rounded-full border border-line bg-bg/80 px-4 text-xs font-semibold backdrop-blur hover:border-ink">
          Reset view
        </button>
        {document.fullscreenEnabled && (
          <button type="button" onClick={toggleFullscreen} className="h-10 rounded-full border border-line bg-bg/80 px-4 text-xs font-semibold backdrop-blur hover:border-ink">
            {isFullscreen ? 'Exit full screen' : 'Full screen'}
          </button>
        )}
      </div>
    </div>
  )
}
