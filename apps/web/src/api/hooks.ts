import type { RecipeInput } from '@nicely-cooked/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type RecipeFilters } from './client.ts'

export const recipeKeys = {
  all: ['recipes'] as const,
  lists: () => [...recipeKeys.all, 'list'] as const,
  list: (filters: RecipeFilters) => [...recipeKeys.lists(), filters] as const,
  details: () => [...recipeKeys.all, 'detail'] as const,
  detail: (id: string) => [...recipeKeys.details(), id] as const,
}

export const useRecipes = (filters?: RecipeFilters) =>
  useQuery({
    queryKey: recipeKeys.list(filters ?? {}),
    queryFn: () => api.recipes.list(filters),
  })

export const useRecipe = (id: string) =>
  useQuery({
    queryKey: recipeKeys.detail(id),
    queryFn: () => api.recipes.get(id),
    enabled: Boolean(id),
  })

export const useCreateRecipe = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: RecipeInput) => api.recipes.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: recipeKeys.lists() }),
  })
}

export const useUpdateRecipe = (id: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: RecipeInput) => api.recipes.update(id, input),
    onSuccess: (updated) => {
      queryClient.setQueryData(recipeKeys.detail(id), updated)
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() })
    },
  })
}

export const usePatchRecipe = (id: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (patch: { favorite?: boolean; rating?: number; notes?: string }) =>
      api.recipes.patch(id, patch),
    onSuccess: (updated) => {
      queryClient.setQueryData(recipeKeys.detail(id), updated)
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() })
    },
  })
}

export const useDeleteRecipe = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.recipes.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: recipeKeys.lists() }),
  })
}
