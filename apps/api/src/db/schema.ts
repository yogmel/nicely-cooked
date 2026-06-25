import { integer, pgTable, text, uuid } from 'drizzle-orm/pg-core'

/**
 * Drizzle table definitions. Placeholder mirroring the core Recipe schema —
 * persistence is wired up when v1 Recipe CRUD is built. The domain never touches
 * the ORM directly; access goes through the repository pattern (§1.3).
 */
export const recipes = pgTable('recipes', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  servings: integer('servings').notNull(),
})
