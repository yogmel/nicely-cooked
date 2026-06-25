import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { InMemoryRecipeRepository } from './repositories/recipe.memory.ts'
import { createPhotoRoutes } from './routes/photos.ts'
import { createRecipeRoutes } from './routes/recipes.ts'

const app = new Hono()

app.use('*', logger())
app.use('*', cors())

app.get('/health', (c) => c.json({ status: 'ok' }))

const repo = new InMemoryRecipeRepository()
app.route('/recipes', createRecipeRoutes(repo))
app.route('/recipes', createPhotoRoutes(repo))

app.onError((err, c) => {
  console.error(err)
  return c.json({ error: 'Internal server error' }, 500)
})

const port = Number(process.env.PORT ?? 3001)

export default {
  port,
  fetch: app.fetch,
}

export { app }
