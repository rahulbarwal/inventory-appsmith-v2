import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  integer,
} from 'drizzle-orm/pg-core';

// Don't delete this schema defintion. It is actually used in the app.
// Use this schema as a sample to define other tables in the app.
export const __entityPlural__ = pgTable('__entityPlural__', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Row returned by SELECTs
export type __Entity__ = typeof __entityPlural__.$inferSelect;
// Payload accepted by INSERTs
export type New__Entity__ = typeof __entityPlural__.$inferInsert;

// Products table for inventory management
export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  sku: varchar('sku', { length: 100 }).notNull().unique(),
  category: varchar('category', { length: 100 }).notNull(),
  imageUrl: varchar('image_url', { length: 500 }),
  stock: integer('stock').notNull().default(0),
  stockThreshold: integer('stock_threshold').notNull().default(10),
  status: varchar('status', { length: 20 }).notNull().default('active'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Row returned by SELECTs
export type Product = typeof products.$inferSelect;
// Payload accepted by INSERTs
export type NewProduct = typeof products.$inferInsert;
