import { describe, expect, it } from 'vitest'
import { scaleIngredient } from './scaling.ts'

describe('scaleIngredient', () => {
  it('doubles quantity when servings double', () => {
    const result = scaleIngredient({ quantity: 100, unit: 'g', name: 'flour' }, 2, 4)
    expect(result.quantity).toBe(200)
  })

  it('throws on non-positive fromServings', () => {
    expect(() => scaleIngredient({ quantity: 1, unit: 'g', name: 'x' }, 0, 2)).toThrow()
  })
})
