import { Environment, Lightformer, MeshReflectorMaterial, useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, N8AO, Noise, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { Suspense, useEffect, useRef, useState } from 'react'
import { MathUtils, type PerspectiveCamera, Vector3 } from 'three'
import { prefersReducedMotion } from '../lib/gsap'
import { useConfigStore } from '../store/useConfigStore'
import { useCustomModel } from '../store/useCustomModel'
import { useStageFocus } from '../store/useStageFocus'
import { CustomModel } from './CustomModel'
import { modelUrl } from './modelUrl'
import { accessories } from '../data/catalog'
import { Accessories } from './Accessories'
import { MotorcycleModel } from './MotorcycleModel'
import { accessoryShots, blendShots, shots, type ShotName } from './shots'
import { Loader } from './Loader'
import { ViewerErrorBoundary } from './ViewerErrorBoundary'

useGLTF.preload(modelUrl)

const BG = '#0b0a09'

/** Atelier lighting: long overhead softboxes for the paint reflections, a warm key, a copper rim and a low amber kicker. */
function Lighting() {
  return (
    <>
      <Environment resolution={512} frames={1} environmentIntensity={0.95}>
        <Lightformer form="rect" intensity={4} color="#fff4e8" position={[0, 4.5, 0]} rotation-x={Math.PI / 2} scale={[1.4, 9, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[0, 4.5, -2.5]} rotation-x={Math.PI / 2} scale={[0.4, 9, 1]} />
        <Lightformer form="rect" intensity={2.6} color="#ffe9d2" position={[6, 1.6, -1]} rotation-y={-Math.PI / 2} scale={[9, 0.6, 1]} />
        <Lightformer form="rect" intensity={2} color="#ffb47a" position={[-6, 1.2, 2]} rotation-y={Math.PI / 2} scale={[9, 0.5, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#e3a066" position={[0, 0.3, -6]} scale={[10, 0.25, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#fff1e2" position={[0, 2, -7]} scale={3} />
      </Environment>
      <spotLight
        position={[2.5, 6, -2.5]}
        angle={0.42}
        penumbra={1}
        intensity={95}
        color="#fff0de"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0001}
        shadow-normalBias={0.02}
      />
      <spotLight position={[-1.5, 3.2, 5]} angle={0.38} penumbra={1} intensity={50} color="#ffa864" />
      <pointLight position={[1.2, 0.25, -2.2]} intensity={2} distance={4} color="#e3a066" />
      <ambientLight intensity={0.05} />
    </>
  )
}

/** Wet-concrete floor: blurred real reflections of the bike, fading into the fog so the stage has no edge. */
function Floor({ mobile }: { mobile: boolean }) {
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <MeshReflectorMaterial
        resolution={mobile ? 512 : 1024}
        blur={[500, 120]}
        mixBlur={1}
        mixStrength={2.2}
        mixContrast={1}
        mirror={0.6}
        depthScale={1.1}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.3}
        roughness={0.85}
        metalness={0.5}
        color="#0e0c0a"
      />
    </mesh>
  )
}

const goal = { position: new Vector3(), target: new Vector3(), fov: 30, shiftX: 0, shiftY: 0 }
const from = new Vector3()
const to = new Vector3()

/** Flies the camera between section shots as the page scrolls. Rendering is on demand: scrolling asks for frames. */
function ScrollRig() {
  const invalidate = useThree((s) => s.invalidate)
  const size = useThree((s) => s.size)
  const look = useRef(new Vector3(0, 0.6, 0))
  const shift = useRef({ x: 0, y: 0 })
  const reduceMotion = useRef(prefersReducedMotion())

  useEffect(() => {
    let focusedAt = 0
    const unsubscribe = useStageFocus.subscribe((s) => {
      focusedAt = window.scrollY
      if (s.focus) invalidate()
    })
    const onScroll = () => {
      const { focus, setFocus } = useStageFocus.getState()
      if (focus && Math.abs(window.scrollY - focusedAt) > 160) setFocus(null)
      invalidate()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      unsubscribe()
      window.removeEventListener('scroll', onScroll)
    }
  }, [invalidate])

  useFrame((state, rawDelta) => {
    const camera = state.camera as PerspectiveCamera
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-shot]'))
    const mid = window.innerHeight / 2
    const { from: a, to: b, t } = blendShots(sections.map((el) => {
      const r = el.getBoundingClientRect()
      return r.top + r.height / 2 - mid
    }))
    // An accessory close-up replaces the scroll shot until the page scrolls on.
    const close = accessoryShots[useStageFocus.getState().focus ?? '']
    const shotA = close ?? shots[(sections[a]?.dataset.shot ?? 'hero') as ShotName]
    const shotB = close ?? shots[(sections[b]?.dataset.shot ?? 'hero') as ShotName]
    const portrait = size.width / size.height < 1
    // Portrait screens are narrow: pull the camera back so the whole bike still fits.
    const pullBack = Math.min(2.3, Math.max(1, 1.25 / (size.width / size.height)))

    from.fromArray(shotA.position).sub(to.fromArray(shotA.target)).multiplyScalar(pullBack).add(to)
    goal.position.copy(from)
    from.fromArray(shotB.position).sub(to.fromArray(shotB.target)).multiplyScalar(pullBack).add(to)
    goal.position.lerp(from, t)
    goal.target.fromArray(shotA.target).lerp(to.fromArray(shotB.target), t)
    goal.fov = MathUtils.lerp(shotA.fov, shotB.fov, t)
    const sA = portrait ? shotA.shiftPortrait : shotA.shift
    const sB = portrait ? shotB.shiftPortrait : shotB.shift
    goal.shiftX = MathUtils.lerp(sA[0], sB[0], t)
    goal.shiftY = MathUtils.lerp(sA[1], sB[1], t)

    // Damping gives the camera weight, like a dolly. A long pause between frames is clamped so it doesn't jump.
    const delta = Math.min(rawDelta, 0.1)
    const k = reduceMotion.current ? 1 : 1 - Math.exp(-2.6 * delta)
    camera.position.lerp(goal.position, k)
    look.current.lerp(goal.target, k)
    camera.fov += (goal.fov - camera.fov) * k
    shift.current.x += (goal.shiftX - shift.current.x) * k
    shift.current.y += (goal.shiftY - shift.current.y) * k
    camera.lookAt(look.current)
    // A lens shift (view offset) moves the bike sideways on screen without turning the camera away from it.
    camera.setViewOffset(size.width, size.height, -shift.current.x * size.width, shift.current.y * size.height, size.width, size.height)
    camera.updateProjectionMatrix()

    const moving = camera.position.distanceToSquared(goal.position) > 1e-6 || Math.abs(goal.fov - camera.fov) > 0.01 ||
      Math.abs(goal.shiftX - shift.current.x) + Math.abs(goal.shiftY - shift.current.y) > 1e-4
    if (moving) invalidate()
  })
  return null
}

function Bike({ onReady }: { onReady: () => void }) {
  const paintId = useConfigStore((s) => s.config.paintId)
  const finishId = useConfigStore((s) => s.config.finishId)
  const accessoryIds = useConfigStore((s) => s.config.accessoryIds)
  useEffect(onReady, [onReady])
  // Tests read which accessories are on the stage from data-accessories.
  useEffect(() => {
    const el = document.querySelector<HTMLElement>('[data-viewer]')
    if (el) el.dataset.accessories = accessoryIds.filter((id) => accessories.some((a) => a.id === id && a.modelled)).join(' ')
  }, [accessoryIds])
  return (
    <>
      <MotorcycleModel paintId={paintId} finishId={finishId} onPainted={markPainted} />
      <Accessories ids={accessoryIds} />
    </>
  )
}

// Writes the applied paint onto the wrapper as data-paint, so tests can check the real material, not just the UI.
const markPainted = (summary: string) => {
  const el = document.querySelector<HTMLElement>('[data-viewer]')
  if (el) el.dataset.paint = summary
}

/** The one 3D scene behind the whole page. Sections in front of it mark which camera shot they want with data-shot. */
export default function Stage() {
  const [ready, setReady] = useState(false)
  const custom = useCustomModel((s) => s.model)
  const mobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  return (
    <div data-viewer className="fixed inset-0 z-0">
      <ViewerErrorBoundary>
        <Canvas
          flat
          shadows
          frameloop="demand"
          dpr={[1, mobile ? 1.5 : 1.75]}
          camera={{ position: [9, 2.2, -9], fov: 30, near: 0.1, far: 60 }}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          aria-hidden
        >
          <color attach="background" args={[BG]} />
          <fog attach="fog" args={[BG, 8, 20]} />
          <Lighting />
          <Suspense fallback={null}>
            {custom ? <CustomModel key={custom.scene.uuid} scene={custom.scene} name={custom.name} /> : <Bike onReady={() => setReady(true)} />}
          </Suspense>
          <Floor mobile={mobile} />
          <ScrollRig />
          <EffectComposer multisampling={mobile ? 0 : 4}>
            <N8AO halfRes aoRadius={0.5} distanceFalloff={0.6} intensity={2.4} quality={mobile ? 'performance' : 'medium'} />
            <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.7} />
            <ToneMapping mode={ToneMappingMode.AGX} />
            <Vignette offset={0.22} darkness={0.78} />
            <Noise opacity={0.02} />
          </EffectComposer>
        </Canvas>
        <Loader done={ready || custom !== null} />
      </ViewerErrorBoundary>
    </div>
  )
}
