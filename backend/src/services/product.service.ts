import type { FastifyInstance } from 'fastify';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { Product, NewProduct } from '../db/schema';
import type * as schema from '../db/schema';
import {
  productRepo,
  type ProductFilters,
  type ProductSort,
  type ProductPagination,
} from '../repositories/product.repo';
import { log, exportProductsToFile } from '../utils/index';

// Dummy products for populate functionality
const DUMMY_PRODUCTS: Omit<NewProduct, 'id' | 'createdAt' | 'updatedAt'>[] = [
  // Tech Products
  {
    name: 'Gaming Laptop RTX 4080',
    sku: 'LAPTOP-GAME-001',
    category: 'Electronics',
    stock: 12,
    stockThreshold: 3,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500',
  },
  {
    name: 'Curved Gaming Monitor 32"',
    sku: 'MON-CURV-32',
    category: 'Electronics',
    stock: 8,
    stockThreshold: 2,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500',
  },
  {
    name: 'RGB Mechanical Keyboard',
    sku: 'KB-RGB-001',
    category: 'Electronics',
    stock: 35,
    stockThreshold: 10,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500',
  },
  {
    name: 'Precision Gaming Mouse',
    sku: 'MOUSE-GAME-001',
    category: 'Electronics',
    stock: 45,
    stockThreshold: 12,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500',
  },
  {
    name: 'USB-C Hub 7-in-1',
    sku: 'HUB-USBC-7',
    category: 'Electronics',
    stock: 60,
    stockThreshold: 15,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=500',
  },
  {
    name: 'Noise Cancelling Headphones',
    sku: 'HP-NC-001',
    category: 'Electronics',
    stock: 25,
    stockThreshold: 5,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500',
  },
  {
    name: 'Webcam 4K HD',
    sku: 'CAM-4K-001',
    category: 'Electronics',
    stock: 30,
    stockThreshold: 8,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1585435557343-3b092031e3ac?w=500',
  },
  {
    name: 'Portable SSD 1TB',
    sku: 'SSD-PORT-1T',
    category: 'Electronics',
    stock: 40,
    stockThreshold: 10,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=500',
  },
  {
    name: 'Wireless Charging Pad',
    sku: 'CHG-WL-001',
    category: 'Electronics',
    stock: 55,
    stockThreshold: 15,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=500',
  },
  {
    name: 'Bluetooth Speaker Portable',
    sku: 'SPK-BT-001',
    category: 'Electronics',
    stock: 50,
    stockThreshold: 12,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500',
  },

  // Office & Workspace
  {
    name: 'Executive Leather Chair',
    sku: 'CHAIR-EXEC-001',
    category: 'Furniture',
    stock: 15,
    stockThreshold: 3,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1549497538-303791108f95?w=500',
  },
  {
    name: 'Height Adjustable Desk',
    sku: 'DESK-ADJ-001',
    category: 'Furniture',
    stock: 10,
    stockThreshold: 2,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500',
  },
  {
    name: 'Monitor Stand Dual',
    sku: 'STAND-MON-2',
    category: 'Furniture',
    stock: 25,
    stockThreshold: 5,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500',
  },
  {
    name: 'Desk Organizer Bamboo',
    sku: 'ORG-BAMB-001',
    category: 'Office Supplies',
    stock: 80,
    stockThreshold: 20,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=500',
  },
  {
    name: 'LED Desk Lamp',
    sku: 'LAMP-LED-001',
    category: 'Office Supplies',
    stock: 35,
    stockThreshold: 8,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500',
  },
  {
    name: 'Planner & Journal Set',
    sku: 'PLAN-JOUR-001',
    category: 'Office Supplies',
    stock: 120,
    stockThreshold: 25,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500',
  },
  {
    name: 'Gel Pen Set 12 Colors',
    sku: 'PEN-GEL-12',
    category: 'Office Supplies',
    stock: 200,
    stockThreshold: 40,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=500',
  },
  {
    name: 'Sticky Notes Assorted',
    sku: 'NOTES-ASST-001',
    category: 'Office Supplies',
    stock: 150,
    stockThreshold: 30,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=500',
  },
  {
    name: 'Document Holder Vertical',
    sku: 'HOLD-DOC-001',
    category: 'Office Supplies',
    stock: 45,
    stockThreshold: 10,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=500',
  },
  {
    name: 'Wireless Presenter Remote',
    sku: 'PRES-WL-001',
    category: 'Electronics',
    stock: 20,
    stockThreshold: 4,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=500',
  },

  // Fashion & Lifestyle
  {
    name: 'Premium Cotton T-Shirt',
    sku: 'TSHIRT-PREM-001',
    category: 'Clothing',
    stock: 100,
    stockThreshold: 20,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
  },
  {
    name: 'Slim Fit Chinos',
    sku: 'CHINO-SLIM-001',
    category: 'Clothing',
    stock: 75,
    stockThreshold: 15,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500',
  },
  {
    name: 'Zip-up Hoodie',
    sku: 'HOODIE-ZIP-001',
    category: 'Clothing',
    stock: 60,
    stockThreshold: 12,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500',
  },
  {
    name: 'Running Shoes',
    sku: 'SHOES-RUN-001',
    category: 'Clothing',
    stock: 40,
    stockThreshold: 8,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500',
  },
  {
    name: 'Trucker Hat',
    sku: 'HAT-TRUCK-001',
    category: 'Clothing',
    stock: 85,
    stockThreshold: 18,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500',
  },
  {
    name: 'Canvas Messenger Bag',
    sku: 'BAG-MESS-001',
    category: 'Clothing',
    stock: 30,
    stockThreshold: 6,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
  },

  // Health & Fitness
  {
    name: 'Yoga Mat Premium',
    sku: 'MAT-YOGA-001',
    category: 'Sports',
    stock: 35,
    stockThreshold: 8,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500',
  },
  {
    name: 'Resistance Bands Set',
    sku: 'BAND-RES-001',
    category: 'Sports',
    stock: 50,
    stockThreshold: 12,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500',
  },
  {
    name: 'Water Bottle Insulated',
    sku: 'BOT-H2O-001',
    category: 'Sports',
    stock: 80,
    stockThreshold: 20,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500',
  },
  {
    name: 'Fitness Tracker Watch',
    sku: 'WATCH-FIT-001',
    category: 'Electronics',
    stock: 25,
    stockThreshold: 5,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500',
  },
  {
    name: 'Protein Shaker Bottle',
    sku: 'SHAKE-PROT-001',
    category: 'Sports',
    stock: 70,
    stockThreshold: 18,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500',
  },

  // Home & Kitchen
  {
    name: 'Ceramic Coffee Mug Set',
    sku: 'MUG-CER-SET',
    category: 'Kitchen',
    stock: 60,
    stockThreshold: 15,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1514228742587-6b1558fcf93a?w=500',
  },
  {
    name: 'Stainless Steel Tumbler',
    sku: 'TUM-SS-001',
    category: 'Kitchen',
    stock: 45,
    stockThreshold: 10,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500',
  },
  {
    name: 'Bamboo Cutting Board',
    sku: 'BOARD-BAMB-001',
    category: 'Kitchen',
    stock: 40,
    stockThreshold: 8,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500',
  },
  {
    name: 'Glass Food Storage Set',
    sku: 'STORE-GLASS-SET',
    category: 'Kitchen',
    stock: 35,
    stockThreshold: 8,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500',
  },
  {
    name: 'Silicone Baking Mats',
    sku: 'MAT-BAKE-SIL',
    category: 'Kitchen',
    stock: 55,
    stockThreshold: 12,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500',
  },

  // Art & Craft
  {
    name: 'Watercolor Paint Set',
    sku: 'PAINT-WC-001',
    category: 'Art Supplies',
    stock: 30,
    stockThreshold: 6,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=500',
  },
  {
    name: 'Sketchbook A4 Premium',
    sku: 'SKETCH-A4-001',
    category: 'Art Supplies',
    stock: 50,
    stockThreshold: 12,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500',
  },
  {
    name: 'Colored Pencil Set 72pc',
    sku: 'PENCIL-COL-72',
    category: 'Art Supplies',
    stock: 25,
    stockThreshold: 5,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=500',
  },
  {
    name: 'Craft Knife Precision',
    sku: 'KNIFE-CRAFT-001',
    category: 'Art Supplies',
    stock: 40,
    stockThreshold: 8,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=500',
  },
  {
    name: 'Cutting Mat A3',
    sku: 'MAT-CUT-A3',
    category: 'Art Supplies',
    stock: 35,
    stockThreshold: 7,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=500',
  },

  // Books & Learning
  {
    name: 'React Development Guide',
    sku: 'BOOK-REACT-001',
    category: 'Books',
    stock: 30,
    stockThreshold: 6,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500',
  },
  {
    name: 'TypeScript Handbook',
    sku: 'BOOK-TS-001',
    category: 'Books',
    stock: 25,
    stockThreshold: 5,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500',
  },
  {
    name: 'Web Design Principles',
    sku: 'BOOK-WD-001',
    category: 'Books',
    stock: 35,
    stockThreshold: 7,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500',
  },
  {
    name: 'Database Systems Guide',
    sku: 'BOOK-DB-001',
    category: 'Books',
    stock: 20,
    stockThreshold: 4,
    status: 'active',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500',
  },
  {
    name: 'UI/UX Design Patterns',
    sku: 'BOOK-UX-001',
    category: 'Books',
    stock: 28,
    stockThreshold: 6,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500',
  },

  // Tools & Hardware
  {
    name: 'Precision Screwdriver Set',
    sku: 'SCREW-PREC-001',
    category: 'Tools',
    stock: 45,
    stockThreshold: 10,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500',
  },
  {
    name: 'Digital Multimeter',
    sku: 'MULTI-DIG-001',
    category: 'Tools',
    stock: 20,
    stockThreshold: 4,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500',
  },
  {
    name: 'Soldering Iron Kit',
    sku: 'SOLDER-KIT-001',
    category: 'Tools',
    stock: 15,
    stockThreshold: 3,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500',
  },
  {
    name: 'Wire Stripper Tool',
    sku: 'STRIP-WIRE-001',
    category: 'Tools',
    stock: 35,
    stockThreshold: 8,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500',
  },
  {
    name: 'Cable Tester Network',
    sku: 'TEST-NET-001',
    category: 'Tools',
    stock: 12,
    stockThreshold: 3,
    status: 'active',
    imageUrl:
      'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500',
  },

  // Low stock items for testing alerts
  {
    name: 'Emergency Backup Drive',
    sku: 'DRIVE-EMER-001',
    category: 'Electronics',
    stock: 2,
    stockThreshold: 5,
    status: 'active',
  },
  {
    name: 'Last Resort Cable',
    sku: 'CABLE-LAST-001',
    category: 'Electronics',
    stock: 1,
    stockThreshold: 3,
    status: 'active',
  },
  {
    name: 'Critical Component X',
    sku: 'COMP-CRIT-001',
    category: 'Electronics',
    stock: 3,
    stockThreshold: 10,
    status: 'active',
  },
  {
    name: 'Rare Vintage Item',
    sku: 'VINTAGE-001',
    category: 'Collectibles',
    stock: 1,
    stockThreshold: 2,
    status: 'active',
  },

  // Inactive/discontinued items
  {
    name: 'Old Model Laptop',
    sku: 'LAPTOP-OLD-002',
    category: 'Electronics',
    stock: 5,
    stockThreshold: 2,
    status: 'discontinued',
  },
  {
    name: 'Legacy Printer',
    sku: 'PRINT-LEG-001',
    category: 'Electronics',
    stock: 3,
    stockThreshold: 1,
    status: 'inactive',
  },
  {
    name: 'Discontinued Headset',
    sku: 'HEAD-DISC-001',
    category: 'Electronics',
    stock: 2,
    stockThreshold: 1,
    status: 'discontinued',
  },
];

export function makeProductService(app: FastifyInstance) {
  const repo =
    app.repositories.product ??
    productRepo(app.db as NodePgDatabase<typeof schema>);

  return {
    // Core CRUD operations
    list: async (
      filters: ProductFilters = {},
      sort: ProductSort = {},
      pagination: ProductPagination = {}
    ) => {
      log.info('Listing products with filters');
      return repo.findAll(filters, sort, pagination);
    },

    async get(id: string): Promise<Product> {
      log.info('Getting product by ID');
      const found = await repo.findById(id);
      if (!found) {
        throw new Error('Product not found');
      }
      return found;
    },

    async create(data: NewProduct): Promise<Product> {
      log.info('Creating product');

      // Check if SKU already exists
      const existing = await repo.findBySku(data.sku);
      if (existing) {
        throw new Error('SKU already exists');
      }

      return repo.create(data);
    },

    async update(id: string, changes: Partial<Product>): Promise<Product> {
      log.info('Updating product');

      // If updating SKU, check for conflicts
      if (changes.sku) {
        const existing = await repo.findBySku(changes.sku);
        if (existing && existing.id !== id) {
          throw new Error('SKU already exists');
        }
      }

      const updated = await repo.update(id, changes);
      if (!updated) {
        throw new Error('Product not found');
      }
      return updated;
    },

    async remove(id: string): Promise<void> {
      log.info('Removing product');
      const deleted = await repo.delete(id);
      if (!deleted) {
        throw new Error('Product not found');
      }
    },

    // Inventory-specific operations
    async adjustStock(id: string, adjustment: number): Promise<Product> {
      log.info('Adjusting stock');

      if (adjustment === 0) {
        throw new Error('Adjustment cannot be zero');
      }

      try {
        const updated = await repo.adjustStock(id, adjustment);
        if (!updated) {
          throw new Error('Product not found');
        }
        return updated;
      } catch (error) {
        if (
          error instanceof Error &&
          error.message === 'Stock cannot be negative'
        ) {
          throw new Error('Insufficient stock for this adjustment');
        }
        throw error;
      }
    },

    async getLowStockProducts(): Promise<Product[]> {
      log.info('Getting low stock products');
      return repo.findLowStock();
    },

    async getCategories(): Promise<string[]> {
      log.info('Getting product categories');
      return repo.getCategories();
    },

    async getTotalCount(): Promise<number> {
      log.info('Getting total product count');
      return repo.getTotalCount();
    },

    // Export functionality
    async exportProducts(
      filters: ProductFilters = {},
      format: 'csv' | 'excel' = 'csv'
    ): Promise<{
      downloadUrl: string;
      filename: string;
      expiresAt: string;
    }> {
      log.info('Exporting products');

      // Get all products matching filters (no pagination for export)
      const { data: products } = await repo.findAll(
        filters,
        {},
        { page: 1, limit: 10000 }
      );

      if (products.length === 0) {
        throw new Error('No products found to export');
      }

      // Use the export utility to generate file and upload to Supabase
      const result = await exportProductsToFile({
        format,
        data: products,
      });

      log.info(
        `Export completed: ${result.filename} with ${products.length} products`
      );

      return result;
    },

    // Populate dummy data for testing
    async populateDummyData(): Promise<{ message: string; count: number }> {
      log.info('Populating dummy data');

      try {
        const created = await repo.bulkCreate(DUMMY_PRODUCTS);
        log.info('Dummy data populated successfully');

        return {
          message: 'Dummy data populated successfully',
          count: created.length,
        };
      } catch (error) {
        log.error('Failed to populate dummy data');
        throw new Error('Failed to populate dummy data');
      }
    },
  };
}

export type ProductService = ReturnType<typeof makeProductService>;
