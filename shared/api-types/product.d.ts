/**
 * Product API Types
 *
 * Helper types for Product/Inventory API endpoints
 * These types provide strongly-typed interfaces for backend route handlers
 */

import type { paths } from './generated-types';

// Extract route types for type-safe backend handlers
export namespace ProductRoutes {
  // GET /products
  export type List = {
    Querystring: paths['/products']['get']['parameters']['query'];
    Reply: paths['/products']['get']['responses']['200']['content']['application/json'];
  };

  // POST /products
  export type Create = {
    Body: paths['/products']['post']['requestBody']['content']['application/json'];
    Reply: paths['/products']['post']['responses']['201']['content']['application/json'];
  };

  // GET /products/{id}
  export type GetById = {
    Params: { id: string };
    Reply: paths['/products/{id}']['get']['responses']['200']['content']['application/json'];
  };

  // PATCH /products/{id}
  export type Update = {
    Params: { id: string };
    Body: paths['/products/{id}']['patch']['requestBody']['content']['application/json'];
    Reply: paths['/products/{id}']['patch']['responses']['200']['content']['application/json'];
  };

  // DELETE /products/{id}
  export type Delete = {
    Params: { id: string };
    Reply: undefined; // 204 No Content
  };

  // POST /products/{id}/adjust-stock
  export type AdjustStock = {
    Params: { id: string };
    Body: paths['/products/{id}/adjust-stock']['post']['requestBody']['content']['application/json'];
    Reply: paths['/products/{id}/adjust-stock']['post']['responses']['200']['content']['application/json'];
  };

  // GET /products/export
  export type Export = {
    Querystring: paths['/products/export']['get']['parameters']['query'];
    Reply: paths['/products/export']['get']['responses']['200']['content']['application/json'];
  };

  // POST /products/populate-dummy
  export type PopulateDummy = {
    Reply: paths['/products/populate-dummy']['post']['responses']['201']['content']['application/json'];
  };
}

// Extract component types for frontend usage
export type Product =
  paths['/products']['get']['responses']['200']['content']['application/json']['data'][0];
export type ProductList =
  paths['/products']['get']['responses']['200']['content']['application/json'];
export type ProductCreateRequest =
  paths['/products']['post']['requestBody']['content']['application/json'];
export type ProductUpdateRequest =
  paths['/products/{id}']['patch']['requestBody']['content']['application/json'];
export type StockAdjustmentRequest =
  paths['/products/{id}/adjust-stock']['post']['requestBody']['content']['application/json'];
export type ExportResponse =
  paths['/products/export']['get']['responses']['200']['content']['application/json'];

// Query parameters for filtering and pagination
export type ProductQueryParams =
  paths['/products']['get']['parameters']['query'];
export type ExportQueryParams =
  paths['/products/export']['get']['parameters']['query'];
