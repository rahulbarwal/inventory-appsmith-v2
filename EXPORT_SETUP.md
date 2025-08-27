# Inventory Export Functionality Setup

The inventory export functionality allows users to export product data in CSV or Excel format. Files are stored in Supabase Storage and users receive signed URLs for secure downloads.

## Environment Variables Required

Add the following environment variables to your `.env` file in the backend directory:

```bash
# Supabase Configuration for Inventory Export
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key  
SUPABASE_STORAGE_BUCKET=inventory-exports
```

## Supabase Storage Setup

1. **Create Storage Bucket**: In your Supabase dashboard, create a storage bucket named `inventory-exports`

2. **Configure Bucket Policies**: Set up proper Row Level Security (RLS) policies:

   ```sql
   -- Allow authenticated users to upload files
   CREATE POLICY "Allow authenticated uploads" ON storage.objects 
   FOR INSERT WITH CHECK (auth.role() = 'authenticated');

   -- Allow public access to files (for signed URLs)
   CREATE POLICY "Allow public access" ON storage.objects 
   FOR SELECT USING (bucket_id = 'inventory-exports');
   ```

3. **Bucket Configuration**: Ensure the bucket is configured for:
   - File uploads up to reasonable size limits (e.g., 10MB)
   - Automatic cleanup of old files if desired

## Features

- **Dual Format Support**: Export as CSV or Excel (XLSX)
- **Filter Integration**: Exports respect current page filters (category, status, search)
- **Rich Excel Features**: Excel exports include formatting, low-stock highlighting, and auto-filters
- **Secure Downloads**: Files are stored in Supabase Storage with 24-hour signed URLs
- **Error Handling**: Comprehensive error messages for storage, network, and validation issues
- **Automatic Cleanup**: Temporary files are automatically cleaned up after processing

## Usage

Users can export inventory data through the Export dropdown in the Inventory Management page:

1. Apply desired filters (category, status, search)
2. Click the "Export" dropdown button
3. Choose "Export as CSV" or "Export as Excel"
4. File will automatically download when ready

## Export Contents

Both CSV and Excel exports include:
- Product Name
- SKU
- Category
- Current Stock
- Low Stock Threshold
- Status
- Image URL
- Created Date
- Last Updated Date

Excel exports additionally feature:
- Header row styling
- Low-stock rows highlighted in light red
- Auto-filter enabled
- Proper column widths