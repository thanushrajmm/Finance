import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Cloud sync is optional: without both env vars the app behaves exactly as
// before (localStorage only, JSON export/import). See CLOUD_SYNC.md.
export const isCloudSyncConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isCloudSyncConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string)
  : null;
