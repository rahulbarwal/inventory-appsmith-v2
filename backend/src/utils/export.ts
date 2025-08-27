import { createObjectCsvWriter } from 'csv-writer';
import ExcelJS from 'exceljs';
import { createClient } from '@supabase/supabase-js';
import { readFileSync, unlinkSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { log } from './logger';
import type { Product } from '../db/schema';

// Initialize Supabase client lazily
function getSupabaseClient() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Supabase configuration not found. Export functionality is not available.'
    );
  }

  return createClient(supabaseUrl, supabaseKey);
}

export interface ExportOptions {
  format: 'csv' | 'excel';
  data: Product[];
  filename?: string;
}

export interface ExportResult {
  downloadUrl: string;
  filename: string;
  expiresAt: string;
}

/**
 * Generate a unique filename with timestamp
 */
function generateFilename(
  format: 'csv' | 'excel',
  customName?: string
): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const basename = customName || 'inventory-export';
  const extension = format === 'excel' ? 'xlsx' : 'csv';
  return `${basename}-${timestamp}.${extension}`;
}

/**
 * Generate CSV content from product data
 */
async function generateCSV(
  products: Product[],
  filepath: string
): Promise<void> {
  const csvWriter = createObjectCsvWriter({
    path: filepath,
    header: [
      { id: 'name', title: 'Product Name' },
      { id: 'sku', title: 'SKU' },
      { id: 'category', title: 'Category' },
      { id: 'stock', title: 'Current Stock' },
      { id: 'stockThreshold', title: 'Low Stock Threshold' },
      { id: 'status', title: 'Status' },
      { id: 'imageUrl', title: 'Image URL' },
      { id: 'createdAt', title: 'Created Date' },
      { id: 'updatedAt', title: 'Last Updated' },
    ],
    encoding: 'utf8',
  });

  // Format data for CSV export
  const csvData = products.map(product => ({
    name: product.name,
    sku: product.sku,
    category: product.category,
    stock: product.stock,
    stockThreshold: product.stockThreshold,
    status: product.status,
    imageUrl: product.imageUrl || '',
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  }));

  await csvWriter.writeRecords(csvData);
  log.info(`CSV file generated: ${filepath}`);
}

/**
 * Generate Excel content from product data
 */
async function generateExcel(
  products: Product[],
  filepath: string
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Inventory Export');

  // Define columns
  worksheet.columns = [
    { header: 'Product Name', key: 'name', width: 30 },
    { header: 'SKU', key: 'sku', width: 15 },
    { header: 'Category', key: 'category', width: 20 },
    { header: 'Current Stock', key: 'stock', width: 15 },
    { header: 'Low Stock Threshold', key: 'stockThreshold', width: 20 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Image URL', key: 'imageUrl', width: 40 },
    { header: 'Created Date', key: 'createdAt', width: 20 },
    { header: 'Last Updated', key: 'updatedAt', width: 20 },
  ];

  // Style the header row
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' },
  };

  // Add data rows
  products.forEach(product => {
    const row = worksheet.addRow({
      name: product.name,
      sku: product.sku,
      category: product.category,
      stock: product.stock,
      stockThreshold: product.stockThreshold,
      status: product.status,
      imageUrl: product.imageUrl || '',
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    });

    // Highlight low stock rows
    if (product.stock <= product.stockThreshold) {
      row.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFCCCC' }, // Light red background
      };
    }
  });

  // Auto-filter
  worksheet.autoFilter = {
    from: 'A1',
    to: {
      row: products.length + 1,
      column: worksheet.columns.length,
    },
  };

  // Save the workbook
  await workbook.xlsx.writeFile(filepath);
  log.info(`Excel file generated: ${filepath}`);
}

/**
 * Upload file to Supabase storage and return signed URL
 */
async function uploadToSupabase(
  filepath: string,
  filename: string
): Promise<{ downloadUrl: string; expiresAt: string }> {
  const bucketName = process.env.SUPABASE_STORAGE_BUCKET || 'inventory-exports';

  try {
    // Read the file
    const fileBuffer = readFileSync(filepath);

    // Upload to Supabase
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(filename, fileBuffer, {
        contentType: filename.endsWith('.xlsx')
          ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          : 'text/csv',
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      log.error(`Error uploading to Supabase: ${error.message}`);

      // Handle specific Supabase errors
      if (error.message?.includes('Bucket not found')) {
        throw new Error(
          'Storage bucket not configured. Please contact support.'
        );
      } else if (error.message?.includes('Row level security')) {
        throw new Error(
          'Storage access not configured. Please contact support.'
        );
      } else if (error.message?.includes('payload too large')) {
        throw new Error(
          'Export file too large. Please try with fewer products.'
        );
      }

      throw new Error(`Failed to upload file: ${error.message}`);
    }

    if (!data?.path) {
      throw new Error('Upload completed but no file path returned');
    }

    log.info(`File uploaded to Supabase: ${data.path}`);

    // Generate signed URL (valid for 24 hours)
    const expiresIn = 24 * 60 * 60; // 24 hours in seconds
    const { data: urlData, error: urlError } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(data.path, expiresIn);

    if (urlError) {
      log.error(`Error creating signed URL: ${urlError.message}`);
      throw new Error(`Failed to create download URL: ${urlError.message}`);
    }

    if (!urlData?.signedUrl) {
      throw new Error('Signed URL generation completed but no URL returned');
    }

    const expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();

    return {
      downloadUrl: urlData.signedUrl,
      expiresAt,
    };
  } catch (error) {
    log.error(
      `Error in uploadToSupabase: ${error instanceof Error ? error.message : String(error)}`
    );

    // Re-throw with more context if it's not already our custom error
    if (error instanceof Error && !error.message.startsWith('Failed to')) {
      throw new Error(`Storage operation failed: ${error.message}`);
    }

    throw error;
  }
}

/**
 * Main export function
 */
export async function exportProductsToFile(
  options: ExportOptions
): Promise<ExportResult> {
  // Validate options
  if (!options || typeof options !== 'object') {
    throw new Error('Invalid export options provided');
  }

  const { format, data, filename: customFilename } = options;

  // Validate format
  if (!format || !['csv', 'excel'].includes(format)) {
    throw new Error('Export format must be either "csv" or "excel"');
  }

  // Validate data
  if (!data || !Array.isArray(data)) {
    throw new Error('No data provided for export');
  }

  if (data.length === 0) {
    throw new Error('No products found to export');
  }

  // Validate data structure (check first item has required fields)
  const firstItem = data[0];
  const requiredFields = [
    'id',
    'name',
    'sku',
    'category',
    'stock',
    'stockThreshold',
    'status',
  ];
  const missingFields = requiredFields.filter(field => !(field in firstItem));

  if (missingFields.length > 0) {
    throw new Error(
      `Invalid product data: missing fields ${missingFields.join(', ')}`
    );
  }

  // Check if we have required environment variables
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    throw new Error(
      'Supabase configuration not found. Export functionality is not available.'
    );
  }

  const filename = generateFilename(format, customFilename);
  const tempDir = tmpdir();
  const filepath = join(tempDir, filename);

  try {
    log.info(
      `Starting ${format.toUpperCase()} export with ${data.length} products`
    );

    // Generate the file
    if (format === 'csv') {
      await generateCSV(data, filepath);
    } else if (format === 'excel') {
      await generateExcel(data, filepath);
    } else {
      throw new Error(`Unsupported export format: ${format}`);
    }

    // Verify file was created and has content
    try {
      const stats = await import('fs').then(fs => fs.promises.stat(filepath));
      if (stats.size === 0) {
        throw new Error('Generated export file is empty');
      }
      log.debug(`Generated file size: ${stats.size} bytes`);
    } catch (statError) {
      throw new Error(`Failed to verify generated file: ${statError}`);
    }

    // Upload to Supabase and get signed URL
    const { downloadUrl, expiresAt } = await uploadToSupabase(
      filepath,
      filename
    );

    log.info(
      `Export completed successfully: ${filename} (${data.length} products)`
    );

    return {
      downloadUrl,
      filename,
      expiresAt,
    };
  } catch (error) {
    log.error(
      `Export failed: ${error instanceof Error ? error.message : String(error)}`
    );

    // Enhance error messages for common issues
    if (error instanceof Error) {
      if (error.message.includes('ENOSPC')) {
        throw new Error('Insufficient disk space to generate export file');
      } else if (error.message.includes('EACCES')) {
        throw new Error('Permission denied when creating export file');
      } else if (error.message.includes('timeout')) {
        throw new Error(
          'Export operation timed out. Please try with fewer products.'
        );
      }
    }

    throw error;
  } finally {
    // Clean up temporary file
    try {
      unlinkSync(filepath);
      log.debug(`Temporary file cleaned up: ${filepath}`);
    } catch (cleanupError) {
      log.warn(
        `Failed to cleanup temporary file: ${cleanupError instanceof Error ? cleanupError.message : String(cleanupError)}`
      );
    }
  }
}
