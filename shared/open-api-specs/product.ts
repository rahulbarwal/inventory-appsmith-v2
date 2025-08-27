/**
 * Product OpenAPI Specification
 *
 * OpenAPI TypeScript definitions for Product/Inventory endpoints
 * This file contains the OpenAPI schema and path definitions for inventory management
 */

// OpenAPI Schema Definitions
export const productSchemas = {
  Product: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid' },
      name: { type: 'string', maxLength: 255 },
      sku: { type: 'string', maxLength: 100 },
      category: { type: 'string', maxLength: 100 },
      imageUrl: { type: 'string', nullable: true },
      stock: { type: 'integer', minimum: 0 },
      stockThreshold: { type: 'integer', minimum: 0 },
      status: {
        type: 'string',
        enum: ['active', 'inactive', 'discontinued'],
        default: 'active',
      },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
    required: [
      'id',
      'name',
      'sku',
      'category',
      'stock',
      'stockThreshold',
      'status',
      'createdAt',
      'updatedAt',
    ],
  } as const,

  ProductList: {
    type: 'object',
    properties: {
      data: {
        type: 'array',
        items: { $ref: '#/components/schemas/Product' },
      },
      total: { type: 'integer', minimum: 0 },
      page: { type: 'integer', minimum: 1 },
      limit: { type: 'integer', minimum: 1 },
      totalPages: { type: 'integer', minimum: 0 },
    },
    required: ['data', 'total', 'page', 'limit', 'totalPages'],
  } as const,

  ProductCreateRequest: {
    type: 'object',
    properties: {
      name: { type: 'string', maxLength: 255 },
      sku: { type: 'string', maxLength: 100 },
      category: { type: 'string', maxLength: 100 },
      imageUrl: { type: 'string', nullable: true },
      stock: { type: 'integer', minimum: 0, default: 0 },
      stockThreshold: { type: 'integer', minimum: 0, default: 10 },
      status: {
        type: 'string',
        enum: ['active', 'inactive', 'discontinued'],
        default: 'active',
      },
    },
    required: ['name', 'sku', 'category'],
  } as const,

  ProductUpdateRequest: {
    type: 'object',
    properties: {
      name: { type: 'string', maxLength: 255 },
      sku: { type: 'string', maxLength: 100 },
      category: { type: 'string', maxLength: 100 },
      imageUrl: { type: 'string', nullable: true },
      stockThreshold: { type: 'integer', minimum: 0 },
      status: {
        type: 'string',
        enum: ['active', 'inactive', 'discontinued'],
      },
    },
  } as const,

  StockAdjustmentRequest: {
    type: 'object',
    properties: {
      adjustment: {
        type: 'integer',
        description:
          'Stock adjustment amount (positive to increase, negative to decrease)',
      },
    },
    required: ['adjustment'],
  } as const,

  ExportResponse: {
    type: 'object',
    properties: {
      downloadUrl: { type: 'string' },
      filename: { type: 'string' },
      expiresAt: { type: 'string', format: 'date-time' },
    },
    required: ['downloadUrl', 'filename', 'expiresAt'],
  } as const,

  Error: {
    type: 'object',
    properties: {
      message: { type: 'string' },
      code: { type: 'string' },
    },
    required: ['message'],
  } as const,

  ValidationError: {
    type: 'object',
    properties: {
      message: { type: 'string' },
      code: { type: 'string' },
      errors: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            field: { type: 'string' },
            message: { type: 'string' },
          },
          required: ['field', 'message'],
        },
      },
    },
    required: ['message', 'errors'],
  } as const,
} as const;

// OpenAPI Path Definitions
export const productPaths = {
  '/products': {
    get: {
      summary: 'List all products with pagination, search, and filtering',
      description:
        'Returns paginated, filterable list of products. Default order: createdAt desc.',
      operationId: 'getProducts',
      tags: ['inventory'],
      parameters: [
        {
          name: 'page',
          in: 'query',
          schema: { type: 'integer', minimum: 1, default: 1 },
          description: 'Page number for pagination',
        },
        {
          name: 'limit',
          in: 'query',
          schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
          description: 'Number of items per page',
        },
        {
          name: 'sortBy',
          in: 'query',
          schema: {
            type: 'string',
            enum: ['name', 'sku', 'category', 'stock', 'createdAt'],
            default: 'createdAt',
          },
          description: 'Field to sort by',
        },
        {
          name: 'sortOrder',
          in: 'query',
          schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
          description: 'Sort order',
        },
        {
          name: 'category',
          in: 'query',
          schema: { type: 'string' },
          description: 'Filter by category',
        },
        {
          name: 'status',
          in: 'query',
          schema: {
            type: 'string',
            enum: ['active', 'inactive', 'discontinued'],
          },
          description: 'Filter by status',
        },
        {
          name: 'search',
          in: 'query',
          schema: { type: 'string' },
          description: 'Search in name, sku, or category',
        },
      ],
      responses: {
        200: {
          description: 'List of products retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProductList' },
            },
          },
        },
        400: {
          description: 'Bad request - invalid parameters',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ValidationError' },
            },
          },
        },
        500: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
    },
    post: {
      summary: 'Create new product',
      description: 'Creates a new product and inventory entry.',
      operationId: 'createProduct',
      tags: ['inventory'],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ProductCreateRequest' },
          },
        },
      },
      responses: {
        201: {
          description: 'Product created successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  data: { $ref: '#/components/schemas/Product' },
                },
                required: ['data'],
              },
            },
          },
        },
        400: {
          description: 'Bad request - invalid data',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ValidationError' },
            },
          },
        },
        409: {
          description: 'Conflict - SKU already exists',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
        500: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
    },
  },

  '/products/{id}': {
    parameters: [
      {
        name: 'id',
        in: 'path',
        required: true,
        schema: { type: 'string', format: 'uuid' },
        description: 'The product ID',
      },
    ],
    get: {
      summary: 'Get product by ID',
      description: 'Returns single product by UUID.',
      operationId: 'getProductById',
      tags: ['inventory'],
      responses: {
        200: {
          description: 'Product retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  data: { $ref: '#/components/schemas/Product' },
                },
                required: ['data'],
              },
            },
          },
        },
        404: {
          description: 'Product not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
        500: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
    },
    patch: {
      summary: 'Update product attributes and thresholds',
      description:
        'Updates product fields. Uses ETag/If-Match for concurrency.',
      operationId: 'updateProduct',
      tags: ['inventory'],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ProductUpdateRequest' },
          },
        },
      },
      responses: {
        200: {
          description: 'Product updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  data: { $ref: '#/components/schemas/Product' },
                },
                required: ['data'],
              },
            },
          },
        },
        400: {
          description: 'Bad request - invalid data',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ValidationError' },
            },
          },
        },
        404: {
          description: 'Product not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
        409: {
          description: 'Conflict - SKU already exists or concurrency error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
        500: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
    },
    delete: {
      summary: 'Delete product by ID',
      description: 'Deletes product. Fails if not found.',
      operationId: 'deleteProduct',
      tags: ['inventory'],
      responses: {
        204: {
          description: 'Product deleted successfully',
        },
        404: {
          description: 'Product not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
        500: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
    },
  },

  '/products/{id}/adjust-stock': {
    parameters: [
      {
        name: 'id',
        in: 'path',
        required: true,
        schema: { type: 'string', format: 'uuid' },
        description: 'The product ID',
      },
    ],
    post: {
      summary: 'Adjust stock level for a product',
      description:
        'Atomically increment/decrement product stock. Validates non-negative stock. Uses ETag/If-Match for concurrency.',
      operationId: 'adjustProductStock',
      tags: ['inventory'],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/StockAdjustmentRequest' },
          },
        },
      },
      responses: {
        200: {
          description: 'Stock adjusted successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  data: { $ref: '#/components/schemas/Product' },
                },
                required: ['data'],
              },
            },
          },
        },
        400: {
          description:
            'Bad request - invalid adjustment or would result in negative stock',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ValidationError' },
            },
          },
        },
        404: {
          description: 'Product not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
        500: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
    },
  },

  '/products/export': {
    get: {
      summary: 'Export filtered products to CSV/Excel',
      description:
        'Initiates CSV/Excel export with current filters applied. File is stored and download link returned.',
      operationId: 'exportProducts',
      tags: ['inventory'],
      parameters: [
        {
          name: 'format',
          in: 'query',
          schema: { type: 'string', enum: ['csv', 'excel'], default: 'csv' },
          description: 'Export format',
        },
        {
          name: 'category',
          in: 'query',
          schema: { type: 'string' },
          description: 'Filter by category',
        },
        {
          name: 'status',
          in: 'query',
          schema: {
            type: 'string',
            enum: ['active', 'inactive', 'discontinued'],
          },
          description: 'Filter by status',
        },
        {
          name: 'search',
          in: 'query',
          schema: { type: 'string' },
          description: 'Search in name, sku, or category',
        },
      ],
      responses: {
        200: {
          description: 'Export initiated successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ExportResponse' },
            },
          },
        },
        400: {
          description: 'Bad request - invalid parameters',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ValidationError' },
            },
          },
        },
        500: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
    },
  },

  '/products/populate-dummy': {
    post: {
      summary: 'Populate inventory with dummy data',
      description:
        'Seeds inventory with at least 100 realistic items for dev/testing.',
      operationId: 'populateDummyProducts',
      tags: ['inventory'],
      responses: {
        201: {
          description: 'Dummy data populated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: { type: 'string' },
                  count: { type: 'integer' },
                },
                required: ['message', 'count'],
              },
            },
          },
        },
        500: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
    },
  },
} as const;
