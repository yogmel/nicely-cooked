import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from '@tanstack/react-router'
import { AppShell } from './components/layout/AppShell.tsx'
import { RecipeDetailPage } from './pages/RecipeDetailPage.tsx'
import { RecipeEditPage } from './pages/RecipeEditPage.tsx'
import { RecipeListPage } from './pages/RecipeListPage.tsx'
import { RecipeNewPage } from './pages/RecipeNewPage.tsx'

const rootRoute = createRootRoute({
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => <RecipeListPage />,
})

const recipesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/recipes',
  component: () => <RecipeListPage />,
})

const recipesNewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/recipes/new',
  component: () => <RecipeNewPage />,
})

const recipeDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/recipes/$id',
  component: () => <RecipeDetailPage />,
})

const recipeEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/recipes/$id/edit',
  component: () => <RecipeEditPage />,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  recipesRoute,
  recipesNewRoute,
  recipeDetailRoute,
  recipeEditRoute,
])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
