import type { RecipeInput } from '@nicely-cooked/core'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useRecipe, useUpdateRecipe } from '../api/hooks.ts'
import { RecipeForm } from '../components/RecipeForm.tsx'

export const RecipeEditPage = () => {
  const { id } = useParams({ from: '/recipes/$id/edit' })
  const navigate = useNavigate()
  const { data: recipe, isLoading } = useRecipe(id)
  const update = useUpdateRecipe(id)

  if (isLoading) return <div className="py-16 text-center text-muted-foreground">Loading…</div>
  if (!recipe) return <div className="py-16 text-center text-destructive">Recipe not found.</div>

  const handleSubmit = (data: RecipeInput) => {
    update.mutate(data, {
      onSuccess: () => navigate({ to: '/recipes/$id', params: { id } }),
    })
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">Edit Recipe</h1>
      {update.error && (
        <div className="mb-4 rounded border border-destructive p-3 text-sm text-destructive">
          {update.error.message}
        </div>
      )}
      <RecipeForm defaultValues={recipe} onSubmit={handleSubmit} isPending={update.isPending} />
    </div>
  )
}
