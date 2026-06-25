import type { Ingredient } from './schemas/recipe.ts'

/**
 * Pure serving-scaling — the kind of framework-free, trivially unit-testable
 * function that lives at the heart of packages/core (§1.3).
 */
export const scaleIngredient = (
  ingredient: Ingredient,
  fromServings: number,
  toServings: number,
): Ingredient => {
  if (fromServings <= 0) throw new Error('fromServings must be positive')
  const factor = toServings / fromServings
  return { ...ingredient, quantity: ingredient.quantity * factor }
}
