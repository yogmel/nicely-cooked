import type { Ingredient, Recipe } from './schemas/recipe.ts'

export const scaleIngredient = (
  ingredient: Ingredient,
  fromServings: number,
  toServings: number,
): Ingredient => {
  if (fromServings <= 0) throw new Error('fromServings must be positive')
  const factor = toServings / fromServings
  return { ...ingredient, quantity: ingredient.quantity * factor }
}

export const scaleRecipe = (recipe: Recipe, targetServings: number): Recipe => {
  if (targetServings <= 0) throw new Error('targetServings must be positive')
  return {
    ...recipe,
    servings: targetServings,
    ingredients: recipe.ingredients.map((ing) =>
      scaleIngredient(ing, recipe.servings, targetServings),
    ),
  }
}
