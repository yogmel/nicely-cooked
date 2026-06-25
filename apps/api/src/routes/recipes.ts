import { RecipeInputSchema } from '@nicely-cooked/core'
import { Hono } from 'hono'
import { z } from 'zod'
import type { RecipeRepository } from '../repositories/recipe.repository.ts'

const FilterSchema = z.object({
  ingredient: z.string().optional(),
  tag: z.string().optional(),
  cuisine: z.string().optional(),
  maxTime: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
})

const PatchSchema = z.object({
  favorite: z.boolean().optional(),
  rating: z.number().min(0).max(5).optional(),
  notes: z.string().optional(),
})

export const createRecipeRoutes = (repo: RecipeRepository) => {
  const app = new Hono()

  app.get('/', async (c) => {
    const query = FilterSchema.safeParse(c.req.query())
    if (!query.success) {
      return c.json({ error: 'Invalid query parameters', details: query.error.flatten() }, 400)
    }
    const { maxTime, ...rest } = query.data
    const recipes = await repo.findAll({ ...rest, maxTotalMinutes: maxTime })
    return c.json(recipes)
  })

  app.post('/', async (c) => {
    const body = await c.req.json().catch(() => null)
    if (body === null) return c.json({ error: 'Invalid JSON body' }, 400)

    const parsed = RecipeInputSchema.safeParse(body)
    if (!parsed.success) {
      return c.json({ error: 'Validation error', details: parsed.error.flatten() }, 422)
    }

    const recipe = await repo.create(parsed.data)
    return c.json(recipe, 201)
  })

  app.get('/:id', async (c) => {
    const recipe = await repo.findById(c.req.param('id'))
    if (!recipe) return c.json({ error: 'Not found' }, 404)
    return c.json(recipe)
  })

  app.put('/:id', async (c) => {
    const body = await c.req.json().catch(() => null)
    if (body === null) return c.json({ error: 'Invalid JSON body' }, 400)

    const parsed = RecipeInputSchema.safeParse(body)
    if (!parsed.success) {
      return c.json({ error: 'Validation error', details: parsed.error.flatten() }, 422)
    }

    const recipe = await repo.update(c.req.param('id'), parsed.data)
    if (!recipe) return c.json({ error: 'Not found' }, 404)
    return c.json(recipe)
  })

  app.patch('/:id', async (c) => {
    const body = await c.req.json().catch(() => null)
    if (body === null) return c.json({ error: 'Invalid JSON body' }, 400)

    const parsed = PatchSchema.safeParse(body)
    if (!parsed.success) {
      return c.json({ error: 'Validation error', details: parsed.error.flatten() }, 422)
    }

    const recipe = await repo.patch(c.req.param('id'), parsed.data)
    if (!recipe) return c.json({ error: 'Not found' }, 404)
    return c.json(recipe)
  })

  app.delete('/:id', async (c) => {
    const deleted = await repo.delete(c.req.param('id'))
    if (!deleted) return c.json({ error: 'Not found' }, 404)
    return c.body(null, 204)
  })

  return app
}
