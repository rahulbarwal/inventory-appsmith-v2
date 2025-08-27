import React, { useState, useMemo, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  useProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  useAdjustStock,
  useExportProducts,
  usePopulateDummyData,
  type Product,
  type ProductQueryParams,
} from '@/entities/product';
import {
  Card,
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Badge,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Skeleton,
  Separator,
  ScrollArea,
  Alert,
  AlertDescription,
  LowStockAlert,
  ThresholdManagementDialog,
  useStockAlerts,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui';
import { StockAdjustmentFeature } from '@/features';
import {
  Plus,
  Search,
  Download,
  Database,
  Edit,
  Trash2,
  Package,
  AlertTriangle,
  Settings,
  Filter,
  ChevronDown,
  FileSpreadsheet,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

// Form schemas
const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  sku: z.string().min(1, 'SKU is required'),
  category: z.string().min(1, 'Category is required'),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  stock: z.number().min(0, 'Stock must be 0 or greater').default(0),
  stockThreshold: z
    .number()
    .min(0, 'Stock threshold must be 0 or greater')
    .default(10),
  status: z.enum(['active', 'inactive', 'discontinued']).default('active'),
});

const updateProductSchema = createProductSchema.partial().omit({ sku: true });
const stockAdjustmentSchema = z.object({
  adjustment: z
    .number()
    .int('Must be a whole number')
    .refine(val => val !== 0, 'Adjustment cannot be zero'),
});

type CreateProductFormData = z.infer<typeof createProductSchema>;
type UpdateProductFormData = z.infer<typeof updateProductSchema>;
type StockAdjustmentFormData = z.infer<typeof stockAdjustmentSchema>;

export const InventoryPage: React.FC = React.memo(() => {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null
  );
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [isThresholdDialogOpen, setIsThresholdDialogOpen] = useState(false);
  const [filters, setFilters] = useState<ProductQueryParams>({
    page: 1,
    limit: 20,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  // Queries and mutations
  const { data: productsData, isLoading, error } = useProducts(filters);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const adjustStock = useAdjustStock();
  const exportProducts = useExportProducts();
  const populateDummyData = usePopulateDummyData();

  // Stock alerts analysis
  const stockAlerts = useStockAlerts(productsData?.data || []);

  // Selected product
  const selectedProduct = useMemo(
    () => productsData?.data?.find(p => p.id === selectedProductId) || null,
    [productsData?.data, selectedProductId]
  );

  // Form handlers
  const createForm = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: '',
      sku: '',
      category: '',
      imageUrl: '',
      stock: 0,
      stockThreshold: 10,
      status: 'active',
    },
  });

  const updateForm = useForm<UpdateProductFormData>({
    resolver: zodResolver(updateProductSchema),
  });

  const stockForm = useForm<StockAdjustmentFormData>({
    resolver: zodResolver(stockAdjustmentSchema),
    defaultValues: { adjustment: 0 },
  });

  // Event handlers
  const handleCreateProduct = useCallback(
    async (data: CreateProductFormData) => {
      try {
        await createProduct.mutateAsync(data);
        setIsCreateModalOpen(false);
        createForm.reset();
        toast.success('Product created successfully');
      } catch (error) {
        console.error('Failed to create product:', error);
        toast.error('Failed to create product');
      }
    },
    [createProduct, createForm]
  );

  const handleUpdateProduct = useCallback(
    async (data: UpdateProductFormData) => {
      if (!selectedProduct) return;

      try {
        await updateProduct.mutateAsync({ id: selectedProduct.id, data });
        setIsEditModalOpen(false);
        updateForm.reset();
        toast.success('Product updated successfully');
      } catch (error) {
        console.error('Failed to update product:', error);
        toast.error('Failed to update product');
      }
    },
    [updateProduct, selectedProduct, updateForm]
  );

  const handleDeleteProduct = useCallback(
    async (productId: string) => {
      try {
        await deleteProduct.mutateAsync(productId);
        setSelectedProductId(null);
        toast.success('Product deleted successfully');
      } catch (error) {
        console.error('Failed to delete product:', error);
        toast.error('Failed to delete product');
      }
    },
    [deleteProduct]
  );

  const handleAdjustStock = useCallback(
    async (data: StockAdjustmentFormData) => {
      if (!selectedProduct) return;

      try {
        await adjustStock.mutateAsync({
          id: selectedProduct.id,
          adjustment: data.adjustment,
        });
        setIsStockModalOpen(false);
        stockForm.reset();
        toast.success('Stock adjusted successfully');
      } catch (error) {
        console.error('Failed to adjust stock:', error);
        toast.error('Failed to adjust stock');
      }
    },
    [adjustStock, selectedProduct, stockForm]
  );

  const handleExportProducts = useCallback(
    async (format: 'csv' | 'excel' = 'csv') => {
      try {
        // Show loading toast
        toast.promise(
          exportProducts.mutateAsync({
            format,
            category: filters.category,
            status: filters.status,
            search: filters.search,
          }),
          {
            loading: `Generating ${format.toUpperCase()} export...`,
            success: result => {
              // Create a temporary link element to trigger download
              const link = document.createElement('a');
              link.href = result.downloadUrl;
              link.download = result.filename;
              link.style.display = 'none';
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);

              return `Export completed! Downloaded ${result.filename}`;
            },
            error: error => {
              console.error('Failed to export products:', error);

              // Handle specific error types
              if (error?.message?.includes('No products found')) {
                return 'No products found to export. Try adjusting your filters.';
              } else if (error?.message?.includes('Failed to upload')) {
                return 'Export generation failed. Please try again.';
              } else if (error?.message?.includes('network')) {
                return 'Network error. Please check your connection and try again.';
              }

              return 'Export failed. Please try again.';
            },
          }
        );
      } catch (error) {
        // This catch block should not execute due to toast.promise handling,
        // but it's here as a fallback
        console.error('Unexpected error in export handler:', error);
      }
    },
    [exportProducts, filters]
  );

  const handlePopulateDummyData = useCallback(async () => {
    try {
      const result = await populateDummyData.mutateAsync();
      toast.success(`${result.count} dummy products added successfully`);
    } catch (error) {
      console.error('Failed to populate dummy data:', error);
      toast.error('Failed to populate dummy data');
    }
  }, [populateDummyData]);

  const handleBulkThresholdUpdate = useCallback(
    async (updates: Array<{ id: string; stockThreshold: number }>) => {
      try {
        await Promise.all(
          updates.map(update =>
            updateProduct.mutateAsync({
              id: update.id,
              data: { stockThreshold: update.stockThreshold },
            })
          )
        );
        toast.success(`Updated ${updates.length} product thresholds`);
      } catch (error) {
        console.error('Failed to update thresholds:', error);
        toast.error('Failed to update thresholds');
      }
    },
    [updateProduct]
  );

  const handleFilterChange = useCallback(
    (key: keyof ProductQueryParams, value: string | number | undefined) => {
      setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    },
    []
  );

  const handlePageChange = useCallback((page: number) => {
    setFilters(prev => ({ ...prev, page }));
  }, []);

  const handleRowSelect = useCallback(
    (product: Product) => {
      setSelectedProductId(product.id);
      // Pre-populate update form with selected product data
      updateForm.reset({
        name: product.name,
        category: product.category,
        imageUrl: product.imageUrl || '',
        stockThreshold: product.stockThreshold,
        status: product.status as 'active' | 'inactive' | 'discontinued',
      });
    },
    [updateForm]
  );

  const getStockStatusBadge = useCallback((product: Product) => {
    return (
      <LowStockAlert
        stock={product.stock}
        threshold={product.stockThreshold}
        productName={product.name}
        variant="badge"
        size="sm"
        showTooltip={true}
      />
    );
  }, []);

  const getStatusBadge = useCallback((status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default">Active</Badge>;
      case 'inactive':
        return <Badge variant="secondary">Inactive</Badge>;
      case 'discontinued':
        return <Badge variant="destructive">Discontinued</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  }, []);

  return (
    <>
      <Helmet>
        <title>Inventory Management | Inventory App</title>
      </Helmet>

      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Inventory Management</h1>
            <p className="text-muted-foreground">
              Manage your products, track stock levels, and monitor inventory.
            </p>
          </div>

          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={exportProducts.isPending}>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleExportProducts('csv')}>
                  <Download className="h-4 w-4 mr-2" />
                  Export as CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExportProducts('excel')}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Export as Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="outline"
              onClick={handlePopulateDummyData}
              disabled={populateDummyData.isPending}
            >
              <Database className="h-4 w-4 mr-2" />
              Add Sample Data
            </Button>

            <ThresholdManagementDialog
              products={productsData?.data || []}
              onUpdateThresholds={handleBulkThresholdUpdate}
              isOpen={isThresholdDialogOpen}
              onOpenChange={setIsThresholdDialogOpen}
              trigger={
                <Button variant="outline">
                  <Settings className="h-4 w-4 mr-2" />
                  Manage Thresholds
                </Button>
              }
            />

            <Dialog
              open={isCreateModalOpen}
              onOpenChange={setIsCreateModalOpen}
            >
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Product</DialogTitle>
                </DialogHeader>
                <Form {...createForm}>
                  <form
                    onSubmit={createForm.handleSubmit(handleCreateProduct)}
                    className="space-y-4"
                  >
                    <FormField
                      control={createForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Product Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter product name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={createForm.control}
                      name="sku"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SKU</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter SKU" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={createForm.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter category" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={createForm.control}
                        name="stock"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Initial Stock</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                {...field}
                                onChange={e =>
                                  field.onChange(Number(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={createForm.control}
                        name="stockThreshold"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Low Stock Threshold</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                {...field}
                                onChange={e =>
                                  field.onChange(Number(e.target.value))
                                }
                                min="0"
                                max="9999"
                                placeholder="10"
                              />
                            </FormControl>
                            <FormMessage />
                            <div className="text-xs text-muted-foreground">
                              Alert will trigger when stock falls to or below
                              this number
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={createForm.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="inactive">Inactive</SelectItem>
                              <SelectItem value="discontinued">
                                Discontinued
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsCreateModalOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createProduct.isPending}>
                        {createProduct.isPending
                          ? 'Creating...'
                          : 'Create Product'}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Error loading products:{' '}
              {error instanceof Error ? error.message : 'Unknown error'}
            </AlertDescription>
          </Alert>
        )}

        {/* Stock Alert Summary */}
        {stockAlerts.hasAnyAlerts && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="space-y-2">
              <div className="font-semibold">
                {stockAlerts.counts.needsAttention} products need attention
              </div>
              <div className="flex gap-4 text-sm">
                {stockAlerts.counts.outOfStock > 0 && (
                  <span>{stockAlerts.counts.outOfStock} out of stock</span>
                )}
                {stockAlerts.counts.critical > 0 && (
                  <span>{stockAlerts.counts.critical} critically low</span>
                )}
                {stockAlerts.counts.warning > 0 && (
                  <span>{stockAlerts.counts.warning} running low</span>
                )}
              </div>
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => setIsThresholdDialogOpen(true)}
              >
                <Settings className="h-3 w-3 mr-1" />
                Manage Thresholds
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Products List */}
          <div className="lg:col-span-2 space-y-4">
            {/* Filters */}
            <Card className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    value={filters.search || ''}
                    onChange={e =>
                      handleFilterChange('search', e.target.value || undefined)
                    }
                    className="pl-8"
                  />
                </div>

                <Select
                  value={filters.category || ''}
                  onValueChange={value =>
                    handleFilterChange('category', value || undefined)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Categories</SelectItem>
                    <SelectItem value="Electronics">Electronics</SelectItem>
                    <SelectItem value="Clothing">Clothing</SelectItem>
                    <SelectItem value="Books">Books</SelectItem>
                    <SelectItem value="Furniture">Furniture</SelectItem>
                    <SelectItem value="Office Supplies">
                      Office Supplies
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={filters.status || ''}
                  onValueChange={value =>
                    handleFilterChange('status', value || undefined)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="discontinued">Discontinued</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={`${filters.sortBy}-${filters.sortOrder}`}
                  onValueChange={value => {
                    const [sortBy, sortOrder] = value.split('-');
                    setFilters(prev => ({
                      ...prev,
                      sortBy: sortBy as
                        | 'name'
                        | 'sku'
                        | 'category'
                        | 'stock'
                        | 'createdAt',
                      sortOrder: sortOrder as 'asc' | 'desc',
                    }));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="createdAt-desc">Newest First</SelectItem>
                    <SelectItem value="createdAt-asc">Oldest First</SelectItem>
                    <SelectItem value="name-asc">Name A-Z</SelectItem>
                    <SelectItem value="name-desc">Name Z-A</SelectItem>
                    <SelectItem value="stock-desc">Highest Stock</SelectItem>
                    <SelectItem value="stock-asc">Lowest Stock</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </Card>

            {/* Stock Alert Filters */}
            {stockAlerts.hasAnyAlerts && (
              <Card className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">
                    Quick Filters by Stock Status
                  </span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
                    onClick={() => {
                      /* TODO: Implement filter */
                    }}
                  >
                    <Package className="h-3 w-3 mr-1" />
                    Out of Stock ({stockAlerts.counts.outOfStock})
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
                    onClick={() => {
                      /* TODO: Implement filter */
                    }}
                  >
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Critical Low ({stockAlerts.counts.critical})
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-yellow-600 hover:text-white transition-colors"
                    onClick={() => {
                      /* TODO: Implement filter */
                    }}
                  >
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Running Low ({stockAlerts.counts.warning})
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-muted-foreground hover:text-white transition-colors"
                    onClick={() => {
                      /* TODO: Implement filter */
                    }}
                  >
                    Show All Products ({stockAlerts.counts.total})
                  </Badge>
                </div>
              </Card>
            )}

            {/* Products Table */}
            <Card>
              <ScrollArea className="h-[600px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Stock Actions</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Stock Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      // Loading skeletons
                      Array.from({ length: 10 }).map((_, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Skeleton className="h-4 w-32" />
                          </TableCell>
                          <TableCell>
                            <Skeleton className="h-4 w-16" />
                          </TableCell>
                          <TableCell>
                            <Skeleton className="h-4 w-24" />
                          </TableCell>
                          <TableCell>
                            <Skeleton className="h-4 w-12" />
                          </TableCell>
                          <TableCell>
                            <Skeleton className="h-4 w-24" />
                          </TableCell>
                          <TableCell>
                            <Skeleton className="h-4 w-16" />
                          </TableCell>
                          <TableCell>
                            <Skeleton className="h-4 w-20" />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : productsData?.data?.length ? (
                      productsData.data.map(product => (
                        <TableRow
                          key={product.id}
                          className={`cursor-pointer hover:bg-muted/50 ${selectedProductId === product.id ? 'bg-muted' : ''}`}
                          onClick={() => handleRowSelect(product)}
                        >
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              {product.imageUrl && (
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                  className="h-8 w-8 rounded object-cover"
                                />
                              )}
                              <div>
                                <div className="flex items-center gap-2">
                                  {product.name}
                                  {(product.stock === 0 ||
                                    product.stock <=
                                      product.stockThreshold) && (
                                    <AlertTriangle className="h-3 w-3 text-red-500" />
                                  )}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {product.id}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{product.sku}</TableCell>
                          <TableCell>{product.category}</TableCell>
                          <TableCell className="font-mono text-center">
                            {product.stock}
                          </TableCell>
                          <TableCell>
                            <StockAdjustmentFeature
                              product={product}
                              variant="compact"
                              size="sm"
                              showCurrentStock={false}
                            />
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(product.status)}
                          </TableCell>
                          <TableCell>{getStockStatusBadge(product)}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <Package className="h-8 w-8 text-muted-foreground" />
                            <p className="text-muted-foreground">
                              No products found
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>

              {productsData && productsData.totalPages > 1 && (
                <div className="flex justify-center p-4">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={filters.page === 1}
                      onClick={() => handlePageChange(filters.page! - 1)}
                    >
                      Previous
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      Page {filters.page} of {productsData.totalPages} (
                      {productsData.total} total)
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={filters.page === productsData.totalPages}
                      onClick={() => handlePageChange(filters.page! + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Right Panel - Product Details */}
          <div className="space-y-4">
            <Card className="p-4">
              {selectedProduct ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">
                        {selectedProduct.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedProduct.sku}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Dialog
                        open={isEditModalOpen}
                        onOpenChange={setIsEditModalOpen}
                      >
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Edit Product</DialogTitle>
                          </DialogHeader>
                          <Form {...updateForm}>
                            <form
                              onSubmit={updateForm.handleSubmit(
                                handleUpdateProduct
                              )}
                              className="space-y-4"
                            >
                              <FormField
                                control={updateForm.control}
                                name="name"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Product Name</FormLabel>
                                    <FormControl>
                                      <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              <FormField
                                control={updateForm.control}
                                name="category"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Category</FormLabel>
                                    <FormControl>
                                      <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              <FormField
                                control={updateForm.control}
                                name="stockThreshold"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Low Stock Threshold</FormLabel>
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
                                    {field.value && selectedProduct && (
                                      <div className="text-xs text-muted-foreground mt-1">
                                        {selectedProduct.stock <=
                                        field.value ? (
                                          <span className="text-red-600 font-medium">
                                            Current stock (
                                            {selectedProduct.stock}) is below
                                            this threshold
                                          </span>
                                        ) : (
                                          <span className="text-green-600">
                                            Current stock (
                                            {selectedProduct.stock}) is above
                                            this threshold
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </FormItem>
                                )}
                              />

                              <FormField
                                control={updateForm.control}
                                name="status"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Status</FormLabel>
                                    <Select
                                      value={field.value}
                                      onValueChange={field.onChange}
                                    >
                                      <FormControl>
                                        <SelectTrigger>
                                          <SelectValue />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="active">
                                          Active
                                        </SelectItem>
                                        <SelectItem value="inactive">
                                          Inactive
                                        </SelectItem>
                                        <SelectItem value="discontinued">
                                          Discontinued
                                        </SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              <div className="flex justify-end gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => setIsEditModalOpen(false)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  type="submit"
                                  disabled={updateProduct.isPending}
                                >
                                  {updateProduct.isPending
                                    ? 'Updating...'
                                    : 'Update Product'}
                                </Button>
                              </div>
                            </form>
                          </Form>
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteProduct(selectedProduct.id)}
                        disabled={deleteProduct.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {selectedProduct.imageUrl && (
                    <img
                      src={selectedProduct.imageUrl}
                      alt={selectedProduct.name}
                      className="w-full h-48 object-cover rounded"
                    />
                  )}

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <label className="text-muted-foreground">Category</label>
                      <div>{selectedProduct.category}</div>
                    </div>
                    <div>
                      <label className="text-muted-foreground">Status</label>
                      <div>{getStatusBadge(selectedProduct.status)}</div>
                    </div>
                    <div>
                      <label className="text-muted-foreground">
                        Current Stock
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-semibold font-mono">
                          {selectedProduct.stock}
                        </span>
                        {getStockStatusBadge(selectedProduct)}
                      </div>
                    </div>
                    <div>
                      <label className="text-muted-foreground">
                        Low Stock Threshold
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {selectedProduct.stockThreshold}
                        </span>
                        {selectedProduct.stock <=
                          selectedProduct.stockThreshold && (
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {selectedProduct.stock <=
                        selectedProduct.stockThreshold ? (
                          <span className="text-red-600">
                            Below threshold - needs restocking
                          </span>
                        ) : (
                          <span className="text-green-600">
                            Above threshold - stock is healthy
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium mb-3">Stock Management</h4>

                    {/* Inline Stock Adjustment */}
                    <div className="mb-4">
                      <label className="text-sm text-muted-foreground mb-2 block">
                        Quick Adjustments
                      </label>
                      <StockAdjustmentFeature
                        product={selectedProduct}
                        variant="full"
                        size="md"
                        showCurrentStock={false}
                      />
                    </div>

                    {/* Advanced Modal Option */}
                    <Dialog
                      open={isStockModalOpen}
                      onOpenChange={setIsStockModalOpen}
                    >
                      <DialogTrigger asChild>
                        <Button variant="outline" className="w-full">
                          Advanced Stock Adjustment
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Advanced Stock Adjustment</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="p-4 bg-muted/50 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium">
                                {selectedProduct.name}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                SKU: {selectedProduct.sku}
                              </span>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-center">
                                <div className="text-2xl font-mono font-bold">
                                  {selectedProduct.stock}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  Current Stock
                                </div>
                              </div>
                              <div className="text-center">
                                <div className="text-sm font-medium">
                                  {selectedProduct.stockThreshold}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  Threshold
                                </div>
                              </div>
                              <div className="flex-1">
                                {getStockStatusBadge(selectedProduct)}
                              </div>
                            </div>
                          </div>

                          <Form {...stockForm}>
                            <form
                              onSubmit={stockForm.handleSubmit(
                                handleAdjustStock
                              )}
                              className="space-y-4"
                            >
                              <FormField
                                control={stockForm.control}
                                name="adjustment"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Stock Adjustment</FormLabel>
                                    <FormControl>
                                      <Input
                                        type="number"
                                        placeholder="Enter positive to increase, negative to decrease"
                                        {...field}
                                        onChange={e =>
                                          field.onChange(Number(e.target.value))
                                        }
                                      />
                                    </FormControl>
                                    <FormMessage />
                                    {field.value !== 0 && (
                                      <div className="text-sm text-muted-foreground">
                                        New stock will be:{' '}
                                        <span className="font-semibold">
                                          {Math.max(
                                            0,
                                            selectedProduct.stock +
                                              (field.value || 0)
                                          )}
                                        </span>
                                      </div>
                                    )}
                                  </FormItem>
                                )}
                              />

                              <div className="flex justify-end gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => setIsStockModalOpen(false)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  type="submit"
                                  disabled={adjustStock.isPending}
                                >
                                  {adjustStock.isPending
                                    ? 'Adjusting...'
                                    : 'Apply Adjustment'}
                                </Button>
                              </div>
                            </form>
                          </Form>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    <p>
                      Created:{' '}
                      {new Date(selectedProduct.createdAt).toLocaleString()}
                    </p>
                    <p>
                      Updated:{' '}
                      {new Date(selectedProduct.updatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Select a product to view details
                  </p>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </>
  );
});

InventoryPage.displayName = 'InventoryPage';
