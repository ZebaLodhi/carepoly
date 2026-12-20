import { cookies } from 'next/headers';
import { io } from 'next/cache';
import { createServerClient } from '@supabase/ssr';

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export function isAuthConfigured() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

/**
 * Supabase client that acts as the signed-in user (row level security applies).
 * Create a new one per request; never share it between requests.
 */
export async function createSupabaseServerClient() {
  // Read cookies first so anything user-specific always renders per request,
  // even in an environment without Supabase settings.
  const cookieStore = await cookies();
  // Supabase compares the session expiry with the current time; tell Next.js
  // that request-time work follows so it doesn't flag the clock read.
  await io();
  if (!isAuthConfigured()) return null;

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot set cookies. proxy.js refreshes the session instead.
        }
      },
    },
  });
}
