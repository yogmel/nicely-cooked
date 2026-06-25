import { Hono } from 'hono'
import { mkdir, writeFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { randomUUID } from 'node:crypto'
import type { RecipeRepository } from '../repositories/recipe.repository.ts'

const UPLOAD_DIR = process.env.UPLOAD_DIR ?? './uploads'
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])

export const createPhotoRoutes = (repo: RecipeRepository) => {
  const app = new Hono()

  app.post('/:id/photos', async (c) => {
    const recipe = await repo.findById(c.req.param('id'))
    if (!recipe) return c.json({ error: 'Not found' }, 404)

    const formData = await c.req.formData().catch(() => null)
    if (!formData) return c.json({ error: 'Expected multipart/form-data' }, 400)

    const file = formData.get('photo')
    if (!file || !(file instanceof File)) {
      return c.json({ error: 'Missing photo field' }, 400)
    }
    if (!ALLOWED_MIME.has(file.type)) {
      return c.json({ error: 'Unsupported image type' }, 415)
    }

    const ext = extname(file.name) || '.jpg'
    const photoId = randomUUID()
    const filename = `${photoId}${ext}`
    const dir = join(UPLOAD_DIR, recipe.id)
    await mkdir(dir, { recursive: true })
    const storagePath = join(dir, filename)
    await writeFile(storagePath, Buffer.from(await file.arrayBuffer()))

    const { id: _id, createdAt: _c, updatedAt: _u, ...recipeInput } = recipe
    await repo.update(recipe.id, {
      ...recipeInput,
      photoIds: [...recipe.photoIds, photoId],
    })

    return c.json({ id: photoId, filename, recipeId: recipe.id }, 201)
  })

  return app
}
