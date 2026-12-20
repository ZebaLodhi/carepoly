import { createClient } from '@supabase/supabase-js';

let serverClient = null;

export function getServerSupabase() {
  if (serverClient) return serverClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) return null;

  serverClient = createClient(url, serviceKey, {
    // skipAutoInitialize: no background session check, which would read the
    // clock during rendering and trip Next.js Cache Components checks.
    auth: { autoRefreshToken: false, persistSession: false, skipAutoInitialize: true },
  });
  return serverClient;
}

export function isServerSupabaseConfigured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
