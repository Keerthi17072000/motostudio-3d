import { Color, type Material, type Mesh, type MeshStandardMaterial, type Object3D } from 'three'

/**
 * The source model is untextured, so it reads "too clean" under good lighting. These are the physical fixes a
 * product photo shows: nothing is perfectly black, rubber and leather are rough, LEDs glow. Keyed by material name.
 */
const tweaks: Record<string, Partial<Pick<MeshStandardMaterial, 'roughness' | 'metalness' | 'emissiveIntensity'>> & { color?: string; emissive?: string }> = {
  Tires: { roughness: 0.93, color: '#1b1b1b' },
  Black_Rubber: { roughness: 0.88, color: '#1a1a1a' },
  Seat: { roughness: 0.78, metalness: 0, color: '#1c1b1a' },
  Black_Plastic: { roughness: 0.5, color: '#141415' },
  Black_Powder_Coating: { roughness: 0.55, color: '#141415' },
  Black_Dull_Metal: { roughness: 0.6, metalness: 0.6, color: '#1e1e1f' },
  Wheels: { roughness: 0.32, metalness: 0.4, color: '#151516' },
  Brass: { roughness: 0.35, metalness: 1 },
  Electrical: { roughness: 0.7, color: '#101010' },
  SMD_LED: { emissive: '#fff6e8', emissiveIntensity: 7 },
  SMD_LED_Center: { emissive: '#ffffff', emissiveIntensity: 9 },
  Red_Plastic_Shiny: { emissive: '#ff1a0a', emissiveIntensity: 1.6 },
}

const tuned = new WeakSet<Object3D>()

export function tuneForRealism(scene: Object3D) {
  if (tuned.has(scene)) return // the loaded scene is cached and shared, so tune it once
  tuned.add(scene)
  const seen = new Set<Material>()
  scene.traverse((o) => {
    const mesh = o as Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true
    for (const m of [mesh.material].flat()) {
      const mat = m as MeshStandardMaterial
      if (seen.has(mat) || !mat.isMeshStandardMaterial) continue
      seen.add(mat)
      const { color, emissive, ...rest } = tweaks[mat.name] ?? {}
      Object.assign(mat, rest)
      if (color) mat.color.set(color)
      if (emissive) mat.emissive = new Color(emissive)
    }
  })
}
