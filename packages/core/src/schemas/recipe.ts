import { z } from 'zod'
import { UnitSchema } from '../units.ts'

export const IngredientSchema = z.object({
  quantity: z.number().positive(),
  unit: UnitSchema,
  name: z.string().min(1),
  note: z.string().optional(),
})
export type Ingredient = z.infer<typeof IngredientSchema>

export const StepSchema = z.object({
  instruction: z.string().min(1),
  photoRef: z.string().optional(),
})
export type Step = z.infer<typeof StepSchema>

export const DifficultySchema = z.enum(['easy', 'medium', 'hard'])
export type Difficulty = z.infer<typeof DifficultySchema>

export const RecipeSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  servings: z.number().int().positive(),
  ingredients: z.array(IngredientSchema),
  steps: z.array(StepSchema),
  difficulty: DifficultySchema.optional(),
  tags: z.array(z.string()).default([]),
  cuisine: z.string().optional(),
  prepMinutes: z.number().int().nonnegative().optional(),
  cookMinutes: z.number().int().nonnegative().optional(),
  notes: z.string().optional(),
  favorite: z.boolean().default(false),
  rating: z.number().min(0).max(5).optional(),
  photoIds: z.array(z.string()).default([]),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})
export type Recipe = z.infer<typeof RecipeSchema>

export const RecipeInputSchema = RecipeSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).partial({
  favorite: true,
  tags: true,
  photoIds: true,
})
export type RecipeInput = z.infer<typeof RecipeInputSchema>
