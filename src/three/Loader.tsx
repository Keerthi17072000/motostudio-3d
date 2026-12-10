import { useProgress } from '@react-three/drei'

// useProgress reports real bytes loaded by three.js, so the bar is honest. Covers the stage until the bike is in.
export function Loader({ done }: { done: boolean }) {
  const { progress } = useProgress()
  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-0 z-40 grid place-items-center bg-bg transition-opacity duration-1000 ${done ? 'opacity-0' : ''}`}
    >
      <div className="w-56 text-center">
        <p className="font-display text-2xl uppercase">Apex 400</p>
        <div className="mt-5 h-px w-full bg-line">
          <div className="h-px bg-ink transition-[width] duration-(--duration-fast)" style={{ width: `${done ? 100 : progress}%` }} />
        </div>
        <p className="label mt-3 tabular-nums">{done ? 'Ready' : `Loading ${Math.round(progress)}%`}</p>
      </div>
    </div>
  )
}
