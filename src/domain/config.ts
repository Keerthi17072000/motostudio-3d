import { accessories, finishes, motorcycle, paints, type FinishId, type PaintId } from '../data/catalog'

export interface Config {
  modelId: string
  paintId: PaintId
  finishId: FinishId
  accessoryIds: string[]
}

export const defaultConfig: Config = {
  modelId: motorcycle.id,
  paintId: 'racing-red',
  finishId: 'gloss',
  accessoryIds: [],
}

/**
 * Turns anything (localStorage JSON, a share link) into a valid Config.
 * Unknown paints/finishes fall back to defaults; unknown, incompatible and duplicate accessories are dropped.
 * `valid` is false when anything had to be corrected, so the UI can tell the user.
 */
export function validateConfig(input: unknown): { config: Config; valid: boolean } {
  const raw = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>
  let valid = typeof input === 'object' && input !== null

  const paintId = paints.some((p) => p.id === raw.paintId) ? (raw.paintId as PaintId) : defaultConfig.paintId
  const finishId = finishes.some((f) => f.id === raw.finishId) ? (raw.finishId as FinishId) : defaultConfig.finishId
  if (paintId !== raw.paintId || finishId !== raw.finishId || raw.modelId !== motorcycle.id) valid = false

  const ids = Array.isArray(raw.accessoryIds) ? raw.accessoryIds : []
  const accessoryIds = [
    ...new Set(
      ids.filter((id): id is string =>
        accessories.some((a) => a.id === id && a.compatibleWith.includes(motorcycle.id)),
      ),
    ),
  ]
  if (!Array.isArray(raw.accessoryIds) || accessoryIds.length !== ids.length) valid = false

  return { config: { modelId: motorcycle.id, paintId, finishId, accessoryIds }, valid }
}
