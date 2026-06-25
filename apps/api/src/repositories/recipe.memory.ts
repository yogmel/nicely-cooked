import type { Recipe, RecipeInput } from '@nicely-cooked/core'
import { randomUUID } from 'node:crypto'
import type { RecipeFilters, RecipeRepository } from './recipe.repository.ts'

export class InMemoryRecipeRepository implements RecipeRepository {
  private recipes: Map<string, Recipe> = new Map()

  async findAll(filters: RecipeFilters = {}): Promise<Recipe[]> {
    let results = Array.from(this.recipes.values())

    if (filters.ingredient) {
      const term = filters.ingredient.toLowerCase()
      results = results.filter((r) =>
        r.ingredients.some((i) => i.name.toLowerCase().includes(term)),
      )
    }
    if (filters.tag) {
      const term = filters.tag.toLowerCase()
      results = results.filter((r) => r.tags.some((t) => t.toLowerCase().includes(term)))
    }
    if (filters.cuisine) {
      const term = filters.cuisine.toLowerCase()
      results = results.filter((r) => r.cuisine?.toLowerCase().includes(term))
    }
    if (filters.maxTotalMinutes !== undefined) {
      results = results.filter((r) => {
        const total = (r.prepMinutes ?? 0) + (r.cookMinutes ?? 0)
        return total <= (filters.maxTotalMinutes ?? Number.POSITIVE_INFINITY)
      })
    }
    if (filters.search) {
      const term = filters.search.toLowerCase()
      results = results.filter(
        (r) =>
          r.title.toLowerCase().includes(term) ||
          r.ingredients.some((i) => i.name.toLowerCase().includes(term)),
      )
    }

    return results
  }

  async findById(id: string): Promise<Recipe | null> {
    return this.recipes.get(id) ?? null
  }

  async create(input: RecipeInput): Promise<Recipe> {
    const now = new Date().toISOString()
    const recipe: Recipe = {
      id: randomUUID(),
      title: input.title,
      servings: input.servings,
      ingredients: input.ingredients,
      steps: input.steps,
      difficulty: input.difficulty,
      tags: input.tags ?? [],
      cuisine: input.cuisine,
      prepMinutes: input.prepMinutes,
      cookMinutes: input.cookMinutes,
      notes: input.notes,
      favorite: input.favorite ?? false,
      rating: input.rating,
      photoIds: input.photoIds ?? [],
      createdAt: now,
      updatedAt: now,
    }
    this.recipes.set(recipe.id, recipe)
    return recipe
  }

  async update(id: string, input: Partial<RecipeInput>): Promise<Recipe | null> {
    const existing = this.recipes.get(id)
    if (!existing) return null
    const updated: Recipe = {
      ...existing,
      ...input,
      id,
      updatedAt: new Date().toISOString(),
    }
    this.recipes.set(id, updated)
    return updated
  }

  async delete(id: string): Promise<boolean> {
    return this.recipes.delete(id)
  }

  async patch(
    id: string,
    patch: Pick<Partial<Recipe>, 'favorite' | 'rating' | 'notes'>,
  ): Promise<Recipe | null> {
    const existing = this.recipes.get(id)
    if (!existing) return null
    const updated: Recipe = {
      ...existing,
      ...patch,
      updatedAt: new Date().toISOString(),
    }
    this.recipes.set(id, updated)
    return updated
  }
}
