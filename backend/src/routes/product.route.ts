import type { FastifyInstance, FastifyPluginOptions } from 'fastify';

export default async function productRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  const svc = app.services.product;

  // GET /products - List all products with pagination, search, and filtering
  app.get('/products', async (req, _reply) => {
    const query = req.query as Record<string, unknown>;
    const {
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      category,
      status,
      search,
    } = query || {};

    const filters = { 
      category: category as string | undefined, 
      status: status as 'active' | 'inactive' | 'discontinued' | undefined, 
      search: search as string | undefined 
    };
    const sort = { 
      sortBy: sortBy as 'name' | 'sku' | 'category' | 'stock' | 'createdAt' | undefined,
      sortOrder: sortOrder as 'asc' | 'desc' | undefined 
    };
    const pagination = { page: Number(page), limit: Number(limit) };

    const result = await svc.list(filters, sort, pagination);

    return {
      data: result.data.map(product => ({
        ...product,
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString(),
      })),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    };
  });

  // GET /products/{id} - Get product by ID
  app.get('/products/:id', async (req, _reply) => {
    const params = req.params as { id: string };
    const product = await svc.get(params.id);
    return {
      data: {
        ...product,
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString(),
      },
    };
  });

  // POST /products - Create new product
  app.post('/products', async (req, reply) => {
    const created = await svc.create(req.body as any);
    reply.code(201);
    return {
      data: {
        ...created,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      },
    };
  });

  // PATCH /products/{id} - Update product attributes and thresholds
  app.patch('/products/:id', async (req, _reply) => {
    const params = req.params as { id: string };
    const updated = await svc.update(
      params.id,
      req.body as any
    );
    return {
      data: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    };
  });

  // DELETE /products/{id} - Delete product by ID
  app.delete('/products/:id', async (req, reply) => {
    const params = req.params as { id: string };
    await svc.remove(params.id);
    reply.code(204);
  });

  // POST /products/{id}/adjust-stock - Adjust stock level for a product
  app.post('/products/:id/adjust-stock', async (req, _reply) => {
    const params = req.params as { id: string };
    const body = req.body as { adjustment: number };
    const updated = await svc.adjustStock(params.id, body.adjustment);
    return {
      data: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    };
  });

  // GET /products/export - Export filtered products to CSV/Excel
  app.get('/products/export', async (req, _reply) => {
    const query = req.query as Record<string, unknown>;
    const { format = 'csv', category, status, search } = query || {};
    const filters = { 
      category: category as string | undefined, 
      status: status as 'active' | 'inactive' | 'discontinued' | undefined, 
      search: search as string | undefined 
    };

    const result = await svc.exportProducts(filters, format as 'csv' | 'excel' | undefined);
    return result;
  });

  // POST /products/populate-dummy - Populate inventory with dummy data
  app.post('/products/populate-dummy', async (req, reply) => {
    const result = await svc.populateDummyData();
    reply.code(201);
    return result;
  });
}
