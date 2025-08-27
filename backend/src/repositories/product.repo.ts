import { and, eq, ilike, or, sql, count, asc, desc, lte } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { Product, NewProduct } from '../db/schema';
import { products } from '../db/schema';
import type * as schema from '../db/schema';
import { log } from '../utils/index';

export interface ProductFilters {
  category?: string;
  status?: 'active' | 'inactive' | 'discontinued';
  search?: string;
}

export interface ProductSort {
  sortBy?: 'name' | 'sku' | 'category' | 'stock' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface ProductPagination {
  page?: number;
  limit?: number;
}

export interface ProductListResult {
  data: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const productRepo = (db: NodePgDatabase<typeof schema>) => ({
  create: async (p: NewProduct): Promise<Product> => {
    log.info('Creating product');
    const [created] = await db
      .insert(products)
      .values({
        ...p,
        updatedAt: new Date(),
      })
      .returning();
    return created;
  },

  findById: (id: string): Promise<Product | undefined> => {
    log.info('Finding product by ID');
    return db.query.products.findFirst({ where: eq(products.id, id) });
  },

  findBySku: (sku: string): Promise<Product | undefined> => {
    log.info('Finding product by SKU');
    return db.query.products.findFirst({ where: eq(products.sku, sku) });
  },

  findAll: async (
    filters: ProductFilters = {},
    sort: ProductSort = {},
    pagination: ProductPagination = {}
  ): Promise<ProductListResult> => {
    const { category, status, search } = filters;
    const { sortBy = 'createdAt', sortOrder = 'desc' } = sort;
    const { page = 1, limit = 20 } = pagination;

    log.info('Finding all products with filters');

    // Build where conditions
    const conditions = [];

    if (category) {
      conditions.push(eq(products.category, category));
    }

    if (status) {
      conditions.push(eq(products.status, status));
    }

    if (search) {
      conditions.push(
        or(
          ilike(products.name, `%${search}%`),
          ilike(products.sku, `%${search}%`),
          ilike(products.category, `%${search}%`)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Build sort
    const sortColumn = products[sortBy];
    const orderFn = sortOrder === 'asc' ? asc : desc;

    // Get total count
    const [{ totalCount }] = await db
      .select({ totalCount: count() })
      .from(products)
      .where(whereClause);

    // Get data with pagination
    const data = await db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(orderFn(sortColumn))
      .limit(limit)
      .offset((page - 1) * limit);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      data,
      total: totalCount,
      page,
      limit,
      totalPages,
    };
  },

  update: async (
    id: string,
    updates: Partial<Product>
  ): Promise<Product | undefined> => {
    log.info('Updating product');
    const [updated] = await db
      .update(products)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();
    return updated;
  },

  adjustStock: async (
    id: string,
    adjustment: number
  ): Promise<Product | undefined> => {
    log.info('Adjusting stock');

    // Get current stock first
    const current = await db.query.products.findFirst({
      where: eq(products.id, id),
    });
    if (!current) {
      return undefined;
    }

    const newStock = current.stock + adjustment;
    if (newStock < 0) {
      throw new Error('Stock cannot be negative');
    }

    const [updated] = await db
      .update(products)
      .set({
        stock: newStock,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();

    return updated;
  },

  delete: async (id: string): Promise<boolean> => {
    log.info('Deleting product');
    const result = await db.delete(products).where(eq(products.id, id));
    return (result.rowCount ?? 0) > 0;
  },

  findLowStock: async (): Promise<Product[]> => {
    log.info('Finding low stock products');
    return db
      .select()
      .from(products)
      .where(lte(products.stock, sql`${products.stockThreshold}`))
      .orderBy(desc(products.createdAt));
  },

  getCategories: async (): Promise<string[]> => {
    log.info('Getting unique categories');
    const result = await db
      .selectDistinct({ category: products.category })
      .from(products)
      .orderBy(asc(products.category));

    return result.map(r => r.category);
  },

  getTotalCount: async (): Promise<number> => {
    log.info('Getting total product count');
    const [{ totalCount }] = await db
      .select({ totalCount: count() })
      .from(products);

    return totalCount;
  },

  bulkCreate: async (productList: NewProduct[]): Promise<Product[]> => {
    log.info('Bulk creating products');
    return db
      .insert(products)
      .values(
        productList.map(p => ({
          ...p,
          updatedAt: new Date(),
        }))
      )
      .returning();
  },
});
