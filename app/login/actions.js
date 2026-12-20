'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { claimMyRecords, dashboardPathFor, getCurrentUser, safeNextPath } from '@/lib/auth';
import { sanitizeString, validateEmail } from '@/lib/validation';

const NOT_CONFIGURED = 'Accounts are not available yet. Please contact hello@carepoly.com.';
const MIN_PASSWORD = 8;

async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host');
  const proto = h.get('x-forwarded-proto') || (host?.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

export async function signIn(_prev, formData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  const email = sanitizeString(formData.get('email'), 254).toLowerCase();
  const password = String(formData.get('password') || '');
  if (!validateEmail(email) || !password) return { error: 'Enter your email and password.' };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (/confirm/i.test(error.message)) {
      return { error: 'Please confirm your email first. Check your inbox for the link we sent.' };
    }
    return { error: 'That email and password do not match an account.' };
  }

  await claimMyRecords();
  const user = await getCurrentUser();
  redirect(safeNextPath(formData.get('next')) || dashboardPathFor(user?.role));
}

export async function signUp(_prev, formData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  const fullName = sanitizeString(formData.get('full_name'), 200);
  const email = sanitizeString(formData.get('email'), 254).toLowerCase();
  const password = String(formData.get('password') || '');
  const role = formData.get('role') === 'provider' ? 'provider' : 'parent';
  const next = safeNextPath(formData.get('next'));

  if (fullName.length < 2) return { error: 'Please enter your full name.' };
  if (!validateEmail(email)) return { error: 'Please enter a valid email address.' };
  if (password.length < MIN_PASSWORD) return { error: `Password must be at least ${MIN_PASSWORD} characters.` };

  const callback = `${await siteOrigin()}/auth/callback?next=${encodeURIComponent(next || dashboardPathFor(role))}`;
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, role }, emailRedirectTo: callback },
  });

  if (error) {
    if (/already registered|already exists/i.test(error.message)) {
      return { error: 'An account with this email already exists. Try logging in instead.' };
    }
    return { error: error.message };
  }

  // Projects that don't require email confirmation sign the user in straight away.
  if (data.session) {
    await claimMyRecords();
    redirect(next || dashboardPathFor(role));
  }

  return { message: `Almost done! We sent a confirmation link to ${email}. Open it to finish creating your account.` };
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect('/');
}

export async function requestPasswordReset(_prev, formData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  const email = sanitizeString(formData.get('email'), 254).toLowerCase();
  if (!validateEmail(email)) return { error: 'Please enter a valid email address.' };

  const redirectTo = `${await siteOrigin()}/auth/callback?next=${encodeURIComponent('/account/reset-password')}`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) console.error('Password reset email failed:', error.message);

  // Same answer whether or not the account exists, so emails can't be probed.
  return { message: 'If an account exists for that email, we sent a link to reset your password.' };
}

export async function updatePassword(_prev, formData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  const user = await getCurrentUser();
  if (!user) return { error: 'Your reset link has expired. Please request a new one.' };

  const password = String(formData.get('password') || '');
  if (password.length < MIN_PASSWORD) return { error: `Password must be at least ${MIN_PASSWORD} characters.` };
  if (password !== String(formData.get('confirm') || '')) return { error: 'The two passwords do not match.' };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };

  redirect(dashboardPathFor(user.role));
}
