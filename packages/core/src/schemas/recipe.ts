import { z } from 'zod'

/**
 * Zod schemas are the single source of truth — types are derived, never
 * hand-written in parallel (§1.2). This is a v1 starter; extend as features land.
 */

export const IngredientSchema = z.object({
  quantity: z.number().positive(),
  unit: z.string().min(1),
  name: z.string().min(1),
})
export type Ingredient = z.infer<typeof IngredientSchema>

export const RecipeSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  servings: z.number().int().positive(),
  ingredients: z.array(IngredientSchema),
  steps: z.array(z.string().min(1)),
  prepMinutes: z.number().int().nonnegative().optional(),
  cookMinutes: z.number().int().nonnegative().optional(),
  tags: z.array(z.string()).default([]),
  cuisine: z.string().optional(),
})
export type Recipe = z.infer<typeof RecipeSchema>
