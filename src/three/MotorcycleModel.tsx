import { useGLTF } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Box3, Vector3 } from 'three'
import { finishById, paintById, type FinishId, type PaintId } from '../data/catalog'
import { apex400Manifest } from './apex400.manifest'
import { modelUrl } from './modelUrl'
import { applyPaint, findPaintMaterials } from './paintController'
import { tuneForRealism } from './realism'


interface Props {
  paintId: PaintId
  finishId: FinishId
  /** Called with the paint material's actual colour after each change (used by automated tests). */
  onPainted?: (summary: string) => void
}

export function MotorcycleModel({ paintId, finishId, onPainted }: Props) {
  // useGLTF suspends until the file is loaded and caches it, so the landing hero and the configurator share one copy.
  const { scene } = useGLTF(modelUrl)
  const invalidate = useThree((s) => s.invalidate)

  // Scale the model to ~2.1 m long and stand it on the ground at the origin. Runs once per loaded file.
  const { scale, offset, paintMaterials } = useMemo(() => {
    tuneForRealism(scene)
    // `true` = measure real vertices. The fast mode measures rotated node boxes and is ~40% too big here.
    const box = new Box3().setFromObject(scene, true)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    const s = apex400Manifest.targetLength / size.z
    return {
      scale: s,
      offset: [-center.x * s, -box.min.y * s, -center.z * s] as const,
      paintMaterials: findPaintMaterials(scene, apex400Manifest.paintMaterials),
    }
  }, [scene])

  // When the store's paint or finish changes, update the shared paint materials in place: no reload, no new model.
  useEffect(() => {
    applyPaint(paintMaterials, paintById(paintId), finishById(finishId))
    onPainted?.(`${paintId}/${finishId}/${paintMaterials[0]?.color.getHexString() ?? 'none'}`)
    invalidate()
  }, [paintMaterials, paintId, finishId, onPainted, invalidate])

  return (
    <group position={offset} scale={scale}>
      <primitive object={scene} />
    </group>
  )
}
