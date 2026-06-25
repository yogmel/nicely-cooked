import type { Recipe, RecipeInput } from '@nicely-cooked/core'

export interface RecipeFilters {
  ingredient?: string
  tag?: string
  cuisine?: string
  maxTotalMinutes?: number
  search?: string
}

export interface RecipeRepository {
  findAll(filters?: RecipeFilters): Promise<Recipe[]>
  findById(id: string): Promise<Recipe | null>
  create(input: RecipeInput): Promise<Recipe>
  update(id: string, input: Partial<RecipeInput>): Promise<Recipe | null>
  delete(id: string): Promise<boolean>
  patch(id: string, patch: Pick<Partial<Recipe>, 'favorite' | 'rating' | 'notes'>): Promise<Recipe | null>
}
