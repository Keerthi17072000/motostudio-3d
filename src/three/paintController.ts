import { Material, Mesh, MeshPhysicalMaterial, type Object3D } from 'three'
import type { Finish, Paint } from '../data/catalog'

/**
 * Finds the materials listed in the manifest. Each material is shared by all meshes that use it,
 * so changing it once repaints every painted part, and nothing else.
 */
export function findPaintMaterials(root: Object3D, materialNames: readonly string[]): MeshPhysicalMaterial[] {
  const found = new Map<string, MeshPhysicalMaterial>()
  root.traverse((obj) => {
    if (!(obj instanceof Mesh)) return
    const mats: Material[] = Array.isArray(obj.material) ? obj.material : [obj.material]
    mats.forEach((mat, i) => {
      if (!materialNames.includes(mat.name)) return
      // Gloss/matte/metallic need clearcoat, which only MeshPhysicalMaterial has.
      const physical =
        found.get(mat.uuid) ?? (mat instanceof MeshPhysicalMaterial ? mat : new MeshPhysicalMaterial({ name: mat.name }))
      if (physical !== mat) {
        if (Array.isArray(obj.material)) obj.material[i] = physical
        else obj.material = physical
      }
      found.set(mat.uuid, physical)
    })
  })
  return [...new Set(found.values())]
}

export function applyPaint(materials: MeshPhysicalMaterial[], paint: Paint, finish: Finish) {
  for (const m of materials) {
    m.color.set(paint.hex)
    m.roughness = finish.material.roughness
    m.metalness = finish.material.metalness
    m.clearcoat = finish.material.clearcoat
    m.clearcoatRoughness = finish.material.clearcoatRoughness
  }
}
