import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export function dashboardPathFor(role) {
  if (role === 'admin') return '/admin/queue';
  if (role === 'provider') return '/dashboard/provider';
  return '/dashboard/parent';
}

/** Only allow same-site paths, so ?next= can't send people to another website. */
export function safeNextPath(value, fallback = '') {
  if (typeof value !== 'string') return fallback;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  return value;
}

/**
 * The signed-in user, verified with Supabase Auth, or null.
 * Cached for the duration of one request.
 */
export const getCurrentUser = cache(async () => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser();
  const user = data?.user;
  if (error || !user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name, phone')
    .eq('id', user.id)
    .maybeSingle();

  return {
    id: user.id,
    email: user.email,
    emailConfirmed: Boolean(user.email_confirmed_at),
    // A missing profile gets the least-privileged role.
    role: profile?.role || 'parent',
    fullName: profile?.full_name || '',
    phone: profile?.phone || '',
  };
});

/**
 * Use at the top of every protected page and server action.
 * Redirects to login, or to the user's own dashboard if the role is wrong.
 */
export async function requireUser(roles, nextPath = '') {
  const user = await getCurrentUser();
  if (!user) {
    redirect(nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : '/login');
  }
  if (roles && !roles.includes(user.role)) {
    redirect(dashboardPathFor(user.role));
  }
  return user;
}

/** Link guest inquiries / pre-registered listings that use this account's confirmed email. */
export async function claimMyRecords() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;
  const { error } = await supabase.rpc('claim_my_records');
  if (error) console.error('claim_my_records failed:', error.message);
}
