import type { DisplaySystem, Recipe, Unit, VolumeUnit, WeightUnit } from '@nicely-cooked/core'
import { UNIT_DIMENSION, formatQuantity, scaleRecipe, toCanonical } from '@nicely-cooked/core'
import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { Edit, Heart, Minus, Plus, Star, Timer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useDeleteRecipe, usePatchRecipe, useRecipe } from '../api/hooks.ts'
import { Badge } from '../components/ui/badge.tsx'
import { Button } from '../components/ui/button.tsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog.tsx'

const isConvertibleUnit = (unit: Unit): unit is VolumeUnit | WeightUnit =>
  UNIT_DIMENSION[unit] !== 'count'

const formatIngredientAmount = (
  quantity: number,
  unit: Unit,
  canonical: boolean,
  system: DisplaySystem,
): string => {
  if (!isConvertibleUnit(unit)) return `${quantity} ${unit}`
  if (canonical) {
    const c = toCanonical(quantity, unit)
    return `${c.quantity.toFixed(1)} ${c.unit}`
  }
  return formatQuantity(quantity, unit, system)
}

export const RecipeDetailPage = () => {
  const { id } = useParams({ from: '/recipes/$id' })
  const navigate = useNavigate()
  const { data: recipe, isLoading } = useRecipe(id)
  const patch = usePatchRecipe(id)
  const deleteRecipe = useDeleteRecipe()
  const [servings, setServings] = useState<number | null>(null)
  const [unitSystem, setUnitSystem] = useState<DisplaySystem>('metric')
  const [showCanonical, setShowCanonical] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  if (isLoading) return <div className="py-16 text-center text-muted-foreground">Loading…</div>
  if (!recipe) return <div className="py-16 text-center text-destructive">Recipe not found.</div>

  const displayServings = servings ?? recipe.servings
  const displayRecipe: Recipe = servings ? scaleRecipe(recipe, servings) : recipe
  const totalTime = (recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0)

  const handleDelete = () => {
    deleteRecipe.mutate(id, {
      onSuccess: () => navigate({ to: '/recipes' }),
    })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{recipe.title}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            {recipe.cuisine && <Badge variant="outline">{recipe.cuisine}</Badge>}
            {recipe.difficulty && <Badge variant="secondary">{recipe.difficulty}</Badge>}
            {recipe.tags.map((tag) => <Badge key={tag} variant="secondary">{tag}</Badge>)}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => patch.mutate({ favorite: !recipe.favorite })}
            aria-label={recipe.favorite ? 'Remove favorite' : 'Add favorite'}
          >
            <Heart className={`h-6 w-6 ${recipe.favorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
          </button>
          <Link to="/recipes/$id/edit" params={{ id }}>
            <Button variant="outline" size="icon" aria-label="Edit recipe">
              <Edit className="h-4 w-4" />
            </Button>
          </Link>
          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Delete recipe">
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Recipe</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete "{recipe.title}"? This cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
                <Button variant="destructive" onClick={handleDelete} disabled={deleteRecipe.isPending}>
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        {totalTime > 0 && (
          <span className="flex items-center gap-1">
            <Timer className="h-4 w-4" />
            {recipe.prepMinutes ? `${recipe.prepMinutes}m prep` : ''}
            {recipe.prepMinutes && recipe.cookMinutes ? ' + ' : ''}
            {recipe.cookMinutes ? `${recipe.cookMinutes}m cook` : ''}
          </span>
        )}
        {recipe.rating !== undefined && (
          <StarRating
            rating={recipe.rating}
            onRate={(r) => patch.mutate({ rating: r })}
          />
        )}
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Ingredients</h2>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-md border">
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-l-md hover:bg-muted"
                onClick={() => setServings(Math.max(1, displayServings - 1))}
                aria-label="Decrease servings"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-16 text-center text-sm">
                {displayServings} srv
              </span>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-r-md hover:bg-muted"
                onClick={() => setServings(displayServings + 1)}
                aria-label="Increase servings"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setUnitSystem((s) => s === 'metric' ? 'imperial' : 'metric')}
              className="rounded border px-2 py-1 text-xs hover:bg-muted"
            >
              {unitSystem === 'metric' ? 'Metric' : 'Imperial'}
            </button>
            <button
              type="button"
              onClick={() => setShowCanonical((v) => !v)}
              className="rounded border px-2 py-1 text-xs hover:bg-muted"
            >
              {showCanonical ? 'Original' : 'Canonical'}
            </button>
          </div>
        </div>
        <ul className="space-y-1">
          {displayRecipe.ingredients.map((ing) => (
            <li key={ing.name} className="flex gap-2 text-sm">
              <span className="font-medium">
                {formatIngredientAmount(ing.quantity, ing.unit, showCanonical, unitSystem)}
              </span>
              <span>{ing.name}</span>
              {ing.note && <span className="text-muted-foreground">({ing.note})</span>}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Steps</h2>
        <ol className="space-y-3">
          {displayRecipe.steps.map((step, i) => (
            <li key={step.instruction.slice(0, 20)} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {i + 1}
              </span>
              <p className="text-sm leading-relaxed">{step.instruction}</p>
            </li>
          ))}
        </ol>
      </section>

      {recipe.notes && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Notes</h2>
          <p className="text-sm text-muted-foreground">{recipe.notes}</p>
        </section>
      )}

      {recipe.rating === undefined && (
        <div className="flex items-center gap-2">
          <span className="text-sm">Rate this recipe:</span>
          <StarRating rating={0} onRate={(r) => patch.mutate({ rating: r })} />
        </div>
      )}
    </div>
  )
}

const StarRating = ({ rating, onRate }: { rating: number; onRate: (r: number) => void }) => (
  <fieldset className="flex gap-0.5" aria-label="Rating"><legend className="sr-only">Rating</legend>
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        type="button"
        onClick={() => onRate(n)}
        aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
      >
        <Star
          className={`h-4 w-4 ${n <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`}
        />
      </button>
    ))}
  </fieldset>
)
