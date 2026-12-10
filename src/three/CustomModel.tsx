import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Box3, Vector3, type Object3D } from 'three'
import { tuneForRealism } from './realism'

/** Largest side of any uploaded object, in metres, so the camera shots built for the bike still frame it. */
const TARGET_SIZE = 1.9

export function CustomModel({ scene, name }: { scene: Object3D; name: string }) {
  const invalidate = useThree((s) => s.invalidate)
  const { scale, offset } = useMemo(() => {
    tuneForRealism(scene) // shadows on; the name-based material fixes simply don't match an unknown model
    const box = new Box3().setFromObject(scene, true)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    const s = TARGET_SIZE / Math.max(size.x, size.y, size.z, 1e-6)
    return { scale: s, offset: [-center.x * s, -box.min.y * s, -center.z * s] as const }
  }, [scene])

  useEffect(() => {
    const el = document.querySelector<HTMLElement>('[data-viewer]')
    if (el) el.dataset.model = `custom:${name}`
    invalidate()
    return () => {
      if (el) delete el.dataset.model
    }
  }, [name, invalidate])

  return (
    <group position={offset} scale={scale}>
      <primitive object={scene} />
    </group>
  )
}
