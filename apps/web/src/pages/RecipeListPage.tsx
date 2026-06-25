import type { Recipe } from '@nicely-cooked/core'
import { Link } from '@tanstack/react-router'
import { Heart, Search, Star, Timer } from 'lucide-react'
import { useState } from 'react'
import { usePatchRecipe, useRecipes } from '../api/hooks.ts'
import { Badge } from '../components/ui/badge.tsx'
import { Button } from '../components/ui/button.tsx'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card.tsx'
import { Input } from '../components/ui/input.tsx'

export const RecipeListPage = () => {
  const [search, setSearch] = useState('')
  const [tagFilter, setTagFilter] = useState('')
  const [cuisineFilter, setCuisineFilter] = useState('')

  const { data: recipes, isLoading, error } = useRecipes({
    search: search || undefined,
    tag: tagFilter || undefined,
    cuisine: cuisineFilter || undefined,
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(['a', 'b', 'c', 'd', 'e', 'f'] as const).map((k) => <SkeletonCard key={k} />)}
      </div>
    )
  }
  if (error) return <div className="text-destructive">Failed to load recipes.</div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search recipes or ingredients…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Input
          placeholder="Tag…"
          className="sm:w-36"
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
        />
        <Input
          placeholder="Cuisine…"
          className="sm:w-36"
          value={cuisineFilter}
          onChange={(e) => setCuisineFilter(e.target.value)}
        />
      </div>

      {recipes?.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <p className="text-muted-foreground">No recipes found.</p>
          <Link to="/recipes/new"><Button>Add your first recipe</Button></Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {recipes?.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}
      </div>
    </div>
  )
}

const RecipeCard = ({ recipe }: { recipe: Recipe }) => {
  const patch = usePatchRecipe(recipe.id)
  const totalTime = (recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0)

  return (
    <Link to="/recipes/$id" params={{ id: recipe.id }}>
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-lg">{recipe.title}</CardTitle>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                patch.mutate({ favorite: !recipe.favorite })
              }}
              className="shrink-0"
              aria-label={recipe.favorite ? 'Remove favorite' : 'Add favorite'}
            >
              <Heart
                className={`h-5 w-5 transition-colors ${recipe.favorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`}
              />
            </button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-1">
            {recipe.cuisine && <Badge variant="outline">{recipe.cuisine}</Badge>}
            {recipe.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary">{tag}</Badge>
            ))}
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            {totalTime > 0 && (
              <span className="flex items-center gap-1">
                <Timer className="h-3.5 w-3.5" />
                {totalTime}m
              </span>
            )}
            {recipe.rating !== undefined && (
              <span className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                {recipe.rating}
              </span>
            )}
            <span>{recipe.servings} servings</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

const SkeletonCard = () => (
  <Card className="h-36 animate-pulse bg-muted" />
)
