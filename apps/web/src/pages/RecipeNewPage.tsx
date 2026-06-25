import type { RecipeInput } from '@nicely-cooked/core'
import { useNavigate } from '@tanstack/react-router'
import { useCreateRecipe } from '../api/hooks.ts'
import { RecipeForm } from '../components/RecipeForm.tsx'

export const RecipeNewPage = () => {
  const navigate = useNavigate()
  const create = useCreateRecipe()

  const handleSubmit = (data: RecipeInput) => {
    create.mutate(data, {
      onSuccess: (recipe) => navigate({ to: '/recipes/$id', params: { id: recipe.id } }),
    })
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">New Recipe</h1>
      {create.error && (
        <div className="mb-4 rounded border border-destructive p-3 text-sm text-destructive">
          {create.error.message}
        </div>
      )}
      <RecipeForm onSubmit={handleSubmit} isPending={create.isPending} />
    </div>
  )
}
