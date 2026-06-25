import type { Recipe, RecipeInput } from '@nicely-cooked/core'
import { RecipeSchema } from '@nicely-cooked/core'
import { and, eq, ilike, lte, sql } from 'drizzle-orm'
import type { db as DbType } from '../db/client.ts'
import { ingredients, recipes, steps } from '../db/schema.ts'
import type { RecipeFilters, RecipeRepository } from './recipe.repository.ts'

type Db = typeof DbType

export class DrizzleRecipeRepository implements RecipeRepository {
  constructor(private db: Db) {}

  async findAll(filters: RecipeFilters = {}): Promise<Recipe[]> {
    const conditions = []

    if (filters.cuisine) {
      conditions.push(ilike(recipes.cuisine, `%${filters.cuisine}%`))
    }
    if (filters.maxTotalMinutes !== undefined) {
      conditions.push(
        lte(
          sql`coalesce(${recipes.prepMinutes}, 0) + coalesce(${recipes.cookMinutes}, 0)`,
          filters.maxTotalMinutes,
        ),
      )
    }

    const rows = await this.db.query.recipes.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      with: { ingredients: true, steps: true },
    })

    let results = rows.map(mapRow)

    // In-memory post-filter for tag/ingredient/search (array fields)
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
    const row = await this.db.query.recipes.findFirst({
      where: eq(recipes.id, id),
      with: { ingredients: true, steps: true },
    })
    return row ? mapRow(row) : null
  }

  async create(input: RecipeInput): Promise<Recipe> {
    const now = new Date()
    const [recipe] = await this.db
      .insert(recipes)
      .values({
        title: input.title,
        servings: input.servings,
        difficulty: input.difficulty,
        cuisine: input.cuisine,
        tags: input.tags ?? [],
        prepMinutes: input.prepMinutes,
        cookMinutes: input.cookMinutes,
        notes: input.notes,
        favorite: input.favorite ?? false,
        rating: input.rating,
        photoIds: input.photoIds ?? [],
        createdAt: now,
        updatedAt: now,
      })
      .returning()

    if (!recipe) throw new Error('Insert failed')

    if (input.ingredients.length > 0) {
      await this.db.insert(ingredients).values(
        input.ingredients.map((ing, i) => ({
          recipeId: recipe.id,
          quantity: ing.quantity,
          unit: ing.unit,
          name: ing.name,
          note: ing.note,
          sortOrder: i,
        })),
      )
    }

    if (input.steps.length > 0) {
      await this.db.insert(steps).values(
        input.steps.map((step, i) => ({
          recipeId: recipe.id,
          instruction: step.instruction,
          photoRef: step.photoRef,
          sortOrder: i,
        })),
      )
    }

    const created = await this.findById(recipe.id)
    if (!created) throw new Error('Failed to fetch created recipe')
    return created
  }

  async update(id: string, input: Partial<RecipeInput>): Promise<Recipe | null> {
    const existing = await this.findById(id)
    if (!existing) return null

    await this.db
      .update(recipes)
      .set({
        ...(input.title !== undefined && { title: input.title }),
        ...(input.servings !== undefined && { servings: input.servings }),
        ...(input.difficulty !== undefined && { difficulty: input.difficulty }),
        ...(input.cuisine !== undefined && { cuisine: input.cuisine }),
        ...(input.tags !== undefined && { tags: input.tags }),
        ...(input.prepMinutes !== undefined && { prepMinutes: input.prepMinutes }),
        ...(input.cookMinutes !== undefined && { cookMinutes: input.cookMinutes }),
        ...(input.notes !== undefined && { notes: input.notes }),
        ...(input.favorite !== undefined && { favorite: input.favorite }),
        ...(input.rating !== undefined && { rating: input.rating }),
        ...(input.photoIds !== undefined && { photoIds: input.photoIds }),
        updatedAt: new Date(),
      })
      .where(eq(recipes.id, id))

    if (input.ingredients !== undefined) {
      await this.db.delete(ingredients).where(eq(ingredients.recipeId, id))
      if (input.ingredients.length > 0) {
        await this.db.insert(ingredients).values(
          input.ingredients.map((ing, i) => ({
            recipeId: id,
            quantity: ing.quantity,
            unit: ing.unit,
            name: ing.name,
            note: ing.note,
            sortOrder: i,
          })),
        )
      }
    }

    if (input.steps !== undefined) {
      await this.db.delete(steps).where(eq(steps.recipeId, id))
      if (input.steps.length > 0) {
        await this.db.insert(steps).values(
          input.steps.map((step, i) => ({
            recipeId: id,
            instruction: step.instruction,
            photoRef: step.photoRef,
            sortOrder: i,
          })),
        )
      }
    }

    return this.findById(id)
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(recipes).where(eq(recipes.id, id)).returning()
    return result.length > 0
  }

  async patch(
    id: string,
    patch: Pick<Partial<Recipe>, 'favorite' | 'rating' | 'notes'>,
  ): Promise<Recipe | null> {
    const existing = await this.findById(id)
    if (!existing) return null

    await this.db
      .update(recipes)
      .set({
        ...(patch.favorite !== undefined && { favorite: patch.favorite }),
        ...(patch.rating !== undefined && { rating: patch.rating }),
        ...(patch.notes !== undefined && { notes: patch.notes }),
        updatedAt: new Date(),
      })
      .where(eq(recipes.id, id))

    return this.findById(id)
  }
}

type RecipeRow = {
  id: string
  title: string
  servings: number
  difficulty: 'easy' | 'medium' | 'hard' | null
  cuisine: string | null
  tags: string[]
  prepMinutes: number | null
  cookMinutes: number | null
  notes: string | null
  favorite: boolean
  rating: number | null
  photoIds: string[]
  createdAt: Date
  updatedAt: Date
  ingredients: { quantity: number; unit: string; name: string; note: string | null; sortOrder: number }[]
  steps: { instruction: string; photoRef: string | null; sortOrder: number }[]
}

const mapRow = (row: RecipeRow): Recipe => {
  const sortedIngredients = [...row.ingredients].sort((a, b) => a.sortOrder - b.sortOrder)
  const sortedSteps = [...row.steps].sort((a, b) => a.sortOrder - b.sortOrder)

  return RecipeSchema.parse({
    id: row.id,
    title: row.title,
    servings: row.servings,
    difficulty: row.difficulty ?? undefined,
    cuisine: row.cuisine ?? undefined,
    tags: row.tags,
    prepMinutes: row.prepMinutes ?? undefined,
    cookMinutes: row.cookMinutes ?? undefined,
    notes: row.notes ?? undefined,
    favorite: row.favorite,
    rating: row.rating ?? undefined,
    photoIds: row.photoIds,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    ingredients: sortedIngredients.map((i) => ({
      quantity: i.quantity,
      unit: i.unit,
      name: i.name,
      note: i.note ?? undefined,
    })),
    steps: sortedSteps.map((s) => ({
      instruction: s.instruction,
      photoRef: s.photoRef ?? undefined,
    })),
  })
}
