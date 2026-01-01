import { createClient, SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load .env - dotenv will look in current working directory and parent directories
dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL) {
  throw new Error('Missing SUPABASE_URL environment variable');
}

if (!SUPABASE_SERVICE_ROLE_KEY && !SUPABASE_ANON_KEY) {
  throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY or SUPABASE_ANON_KEY environment variable');
}

// Use service role key for backend (bypasses RLS)
// Use anon key if service role is not available (respects RLS)
const supabaseKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;

export const supabase: SupabaseClient = createClient(
  SUPABASE_URL,
  supabaseKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// Test connection
export const testConnection = async (): Promise<boolean> => {
  try {
    // Just test if we can connect - don't query tables (they might not exist yet)
    // We'll test with a simple query that won't fail if tables don't exist
    const { error } = await supabase.from('users').select('id').limit(0);
    
    // If error is about missing table, that's OK - migration might not be run yet
    if (error && error.code === '42P01') {
      console.log('⚠️  Supabase connected but tables not found. Please run the database migration.');
      console.log('   See: backend/supabase/migrations/001_initial_schema.sql');
      return true; // Connection works, just tables missing
    }
    
    if (error) {
      console.error('❌ Supabase connection error:', error.message);
      return false;
    }
    
    console.log('✅ Connected to Supabase successfully');
    return true;
  } catch (error: any) {
    console.error('❌ Failed to connect to Supabase:', error.message);
    return false;
  }
};

export default supabase;

