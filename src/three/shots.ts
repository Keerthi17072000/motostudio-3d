type Vec3 = [number, number, number]

/** One camera framing. `shift` moves the bike on screen (fraction of the view, +x right, +y up) with a lens shift, not a turn. */
export interface Shot {
  position: Vec3
  target: Vec3
  fov: number
  shift: [number, number]
  /** Used instead of `shift` on portrait screens, where text sits below the bike rather than beside it. */
  shiftPortrait: [number, number]
}

// Metres. The bike stands on y=0, about 2.1 m long, its front pointing to -Z; +X looks at the exhaust side.
export const shots = {
  hero: { position: [3.5, 0.5, -3.3], target: [0, 0.62, -0.1], fov: 28, shift: [0.14, 0.04], shiftPortrait: [0, 0.14] },
  create: { position: [3.6, 1.2, -3.1], target: [0, 0.6, 0], fov: 30, shift: [0.24, 0], shiftPortrait: [0, 0.24] },
  profile: { position: [5.4, 0.85, 0.25], target: [0, 0.55, 0], fov: 25, shift: [-0.17, 0], shiftPortrait: [0, 0.2] },
  tank: { position: [1.55, 1.75, -1.05], target: [0, 0.95, -0.2], fov: 30, shift: [0.2, 0], shiftPortrait: [0, 0.2] },
  engine: { position: [1.75, 0.35, -0.55], target: [0, 0.5, -0.12], fov: 32, shift: [-0.2, 0], shiftPortrait: [0, 0.2] },
  front: { position: [1.3, 0.85, -2.9], target: [0, 0.72, -0.75], fov: 30, shift: [0.26, 0], shiftPortrait: [0, 0.2] },
  rear: { position: [-3.9, 1.45, 4.2], target: [0, 0.5, 0], fov: 28, shift: [0, 0.13], shiftPortrait: [0, 0.24] },
  colour: { position: [3.4, 1.15, -3.0], target: [0, 0.55, 0], fov: 30, shift: [0.25, 0], shiftPortrait: [0, 0.24] },
  accessories: { position: [4.6, 0.95, 0.9], target: [0, 0.55, 0], fov: 28, shift: [-0.25, 0], shiftPortrait: [0, 0.24] },
  build: { position: [-3.0, 1.2, -3.2], target: [0, 0.55, 0], fov: 30, shift: [0.25, 0], shiftPortrait: [0, 0.24] },
} satisfies Record<string, Shot>

export type ShotName = keyof typeof shots

/**
 * Which two shots to blend for the current scroll position.
 * `offsets` = each section's centre minus the viewport centre, in page order (they shrink as you scroll down).
 * The camera sits on a section's shot while its centre is in the middle of the screen, and eases to the next in between.
 */
export function blendShots(offsets: number[]): { from: number; to: number; t: number } {
  if (offsets.length === 0 || offsets[0] >= 0) return { from: 0, to: 0, t: 0 }
  let i = 0
  while (i + 1 < offsets.length && offsets[i + 1] <= 0) i++
  if (i === offsets.length - 1) return { from: i, to: i, t: 0 }
  const raw = -offsets[i] / (offsets[i + 1] - offsets[i])
  return { from: i, to: i + 1, t: raw * raw * (3 - 2 * raw) } // smoothstep: slow out of one shot, slow into the next
}
