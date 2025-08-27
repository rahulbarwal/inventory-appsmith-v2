import React, { useState, useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from './dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select';
import { Button } from './button';
import { Input } from './input';
import { Badge } from './badge';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Separator } from './separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import { Alert, AlertDescription } from './alert';
import {
  Settings,
  Package,
  AlertTriangle,
  Save,
  RotateCcw,
  Info,
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  category: string;
  stock: number;
  stockThreshold: number;
}

interface CategoryThresholdData {
  category: string;
  threshold: number;
  productCount: number;
  lowStockCount: number;
}

interface ThresholdManagementDialogProps {
  products: Product[];
  onUpdateThresholds: (
    updates: Array<{ id: string; stockThreshold: number }>
  ) => Promise<void>;
  trigger?: React.ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

// Form schemas
const categoryThresholdSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  threshold: z
    .number()
    .min(0, 'Threshold must be 0 or greater')
    .max(9999, 'Threshold too large'),
});

const bulkThresholdSchema = z.object({
  applyToAll: z.boolean().default(false),
  threshold: z
    .number()
    .min(0, 'Threshold must be 0 or greater')
    .max(9999, 'Threshold too large'),
});

type CategoryThresholdFormData = z.infer<typeof categoryThresholdSchema>;
type BulkThresholdFormData = z.infer<typeof bulkThresholdSchema>;

export const ThresholdManagementDialog: React.FC<
  ThresholdManagementDialogProps
> = ({ products, onUpdateThresholds, trigger, isOpen, onOpenChange }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState('category');

  // Analyze products by category
  const categoryData: CategoryThresholdData[] = useMemo(() => {
    const categories = new Map<string, CategoryThresholdData>();

    products.forEach(product => {
      const existing = categories.get(product.category);
      const isLowStock = product.stock <= product.stockThreshold;

      if (existing) {
        existing.productCount++;
        if (isLowStock) existing.lowStockCount++;
      } else {
        categories.set(product.category, {
          category: product.category,
          threshold: product.stockThreshold, // Use first product's threshold as default
          productCount: 1,
          lowStockCount: isLowStock ? 1 : 0,
        });
      }
    });

    return Array.from(categories.values()).sort((a, b) =>
      a.category.localeCompare(b.category)
    );
  }, [products]);

  // Forms
  const categoryForm = useForm<CategoryThresholdFormData>({
    resolver: zodResolver(categoryThresholdSchema),
    defaultValues: {
      category: '',
      threshold: 10,
    },
  });

  const bulkForm = useForm<BulkThresholdFormData>({
    resolver: zodResolver(bulkThresholdSchema),
    defaultValues: {
      applyToAll: false,
      threshold: 10,
    },
  });

  // Handlers
  const handleCategoryThresholdUpdate = useCallback(
    async (data: CategoryThresholdFormData) => {
      setIsUpdating(true);
      try {
        const productsToUpdate = products
          .filter(p => p.category === data.category)
          .map(p => ({ id: p.id, stockThreshold: data.threshold }));

        await onUpdateThresholds(productsToUpdate);

        toast.success(`Updated threshold for ${data.category}`, {
          description: `Set to ${data.threshold} for ${productsToUpdate.length} products`,
        });

        categoryForm.reset();
      } catch (error) {
        console.error('Failed to update category thresholds:', error);
        toast.error('Failed to update thresholds');
      } finally {
        setIsUpdating(false);
      }
    },
    [products, onUpdateThresholds, categoryForm]
  );

  const handleBulkThresholdUpdate = useCallback(
    async (data: BulkThresholdFormData) => {
      setIsUpdating(true);
      try {
        const productsToUpdate = products.map(p => ({
          id: p.id,
          stockThreshold: data.threshold,
        }));

        await onUpdateThresholds(productsToUpdate);

        toast.success(`Updated thresholds for all products`, {
          description: `Set to ${data.threshold} for ${productsToUpdate.length} products`,
        });

        bulkForm.reset();
      } catch (error) {
        console.error('Failed to update bulk thresholds:', error);
        toast.error('Failed to update thresholds');
      } finally {
        setIsUpdating(false);
      }
    },
    [products, onUpdateThresholds, bulkForm]
  );

  const handleResetCategoryDefaults = useCallback(() => {
    const defaultThresholds = {
      Electronics: 15,
      Clothing: 20,
      Books: 5,
      Furniture: 3,
      'Office Supplies': 25,
      'Food & Beverages': 50,
      'Health & Beauty': 30,
      'Sports & Outdoors': 10,
    };

    const updates: Array<{ id: string; stockThreshold: number }> = [];

    products.forEach(product => {
      const defaultThreshold =
        defaultThresholds[product.category as keyof typeof defaultThresholds] ||
        10;
      if (product.stockThreshold !== defaultThreshold) {
        updates.push({ id: product.id, stockThreshold: defaultThreshold });
      }
    });

    if (updates.length === 0) {
      toast.info('All products already have recommended thresholds');
      return;
    }

    setIsUpdating(true);
    onUpdateThresholds(updates)
      .then(() => {
        toast.success(`Reset thresholds to recommended defaults`, {
          description: `Updated ${updates.length} products`,
        });
      })
      .catch(error => {
        console.error('Failed to reset thresholds:', error);
        toast.error('Failed to reset thresholds');
      })
      .finally(() => {
        setIsUpdating(false);
      });
  }, [products, onUpdateThresholds]);

  const getTotalLowStockCount = () => {
    return products.filter(p => p.stock <= p.stockThreshold).length;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Threshold Management
          </DialogTitle>
          <DialogDescription>
            Configure stock thresholds by category or apply bulk changes to
            optimize inventory alerts.
          </DialogDescription>
        </DialogHeader>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Total Products
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{categoryData.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Low Stock Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold text-red-600">
                  {getTotalLowStockCount()}
                </div>
                {getTotalLowStockCount() > 0 && (
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="category">By Category</TabsTrigger>
            <TabsTrigger value="bulk">Bulk Operations</TabsTrigger>
          </TabsList>

          <TabsContent value="category" className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Update thresholds for all products within a specific category.
                This will override individual product thresholds.
              </AlertDescription>
            </Alert>

            {/* Category Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Category Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {categoryData.map(cat => (
                    <div
                      key={cat.category}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium">{cat.category}</div>
                          <div className="text-sm text-muted-foreground">
                            {cat.productCount} products
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {cat.lowStockCount > 0 && (
                          <Badge variant="destructive" className="text-xs">
                            {cat.lowStockCount} low stock
                          </Badge>
                        )}
                        <Badge variant="outline">
                          Threshold: {cat.threshold}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Category Threshold Form */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Update Category Threshold
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...categoryForm}>
                  <form
                    onSubmit={categoryForm.handleSubmit(
                      handleCategoryThresholdUpdate
                    )}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={categoryForm.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {categoryData.map(cat => (
                                  <SelectItem
                                    key={cat.category}
                                    value={cat.category}
                                  >
                                    {cat.category} ({cat.productCount} products)
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={categoryForm.control}
                        name="threshold"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>New Threshold</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                {...field}
                                onChange={e =>
                                  field.onChange(Number(e.target.value))
                                }
                                min="0"
                                max="9999"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={isUpdating}
                      className="w-full"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {isUpdating ? 'Updating...' : 'Update Category Threshold'}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bulk" className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Apply threshold changes to multiple products at once. Use with
                caution as this will override individual settings.
              </AlertDescription>
            </Alert>

            {/* Bulk Operations */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Bulk Threshold Update
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...bulkForm}>
                  <form
                    onSubmit={bulkForm.handleSubmit(handleBulkThresholdUpdate)}
                    className="space-y-4"
                  >
                    <FormField
                      control={bulkForm.control}
                      name="threshold"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>New Threshold for All Products</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              onChange={e =>
                                field.onChange(Number(e.target.value))
                              }
                              min="0"
                              max="9999"
                              placeholder="Enter threshold value"
                            />
                          </FormControl>
                          <FormMessage />
                          <p className="text-xs text-muted-foreground">
                            This will update the threshold for all{' '}
                            {products.length} products
                          </p>
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      disabled={isUpdating}
                      className="w-full"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {isUpdating ? 'Updating...' : 'Apply to All Products'}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Separator />

            {/* Reset to Defaults */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Reset to Recommended Defaults
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  Reset all product thresholds to category-specific recommended
                  values:
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                  <div>Electronics: 15</div>
                  <div>Clothing: 20</div>
                  <div>Books: 5</div>
                  <div>Furniture: 3</div>
                  <div>Office Supplies: 25</div>
                  <div>Food & Beverages: 50</div>
                  <div>Health & Beauty: 30</div>
                  <div>Others: 10</div>
                </div>
                <Button
                  variant="outline"
                  onClick={handleResetCategoryDefaults}
                  disabled={isUpdating}
                  className="w-full"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  {isUpdating
                    ? 'Resetting...'
                    : 'Reset to Recommended Defaults'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
