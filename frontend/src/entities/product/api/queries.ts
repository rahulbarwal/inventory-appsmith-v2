import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { get, post, patch, del, handleError } from '@/shared/api';
import type {
  Product,
  ProductList,
  ProductCreateRequest,
  ProductUpdateRequest,
  StockAdjustmentRequest,
  ExportResponse,
  ProductQueryParams,
} from '../model/types';

// Query keys factory
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (filters: ProductQueryParams) =>
    [...productKeys.lists(), filters] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  categories: () => [...productKeys.all, 'categories'] as const,
} as const;

// Products list query
export const useProducts = (params: ProductQueryParams = {}) => {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: async (): Promise<ProductList> => {
      const { data, error } = await get('/products', {
        params: { query: params },
      });

      if (error) handleError(error);
      if (!data) throw new Error('No data received');

      return data;
    },
  });
};

// Single product query
export const useProduct = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: async (): Promise<Product> => {
      const { data, error } = await get('/products/{id}', {
        params: { path: { id } },
      });

      if (error) handleError(error);
      if (!data?.data) throw new Error('No product data received');

      return data.data;
    },
    enabled: enabled && !!id,
  });
};

// Create product mutation
export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ProductCreateRequest): Promise<Product> => {
      const { data: response, error } = await post('/products', {
        body: data,
      });

      if (error) handleError(error);
      if (!response?.data) throw new Error('No product data received');

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({ queryKey: productKeys.categories() });
    },
  });
};

// Update product mutation
export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: ProductUpdateRequest;
    }): Promise<Product> => {
      const { data: response, error } = await patch('/products/{id}', {
        params: { path: { id } },
        body: data,
      });

      if (error) handleError(error);
      if (!response?.data) throw new Error('No product data received');

      return response.data;
    },
    onSuccess: data => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({ queryKey: productKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: productKeys.categories() });
    },
  });
};

// Delete product mutation
export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await del('/products/{id}', {
        params: { path: { id } },
      });

      if (error) handleError(error);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.removeQueries({ queryKey: productKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: productKeys.categories() });
    },
  });
};

// Adjust stock mutation
export const useAdjustStock = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      adjustment,
    }: {
      id: string;
      adjustment: number;
    }): Promise<Product> => {
      const { data, error } = await post('/products/{id}/adjust-stock', {
        params: { path: { id } },
        body: { adjustment } satisfies StockAdjustmentRequest,
      });

      if (error) handleError(error);
      if (!data?.data) throw new Error('No product data received');

      return data.data;
    },
    onSuccess: data => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.setQueryData(productKeys.detail(data.id), data);
    },
  });
};

// Export products mutation
export const useExportProducts = () => {
  return useMutation({
    mutationFn: async (
      params: {
        format?: 'csv' | 'excel';
        category?: string;
        status?: string;
        search?: string;
      } = {}
    ): Promise<ExportResponse> => {
      const { data, error } = await get('/products/export', {
        params: { query: params },
      });

      if (error) handleError(error);
      if (!data) throw new Error('No export data received');

      return data;
    },
  });
};

// Populate dummy data mutation
export const usePopulateDummyData = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<{ message: string; count: number }> => {
      const { data, error } = await post('/products/populate-dummy', {});

      if (error) handleError(error);
      if (!data) throw new Error('No response received');

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({ queryKey: productKeys.categories() });
    },
  });
};
