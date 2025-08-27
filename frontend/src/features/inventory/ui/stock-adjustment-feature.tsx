import React, { useCallback, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { StockAdjustmentControls } from '@/shared/ui';
import { useAdjustStock, productKeys, type Product } from '@/entities/product';

interface StockAdjustmentFeatureProps {
  product: Product;
  variant?: 'inline' | 'compact' | 'full';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showCurrentStock?: boolean;
  onSuccess?: (updatedProduct: Product) => void;
  onError?: (error: Error) => void;
}

export const StockAdjustmentFeature: React.FC<StockAdjustmentFeatureProps> = ({
  product,
  variant = 'inline',
  size = 'md',
  className,
  showCurrentStock = true,
  onSuccess,
  onError,
}) => {
  const queryClient = useQueryClient();
  const adjustStockMutation = useAdjustStock();
  const [optimisticStock, setOptimisticStock] = useState(product.stock);

  const handleAdjustStock = useCallback(
    async (adjustment: number) => {
      const newStock = Math.max(0, product.stock + adjustment);

      // Optimistic update
      setOptimisticStock(newStock);

      // Update query cache optimistically
      queryClient.setQueryData(
        productKeys.detail(product.id),
        (oldData: Product | undefined) => {
          if (!oldData) return oldData;
          return { ...oldData, stock: newStock };
        }
      );

      // Update products list cache optimistically
      queryClient.setQueryData(['products', 'list'], (oldData: unknown) => {
        if (!oldData || typeof oldData !== 'object' || !('data' in oldData))
          return oldData;
        const data = oldData as { data?: Product[] };
        if (!data.data) return oldData;
        return {
          ...oldData,
          data: data.data.map((p: Product) =>
            p.id === product.id ? { ...p, stock: newStock } : p
          ),
        };
      });

      try {
        const updatedProduct = await adjustStockMutation.mutateAsync({
          id: product.id,
          adjustment,
        });

        // Success feedback
        const action = adjustment > 0 ? 'increased' : 'decreased';
        const absAdjustment = Math.abs(adjustment);
        toast.success(
          `Stock ${action} by ${absAdjustment} unit${absAdjustment !== 1 ? 's' : ''}`,
          {
            description: `${product.name}: ${product.stock} → ${updatedProduct.stock}`,
          }
        );

        onSuccess?.(updatedProduct);

        // Update optimistic state to actual value
        setOptimisticStock(updatedProduct.stock);
      } catch (error) {
        // Revert optimistic updates on error
        setOptimisticStock(product.stock);

        queryClient.setQueryData(
          productKeys.detail(product.id),
          (oldData: Product | undefined) => {
            if (!oldData) return oldData;
            return { ...oldData, stock: product.stock };
          }
        );

        queryClient.setQueryData(['products', 'list'], (oldData: unknown) => {
          if (!oldData || typeof oldData !== 'object' || !('data' in oldData))
            return oldData;
          const data = oldData as { data?: Product[] };
          if (!data.data) return oldData;
          return {
            ...oldData,
            data: data.data.map((p: Product) =>
              p.id === product.id ? { ...p, stock: product.stock } : p
            ),
          };
        });

        const errorMessage =
          error instanceof Error ? error.message : 'Failed to adjust stock';
        toast.error('Stock adjustment failed', {
          description: errorMessage,
        });

        onError?.(error instanceof Error ? error : new Error(errorMessage));
      }
    },
    [product, adjustStockMutation, queryClient, onSuccess, onError]
  );

  return (
    <StockAdjustmentControls
      currentStock={optimisticStock}
      onAdjustStock={handleAdjustStock}
      disabled={adjustStockMutation.isPending}
      variant={variant}
      size={size}
      className={className}
      showCurrentStock={showCurrentStock}
    />
  );
};
