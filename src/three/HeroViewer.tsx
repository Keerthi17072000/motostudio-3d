import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef } from 'react'
import type { Group } from 'three'
import { heroScroll } from './heroScroll'
import { MotorcycleModel } from './MotorcycleModel'
import { Studio } from './Studio'
import { ViewerErrorBoundary } from './ViewerErrorBoundary'


function TurnTable() {
  const group = useRef<Group>(null)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    heroScroll.invalidate = invalidate
  }, [invalidate])

  // Scrolling turns the bike from a front three-quarter view to a full side profile.
  useFrame(() => {
    if (group.current) group.current.rotation.y = -0.65 + heroScroll.progress * 1.2
  })

  return (
    <group ref={group}>
      <MotorcycleModel paintId="racing-red" finishId="gloss" />
    </group>
  )
}

export default function HeroViewer() {
  return (
    <ViewerErrorBoundary>
      <Canvas frameloop="demand" dpr={[1, 1.75]} camera={{ position: [3.6, 1.05, 0], fov: 30 }} aria-hidden>
        <Suspense fallback={null}>
          <Studio />
          <TurnTable />
        </Suspense>
        <CameraTarget />
      </Canvas>
    </ViewerErrorBoundary>
  )
}

function CameraTarget() {
  const camera = useThree((s) => s.camera)
  useEffect(() => camera.lookAt(0, 0.5, 0), [camera])
  return null
}
