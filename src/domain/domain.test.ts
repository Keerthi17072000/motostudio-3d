import { beforeEach, describe, expect, it } from 'vitest'
import { accessories, motorcycle } from '../data/catalog'
import { defaultConfig, validateConfig } from './config'
import { calculatePrice } from './pricing'
import { decodeConfig, encodeConfig } from './share'
import { deleteBuild, loadSavedBuilds, saveBuild } from './storage'

describe('calculatePrice', () => {
  it('is the base price for the default build', () => {
    expect(calculatePrice(defaultConfig).total).toBe(motorcycle.basePrice)
  })

  it('adds paint, finish, accessories and installation', () => {
    const p = calculatePrice({ ...defaultConfig, paintId: 'midnight-blue', finishId: 'metallic', accessoryIds: ['windshield', 'engine-guard'] })
    expect(p.paintUpgrade).toBe(250)
    expect(p.finishUpgrade).toBe(450)
    expect(p.accessoriesTotal).toBe(189 + 229)
    expect(p.installationTotal).toBe(45 + 60)
    expect(p.total).toBe(7490 + 250 + 450 + 418 + 105)
  })
})

describe('validateConfig', () => {
  it('keeps a valid config', () => {
    expect(validateConfig({ ...defaultConfig, accessoryIds: ['windshield'] })).toEqual({
      config: { ...defaultConfig, accessoryIds: ['windshield'] },
      valid: true,
    })
  })

  it('repairs unknown values, duplicates and garbage', () => {
    const r = validateConfig({ modelId: 'apex-400', paintId: 'pink', finishId: 'gloss', accessoryIds: ['windshield', 'windshield', 'jetpack'] })
    expect(r.config).toEqual({ ...defaultConfig, accessoryIds: ['windshield'] })
    expect(r.valid).toBe(false)
    expect(validateConfig(null)).toEqual({ config: defaultConfig, valid: false })
    expect(validateConfig('x').config).toEqual(defaultConfig)
  })
})

describe('share codes', () => {
  it('round-trips every accessory', () => {
    const config = { ...defaultConfig, paintId: 'desert-sand' as const, finishId: 'matte' as const, accessoryIds: accessories.map((a) => a.id) }
    expect(decodeConfig(encodeConfig(config))).toEqual({ config, valid: true })
  })

  it('handles empty, unknown and malformed codes safely', () => {
    expect(decodeConfig(null)).toEqual({ config: defaultConfig, valid: false })
    expect(decodeConfig('racing-red.gloss.')).toEqual({ config: defaultConfig, valid: true })
    expect(decodeConfig('racing-red.shiny.windshield').valid).toBe(false)
    expect(decodeConfig('<script>.x.y.z').config).toEqual(defaultConfig)
  })
})

describe('saved builds', () => {
  beforeEach(() => {
    const data = new Map<string, string>()
    globalThis.localStorage = {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    } as Storage
  })

  it('saves newest first, restores validated configs and deletes', () => {
    saveBuild(defaultConfig)
    const list = saveBuild({ ...defaultConfig, paintId: 'arctic-white' })!
    expect(list.map((b) => b.config.paintId)).toEqual(['arctic-white', 'racing-red'])
    expect(loadSavedBuilds()).toEqual(list)
    expect(deleteBuild(list[0].id).map((b) => b.config.paintId)).toEqual(['racing-red'])
  })

  it('survives corrupted storage', () => {
    localStorage.setItem('motostudio:saved-builds:v1', '{not json')
    expect(loadSavedBuilds()).toEqual([])
    localStorage.setItem('motostudio:saved-builds:v1', JSON.stringify([{ id: 'a', savedAt: 'x', config: { paintId: 'pink' } }]))
    expect(loadSavedBuilds()[0].config).toEqual(defaultConfig)
  })
})
