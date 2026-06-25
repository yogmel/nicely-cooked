import type { Recipe, RecipeInput } from '@nicely-cooked/core'
import { ALL_UNITS } from '@nicely-cooked/core'
import { Plus, Trash2 } from 'lucide-react'
import { useFieldArray, useForm } from 'react-hook-form'
import { Button } from './ui/button.tsx'
import { Input } from './ui/input.tsx'
import { Label } from './ui/label.tsx'
import { Textarea } from './ui/textarea.tsx'

type FormValues = RecipeInput

interface RecipeFormProps {
  defaultValues?: Partial<Recipe>
  onSubmit: (data: RecipeInput) => void
  isPending?: boolean
}

const emptyIngredient = () => ({ quantity: 1, unit: 'g' as const, name: '' })
const emptyStep = () => ({ instruction: '' })

export const RecipeForm = ({ defaultValues, onSubmit, isPending }: RecipeFormProps) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: defaultValues
      ? {
          title: defaultValues.title ?? '',
          servings: defaultValues.servings ?? 2,
          ingredients: defaultValues.ingredients?.length
            ? defaultValues.ingredients
            : [emptyIngredient()],
          steps: defaultValues.steps?.length ? defaultValues.steps : [emptyStep()],
          cuisine: defaultValues.cuisine ?? '',
          tags: defaultValues.tags ?? [],
          prepMinutes: defaultValues.prepMinutes,
          cookMinutes: defaultValues.cookMinutes,
          difficulty: defaultValues.difficulty,
          notes: defaultValues.notes ?? '',
        }
      : {
          title: '',
          servings: 2,
          ingredients: [emptyIngredient()],
          steps: [emptyStep()],
          tags: [],
        },
  })

  const {
    fields: ingredientFields,
    append: appendIngredient,
    remove: removeIngredient,
  } = useFieldArray({ control, name: 'ingredients' })

  const {
    fields: stepFields,
    append: appendStep,
    remove: removeStep,
  } = useFieldArray({ control, name: 'steps' })

  const submit = (data: FormValues) => {
    const cleaned: RecipeInput = {
      ...data,
      cuisine: data.cuisine || undefined,
      notes: data.notes || undefined,
      tags: typeof data.tags === 'string'
        ? (data.tags as string).split(',').map((t) => t.trim()).filter(Boolean)
        : (data.tags ?? []),
    }
    onSubmit(cleaned)
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            {...register('title', { required: 'Title is required' })}
            aria-invalid={!!errors.title}
          />
          {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="servings">Servings *</Label>
          <Input
            id="servings"
            type="number"
            min={1}
            {...register('servings', { required: true, valueAsNumber: true, min: 1 })}
            aria-invalid={!!errors.servings}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="difficulty">Difficulty</Label>
          <select
            id="difficulty"
            {...register('difficulty')}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">—</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="cuisine">Cuisine</Label>
          <Input id="cuisine" {...register('cuisine')} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input id="tags" {...register('tags')} placeholder="italian, pasta, quick" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="prepMinutes">Prep time (min)</Label>
          <Input id="prepMinutes" type="number" min={0} {...register('prepMinutes', { valueAsNumber: true })} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="cookMinutes">Cook time (min)</Label>
          <Input id="cookMinutes" type="number" min={0} {...register('cookMinutes', { valueAsNumber: true })} />
        </div>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Ingredients</h2>
          <Button type="button" variant="outline" size="sm" onClick={() => appendIngredient(emptyIngredient())}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>
        <div className="space-y-2">
          {ingredientFields.map((field, index) => (
            <div key={field.id} className="flex gap-2">
              <Input
                type="number"
                step="any"
                min={0}
                placeholder="Qty"
                className="w-20 shrink-0"
                {...register(`ingredients.${index}.quantity`, { required: true, valueAsNumber: true })}
                aria-label="Quantity"
              />
              <select
                {...register(`ingredients.${index}.unit`)}
                className="h-10 w-28 shrink-0 rounded-md border border-input bg-background px-2 text-sm"
                aria-label="Unit"
              >
                {ALL_UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
              <Input
                placeholder="Ingredient name"
                className="flex-1"
                {...register(`ingredients.${index}.name`, { required: true })}
                aria-label="Ingredient name"
              />
              <Input
                placeholder="Note (optional)"
                className="w-28 shrink-0"
                {...register(`ingredients.${index}.note`)}
                aria-label="Note"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeIngredient(index)}
                disabled={ingredientFields.length === 1}
                aria-label="Remove ingredient"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Steps</h2>
          <Button type="button" variant="outline" size="sm" onClick={() => appendStep(emptyStep())}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>
        <div className="space-y-2">
          {stepFields.map((field, index) => (
            <div key={field.id} className="flex gap-2">
              <span className="mt-2 w-6 shrink-0 text-sm text-muted-foreground">{index + 1}.</span>
              <Textarea
                placeholder="Step instruction"
                className="flex-1"
                rows={2}
                {...register(`steps.${index}.instruction`, { required: true })}
                aria-label={`Step ${index + 1}`}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="mt-1"
                onClick={() => removeStep(index)}
                disabled={stepFields.length === 1}
                aria-label="Remove step"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </section>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" {...register('notes')} rows={3} placeholder="Any additional notes…" />
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : 'Save Recipe'}
      </Button>
    </form>
  )
}
