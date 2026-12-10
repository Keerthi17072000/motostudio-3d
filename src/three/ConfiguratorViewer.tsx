import { CameraControls, useGLTF } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef } from 'react'
import { useConfigStore } from '../store/useConfigStore'
import { cameraPresets } from './cameraPresets'
import { LoadingOverlay } from './LoadingOverlay'
import { modelUrl } from './modelUrl'
import { MotorcycleModel } from './MotorcycleModel'
import { Studio } from './Studio'
import { ViewerErrorBoundary } from './ViewerErrorBoundary'

useGLTF.preload(modelUrl)

function Rig() {
  const controls = useRef<CameraControls>(null)
  const preset = useConfigStore((s) => s.cameraPreset)
  const resetToken = useConfigStore((s) => s.viewResetToken)
  // Presets are framed for a landscape view; a narrow or portrait viewer moves the camera back so the bike fits.
  const aspect = useThree((s) => s.size.width / s.size.height)
  const distanceScale = Math.min(2, Math.max(1, 1.2 / aspect))

  // Smoothly fly to the chosen preset. `true` = animate (camera-controls eases it with smoothTime).
  useEffect(() => {
    const { position: p, target: t } = cameraPresets[preset]
    const d = (i: number) => t[i] + (p[i] - t[i]) * distanceScale
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    controls.current?.setLookAt(d(0), d(1), d(2), t[0], t[1], t[2], !reduceMotion)
  }, [preset, resetToken, distanceScale])

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={1.7}
      maxDistance={9}
      minPolarAngle={0.05}
      maxPolarAngle={Math.PI / 2 - 0.04}
      truckSpeed={0}
      smoothTime={0.35}
    />
  )
}

function Bike({ onPainted }: { onPainted: (summary: string) => void }) {
  const paintId = useConfigStore((s) => s.config.paintId)
  const finishId = useConfigStore((s) => s.config.finishId)
  return <MotorcycleModel paintId={paintId} finishId={finishId} onPainted={onPainted} />
}

// Writes the applied paint onto the wrapper as data-paint, so tests can check the real material, not just the UI.
const markPainted = (summary: string) => {
  const el = document.querySelector<HTMLElement>('[data-viewer]')
  if (el) el.dataset.paint = summary
}

export default function ConfiguratorViewer() {
  const start = cameraPresets['three-quarter'].position
  return (
    <ViewerErrorBoundary>
      {/* frameloop="demand": only render when something changes (camera move, paint), which saves battery. */}
      <Canvas
        frameloop="demand"
        dpr={[1, 1.75]}
        camera={{ position: start, fov: 32, near: 0.1, far: 50 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        aria-label="Interactive 3D view of the Apex 400. Drag to rotate, scroll or pinch to zoom."
      >
        <Suspense fallback={null}>
          <Studio />
          <Bike onPainted={markPainted} />
        </Suspense>
        <Rig />
      </Canvas>
      <LoadingOverlay />
    </ViewerErrorBoundary>
  )
}
