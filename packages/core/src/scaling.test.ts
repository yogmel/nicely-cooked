import { describe, expect, it } from 'vitest'
import { scaleIngredient, scaleRecipe } from './scaling.ts'
import type { Recipe } from './schemas/recipe.ts'

const NOW = new Date().toISOString()

const makeRecipe = (overrides: Partial<Recipe> = {}): Recipe => ({
  id: '00000000-0000-0000-0000-000000000001',
  title: 'Test Recipe',
  servings: 4,
  ingredients: [
    { quantity: 200, unit: 'g', name: 'flour' },
    { quantity: 2, unit: 'each', name: 'eggs' },
  ],
  steps: [{ instruction: 'Mix everything' }],
  tags: [],
  favorite: false,
  photoIds: [],
  createdAt: NOW,
  updatedAt: NOW,
  ...overrides,
})

describe('scaleIngredient', () => {
  it('doubles quantity when servings double', () => {
    const result = scaleIngredient({ quantity: 100, unit: 'g', name: 'flour' }, 2, 4)
    expect(result.quantity).toBe(200)
  })

  it('halves quantity when servings halve', () => {
    const result = scaleIngredient({ quantity: 200, unit: 'g', name: 'flour' }, 4, 2)
    expect(result.quantity).toBe(100)
  })

  it('throws on non-positive fromServings', () => {
    expect(() => scaleIngredient({ quantity: 1, unit: 'g', name: 'x' }, 0, 2)).toThrow()
  })

  it('preserves other ingredient fields', () => {
    const ing = { quantity: 1, unit: 'tsp' as const, name: 'salt', note: 'fine' }
    const result = scaleIngredient(ing, 1, 3)
    expect(result.note).toBe('fine')
    expect(result.name).toBe('salt')
  })
})

describe('scaleRecipe', () => {
  it('scales all ingredient quantities proportionally', () => {
    const recipe = makeRecipe()
    const scaled = scaleRecipe(recipe, 8)
    expect(scaled.ingredients[0]?.quantity).toBe(400)
    expect(scaled.ingredients[1]?.quantity).toBe(4)
  })

  it('updates the servings count', () => {
    const recipe = makeRecipe()
    const scaled = scaleRecipe(recipe, 2)
    expect(scaled.servings).toBe(2)
  })

  it('does not mutate the original recipe', () => {
    const recipe = makeRecipe()
    scaleRecipe(recipe, 8)
    expect(recipe.servings).toBe(4)
    expect(recipe.ingredients[0]?.quantity).toBe(200)
  })

  it('throws on non-positive targetServings', () => {
    expect(() => scaleRecipe(makeRecipe(), 0)).toThrow()
  })
})
