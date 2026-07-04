import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import type { Database } from '@shared-types/database';

const fallbackSupabaseUrl = 'https://mdnyuctldzagopgtpcxn.supabase.co';
const fallbackSupabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1kbnl1Y3RsZHphZ29wZ3RwY3huIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxMzI0MTYsImV4cCI6MjA5ODcwODQxNn0.572FsLojDsEEe9mRFCbnYK8exwaFbKydL_Sc5vA8jxs';

const ensureSupabaseEnv = () => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    process.env.NEXT_PUBLIC_SUPABASE_URL = fallbackSupabaseUrl;
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = fallbackSupabaseAnonKey;
  }
};

export const createServerClient = () => {
  ensureSupabaseEnv();
  const cookieStore = cookies();
  return createServerComponentClient<Database>({ cookies: () => cookieStore });
};
