import type { Recipe, RecipeInput } from '@nicely-cooked/core'

const BASE = '/api'

const fetchJson = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.error ?? `HTTP ${res.status}`)
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export type RecipeFilters = {
  ingredient?: string
  tag?: string
  cuisine?: string
  maxTime?: number
  search?: string
}

export const api = {
  recipes: {
    list: (filters?: RecipeFilters) => {
      const params = new URLSearchParams()
      if (filters?.ingredient) params.set('ingredient', filters.ingredient)
      if (filters?.tag) params.set('tag', filters.tag)
      if (filters?.cuisine) params.set('cuisine', filters.cuisine)
      if (filters?.maxTime) params.set('maxTime', String(filters.maxTime))
      if (filters?.search) params.set('search', filters.search)
      const qs = params.toString()
      return fetchJson<Recipe[]>(`${BASE}/recipes${qs ? `?${qs}` : ''}`)
    },
    get: (id: string) => fetchJson<Recipe>(`${BASE}/recipes/${id}`),
    create: (input: RecipeInput) =>
      fetchJson<Recipe>(`${BASE}/recipes`, {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    update: (id: string, input: RecipeInput) =>
      fetchJson<Recipe>(`${BASE}/recipes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    patch: (id: string, patch: { favorite?: boolean; rating?: number; notes?: string }) =>
      fetchJson<Recipe>(`${BASE}/recipes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      }),
    delete: (id: string) =>
      fetchJson<void>(`${BASE}/recipes/${id}`, { method: 'DELETE' }),
  },
}
