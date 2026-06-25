import { relations } from 'drizzle-orm'
import {
  boolean,
  doublePrecision,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

export const difficultyEnum = pgEnum('difficulty', ['easy', 'medium', 'hard'])

export const recipes = pgTable('recipes', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  servings: integer('servings').notNull(),
  difficulty: difficultyEnum('difficulty'),
  cuisine: text('cuisine'),
  tags: text('tags').array().notNull().default([]),
  prepMinutes: integer('prep_minutes'),
  cookMinutes: integer('cook_minutes'),
  notes: text('notes'),
  favorite: boolean('favorite').notNull().default(false),
  rating: doublePrecision('rating'),
  photoIds: text('photo_ids').array().notNull().default([]),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const ingredients = pgTable('ingredients', {
  id: uuid('id').primaryKey().defaultRandom(),
  recipeId: uuid('recipe_id').notNull().references(() => recipes.id, { onDelete: 'cascade' }),
  quantity: doublePrecision('quantity').notNull(),
  unit: text('unit').notNull(),
  name: text('name').notNull(),
  note: text('note'),
  sortOrder: integer('sort_order').notNull().default(0),
})

export const steps = pgTable('steps', {
  id: uuid('id').primaryKey().defaultRandom(),
  recipeId: uuid('recipe_id').notNull().references(() => recipes.id, { onDelete: 'cascade' }),
  instruction: text('instruction').notNull(),
  photoRef: text('photo_ref'),
  sortOrder: integer('sort_order').notNull().default(0),
})

export const recipePhotos = pgTable('recipe_photos', {
  id: uuid('id').primaryKey().defaultRandom(),
  recipeId: uuid('recipe_id').notNull().references(() => recipes.id, { onDelete: 'cascade' }),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  storagePath: text('storage_path').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const recipesRelations = relations(recipes, ({ many }) => ({
  ingredients: many(ingredients),
  steps: many(steps),
  photos: many(recipePhotos),
}))

export const ingredientsRelations = relations(ingredients, ({ one }) => ({
  recipe: one(recipes, { fields: [ingredients.recipeId], references: [recipes.id] }),
}))

export const stepsRelations = relations(steps, ({ one }) => ({
  recipe: one(recipes, { fields: [steps.recipeId], references: [recipes.id] }),
}))

export const recipePhotosRelations = relations(recipePhotos, ({ one }) => ({
  recipe: one(recipes, { fields: [recipePhotos.recipeId], references: [recipes.id] }),
}))
