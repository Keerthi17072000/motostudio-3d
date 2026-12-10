import { useProgress } from '@react-three/drei'

// useProgress reports real bytes loaded by three.js, so the bar is honest.
export function LoadingOverlay() {
  const { active, progress } = useProgress()
  if (!active) return null
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center" role="status" aria-live="polite">
      <div className="w-48 text-center">
        <p className="label">Loading Apex 400</p>
        <div className="mt-3 h-px w-full bg-line">
          <div className="h-px bg-ink transition-[width] duration-(--duration-fast)" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-xs tabular-nums text-muted">{Math.round(progress)}%</p>
      </div>
    </div>
  )
}
