import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** True when the Supabase environment variables are present. */
export const isSupabaseConfigured = Boolean(url && anonKey && !url.includes('your-project-ref'));

/**
 * Single Supabase client (anon key only — the service-role key must never be
 * shipped to the browser). When env vars are missing a placeholder client is
 * created so the public site still renders and pages can show a setup notice.
 */
export const supabase: SupabaseClient = createClient(
  isSupabaseConfigured ? url! : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? anonKey! : 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
);

/** Normalises Supabase/PostgREST errors into user-facing messages. */
export function friendlyError(error: unknown): string {
  if (!isSupabaseConfigured) {
    return 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.';
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'You are offline. Live information is unavailable and changes were not saved.';
  }
  const e = error as { message?: string; code?: string } | null;
  const msg = e?.message ?? 'Something went wrong. Please try again.';
  if (e?.code === '23505') return 'A record with the same details already exists.';
  if (e?.code === '23514') return 'One of the values is not allowed. Please check the form.';
  if (e?.code === '23503') return 'This record is linked to other records and cannot be changed this way.';
  if (e?.code === '42501' || /row-level security/i.test(msg)) return 'You do not have permission to perform this action.';
  if (/Failed to fetch/i.test(msg)) return 'Unable to reach the server. Check your internet connection.';
  return msg;
}
