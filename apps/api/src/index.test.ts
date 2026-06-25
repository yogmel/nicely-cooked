import type { Recipe } from '@nicely-cooked/core'
import { Hono } from 'hono'
import { describe, expect, it } from 'vitest'
import { app } from './index.ts'
import { InMemoryRecipeRepository } from './repositories/recipe.memory.ts'
import { createRecipeRoutes } from './routes/recipes.ts'

const makeTestApp = () => {
  const testApp = new Hono()
  const repo = new InMemoryRecipeRepository()
  testApp.route('/recipes', createRecipeRoutes(repo))
  return testApp
}

const validInput = {
  title: 'Pasta',
  servings: 2,
  ingredients: [{ quantity: 200, unit: 'g', name: 'pasta' }],
  steps: [{ instruction: 'Boil water' }, { instruction: 'Cook pasta' }],
  tags: ['italian'],
}

describe('GET /health', () => {
  it('returns ok', async () => {
    const res = await app.request('/health')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok' })
  })
})

describe('Recipe CRUD', () => {
  it('POST /recipes creates a recipe', async () => {
    const testApp = makeTestApp()
    const res = await testApp.request('/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validInput),
    })
    expect(res.status).toBe(201)
    const body = await res.json() as Recipe
    expect(body.title).toBe('Pasta')
    expect(body.id).toBeTruthy()
  })

  it('GET /recipes returns list', async () => {
    const testApp = makeTestApp()
    await testApp.request('/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validInput),
    })
    const res = await testApp.request('/recipes')
    expect(res.status).toBe(200)
    const body = await res.json() as Recipe[]
    expect(Array.isArray(body)).toBe(true)
    expect(body).toHaveLength(1)
  })

  it('GET /recipes/:id returns single recipe', async () => {
    const testApp = makeTestApp()
    const createRes = await testApp.request('/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validInput),
    })
    const { id } = await createRes.json() as Recipe

    const res = await testApp.request(`/recipes/${id}`)
    expect(res.status).toBe(200)
    const body = await res.json() as Recipe
    expect(body.id).toBe(id)
  })

  it('GET /recipes/:id returns 404 for unknown id', async () => {
    const testApp = makeTestApp()
    const res = await testApp.request('/recipes/00000000-0000-0000-0000-000000000000')
    expect(res.status).toBe(404)
  })

  it('PUT /recipes/:id updates a recipe', async () => {
    const testApp = makeTestApp()
    const createRes = await testApp.request('/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validInput),
    })
    const { id } = await createRes.json() as Recipe

    const res = await testApp.request(`/recipes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validInput, title: 'Updated Pasta' }),
    })
    expect(res.status).toBe(200)
    const body = await res.json() as Recipe
    expect(body.title).toBe('Updated Pasta')
  })

  it('PATCH /recipes/:id updates favorite/rating', async () => {
    const testApp = makeTestApp()
    const createRes = await testApp.request('/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validInput),
    })
    const { id } = await createRes.json() as Recipe

    const res = await testApp.request(`/recipes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ favorite: true, rating: 4.5 }),
    })
    expect(res.status).toBe(200)
    const body = await res.json() as Recipe
    expect(body.favorite).toBe(true)
    expect(body.rating).toBe(4.5)
  })

  it('DELETE /recipes/:id removes recipe', async () => {
    const testApp = makeTestApp()
    const createRes = await testApp.request('/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validInput),
    })
    const { id } = await createRes.json() as Recipe

    const delRes = await testApp.request(`/recipes/${id}`, { method: 'DELETE' })
    expect(delRes.status).toBe(204)

    const getRes = await testApp.request(`/recipes/${id}`)
    expect(getRes.status).toBe(404)
  })
})

describe('Recipe search/filter', () => {
  it('filters by ingredient', async () => {
    const testApp = makeTestApp()
    await testApp.request('/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validInput),
    })
    await testApp.request('/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validInput,
        title: 'Salad',
        ingredients: [{ quantity: 1, unit: 'each', name: 'lettuce' }],
      }),
    })

    const res = await testApp.request('/recipes?ingredient=pasta')
    expect(res.status).toBe(200)
    const body = await res.json() as Recipe[]
    expect(body).toHaveLength(1)
    expect(body[0]?.title).toBe('Pasta')
  })

  it('filters by tag', async () => {
    const testApp = makeTestApp()
    await testApp.request('/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validInput),
    })
    const res = await testApp.request('/recipes?tag=italian')
    expect(res.status).toBe(200)
    const body = await res.json() as Recipe[]
    expect(body).toHaveLength(1)
  })
})

describe('Validation errors', () => {
  it('returns 422 for invalid recipe input', async () => {
    const testApp = makeTestApp()
    const res = await testApp.request('/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '' }),
    })
    expect(res.status).toBe(422)
  })
})
