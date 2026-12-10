import { createClient, SupabaseClient } from '@supabase/supabase-js';

function normalizeSupabaseOrigin(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.origin : '';
  } catch {
    return '';
  }
}

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? '';
const supabaseUrl = normalizeSupabaseOrigin(rawSupabaseUrl);
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  supabaseUrl.startsWith('https://');

/**
 * Public Supabase client initialized strictly with the normalized root Project URL
 * and the public anon/publishable key.
 * Returns null if VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY are not configured.
 * Never expose service_role or secret keys in frontend code.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;
