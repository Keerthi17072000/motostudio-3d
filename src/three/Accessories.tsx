import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import {
  CatmullRomCurve3,
  DoubleSide,
  MathUtils,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  TubeGeometry,
  Vector3,
  type Group,
} from 'three'
import { ParametricGeometry } from 'three/examples/jsm/geometries/ParametricGeometry.js'
import { prefersReducedMotion } from '../lib/gsap'

/*
  The four accessories, modelled in code for the Apex 400 and placed in stage metres
  (the bike is 2.1 m long, wheels on y = 0, front towards -z). Positions were measured from the bike model.
  They use the same physically based materials as the bike, so the studio lights reflect off them the same way.
*/

// Satin graphite powder coat: dark, but the clear top coat still catches the softboxes so the bars read against the engine.
const powderCoat = new MeshPhysicalMaterial({ color: '#2b2d31', roughness: 0.34, metalness: 0.75, clearcoat: 0.8, clearcoatRoughness: 0.18 })
const machinedAlu = new MeshStandardMaterial({ color: '#c4c7cc', roughness: 0.22, metalness: 1 })
const anodisedBlack = new MeshStandardMaterial({ color: '#17181b', roughness: 0.34, metalness: 0.85 })
const rubber = new MeshStandardMaterial({ color: '#0a0a0a', roughness: 0.92, metalness: 0 })
const mirrorGlass = new MeshStandardMaterial({ color: '#f2f4f7', roughness: 0.02, metalness: 1 })
// Tinted polycarbonate: light passes through (transmission) and bends slightly (ior), like a real screen.
const tintedScreen = new MeshPhysicalMaterial({
  color: '#6f7a86',
  roughness: 0.05,
  metalness: 0,
  transmission: 0.92,
  thickness: 0.004,
  ior: 1.58,
  clearcoat: 1,
  clearcoatRoughness: 0.02,
  side: DoubleSide,
})

const tube = (points: [number, number, number][], radius: number) =>
  new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), 64, radius, 14)

/** Grows the accessory out of its mount point when it is added and shrinks it back when removed. */
function Mount({ on, at, children }: { on: boolean; at: [number, number, number]; children: ReactNode }) {
  const ref = useRef<Group>(null)
  const k = useRef(on ? 1 : 0)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(invalidate, [on, invalidate])
  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    const target = on ? 1 : 0
    k.current = prefersReducedMotion() ? target : MathUtils.damp(k.current, target, 7, Math.min(dt, 0.1))
    if (Math.abs(k.current - target) < 0.003) k.current = target
    else invalidate()
    g.visible = k.current > 0
    g.scale.setScalar(Math.max(k.current, 1e-4))
  })
  return (
    <group position={at}>
      <group ref={ref} visible={on}>
        <group position={[-at[0], -at[1], -at[2]]}>{children}</group>
      </group>
    </group>
  )
}

function Windshield() {
  const screen = useMemo(
    () =>
      new ParametricGeometry(
        (u, v, target) => {
          const across = u * 2 - 1
          // Narrows towards the top and rounds off over the last 15% of its height.
          const halfWidth = 0.155 * (1 - 0.3 * v) * Math.sqrt(Math.max(0, 1 - v ** 8))
          const y = 0.99 + v * 0.22
          // Leans back as it rises, curls forward at the lip and wraps around the rider at the edges.
          const z = -0.655 + 0.17 * v - 0.06 * v * v + 0.075 * across * across * (1 - 0.3 * v)
          target.set(across * halfWidth, y, z)
        },
        32,
        24,
      ),
    [],
  )
  return (
    <group>
      <mesh geometry={screen} material={tintedScreen} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.075, 1.06, -0.59]} rotation={[Math.PI / 2 - 0.25, 0, 0]} material={anodisedBlack} castShadow>
          <cylinderGeometry args={[0.007, 0.007, 0.085, 12]} />
        </mesh>
      ))}
    </group>
  )
}

function EngineGuard() {
  const bars = useMemo(
    () =>
      [-1, 1].map((s) =>
        tube(
          [
            [s * 0.19, 0.745, -0.16],
            [s * 0.29, 0.7, -0.27],
            [s * 0.335, 0.55, -0.33],
            [s * 0.33, 0.38, -0.31],
            [s * 0.285, 0.29, -0.2],
            [s * 0.21, 0.27, -0.1],
          ],
          0.0115,
        ),
      ),
    [],
  )
  return (
    <group>
      {bars.map((g, i) => (
        <mesh key={i} geometry={g} material={powderCoat} castShadow receiveShadow />
      ))}
      {/* Rubber slider pucks at the widest point take the scrape in a tip-over. */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.346, 0.5, -0.33]} rotation={[0, 0, Math.PI / 2]} material={rubber} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.026, 20]} />
        </mesh>
      ))}
    </group>
  )
}

function LuggageRack() {
  const frame = useMemo(() => {
    const y = 0.995
    const loop = tube(
      [
        [-0.1, y, 0.62],
        [-0.105, y, 0.86],
        [-0.06, y, 0.925],
        [0.06, y, 0.925],
        [0.105, y, 0.86],
        [0.1, y, 0.62],
      ],
      0.009,
    )
    const struts = [-1, 1].flatMap((s) => [
      tube([[s * 0.1, y, 0.62], [s * 0.125, 0.92, 0.55], [s * 0.14, 0.83, 0.48]], 0.009),
      tube([[s * 0.104, y, 0.82], [s * 0.125, 0.93, 0.79], [s * 0.13, 0.88, 0.76]], 0.008),
    ])
    return [loop, ...struts]
  }, [])
  return (
    <group>
      {frame.map((g, i) => (
        <mesh key={i} geometry={g} material={machinedAlu} castShadow receiveShadow />
      ))}
      {/* Top-box plate with three slats. */}
      {[-0.05, 0, 0.05].map((x) => (
        <mesh key={x} position={[x, 0.997, 0.77]} material={anodisedBlack} castShadow receiveShadow>
          <boxGeometry args={[0.028, 0.008, 0.28]} />
        </mesh>
      ))}
    </group>
  )
}

function BarEndMirror({ side }: { side: -1 | 1 }) {
  const stalk = useMemo(
    () => tube([[side * 0.385, 1.119, -0.274], [side * 0.415, 1.112, -0.276], [side * 0.44, 1.1, -0.27]], 0.0075),
    [side],
  )
  return (
    <group>
      {/* Bar-end weight */}
      <mesh position={[side * 0.375, 1.119, -0.274]} rotation={[0, 0, Math.PI / 2]} material={machinedAlu} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 0.024, 24]} />
      </mesh>
      <mesh geometry={stalk} material={machinedAlu} castShadow />
      {/* Round head facing the rider: housing, then the mirror glass on its rear face. */}
      <group position={[side * 0.47, 1.098, -0.262]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={anodisedBlack} castShadow>
          <cylinderGeometry args={[0.046, 0.042, 0.016, 40]} />
        </mesh>
        <mesh position={[0, 0, 0.0085]} material={mirrorGlass}>
          <circleGeometry args={[0.04, 40]} />
        </mesh>
      </group>
    </group>
  )
}

const MODELS: Record<string, { at: [number, number, number]; model: () => ReactNode }[]> = {
  windshield: [{ at: [0, 1.0, -0.63], model: () => <Windshield /> }],
  'engine-guard': [{ at: [0, 0.5, -0.25], model: () => <EngineGuard /> }],
  'luggage-rack': [{ at: [0, 0.9, 0.6], model: () => <LuggageRack /> }],
  'bar-end-mirrors': [
    { at: [-0.366, 1.119, -0.274], model: () => <BarEndMirror side={-1} /> },
    { at: [0.366, 1.119, -0.274], model: () => <BarEndMirror side={1} /> },
  ],
}

/** Every modelled accessory stays mounted; `ids` decides which are shown, so adding one animates in instead of loading. */
export function Accessories({ ids }: { ids: readonly string[] }) {
  return (
    <>
      {Object.entries(MODELS).flatMap(([id, parts]) =>
        parts.map((p, i) => (
          <Mount key={`${id}-${i}`} on={ids.includes(id)} at={p.at}>
            {p.model()}
          </Mount>
        )),
      )}
    </>
  )
}
