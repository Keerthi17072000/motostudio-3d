import { accessories, finishes, paints } from '../data/catalog'
import { validateConfig, type Config } from './config'

// A share code is short and readable: "<paint>.<finish>.<accessory~accessory>", e.g. "midnight-blue.matte.windshield~engine-guard".
export function encodeConfig(config: Config): string {
  return [config.paintId, config.finishId, config.accessoryIds.join('~')].join('.')
}

/** Decodes and validates a share code. Never throws: bad input gives the default build with valid=false. */
export function decodeConfig(code: string | null): { config: Config; valid: boolean } {
  const [paintId, finishId, accessoryPart = '', ...rest] = (code ?? '').slice(0, 300).split('.')
  const known = paints.some((p) => p.id === paintId) && finishes.some((f) => f.id === finishId)
  const accessoryIds = accessoryPart ? accessoryPart.split('~') : []
  const result = validateConfig({ modelId: 'apex-400', paintId, finishId, accessoryIds })
  return { config: result.config, valid: result.valid && known && rest.length === 0 && accessoryIds.every((id) => accessories.some((a) => a.id === id)) }
}

export function shareUrl(config: Config): string {
  const url = new URL(`${import.meta.env.BASE_URL}configure`, window.location.origin)
  url.searchParams.set('build', encodeConfig(config))
  return url.toString()
}
