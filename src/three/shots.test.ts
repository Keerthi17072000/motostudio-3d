import { describe, expect, it } from 'vitest'
import { blendShots } from './shots'

describe('blendShots', () => {
  it('holds the first shot above the first section centre', () => {
    expect(blendShots([200, 900])).toEqual({ from: 0, to: 0, t: 0 })
  })
  it('is halfway between two sections halfway between their centres', () => {
    expect(blendShots([-300, 300])).toEqual({ from: 0, to: 1, t: 0.5 })
  })
  it('eases: a quarter of the way gives less than a quarter of the move', () => {
    const { t } = blendShots([-100, 300])
    expect(t).toBeGreaterThan(0)
    expect(t).toBeLessThan(0.25)
  })
  it('holds the last shot past the last section centre', () => {
    expect(blendShots([-2000, -900, -10])).toEqual({ from: 2, to: 2, t: 0 })
  })
})
