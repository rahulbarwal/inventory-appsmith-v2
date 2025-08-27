export const envSchema = {
  type: 'object',
  properties: {
    APP_DATABASE_URL: { type: 'string' },
    NODE_ENV: { type: 'string', enum: ['development', 'production', 'test'] },
    SUPABASE_URL: { type: 'string' },
    SUPABASE_ANON_KEY: { type: 'string' },
    SUPABASE_STORAGE_BUCKET: { type: 'string', default: 'inventory-exports' },
  },
  required: ['APP_DATABASE_URL', 'SUPABASE_URL', 'SUPABASE_ANON_KEY'],
} as const;
