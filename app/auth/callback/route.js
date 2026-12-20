import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { claimMyRecords, safeNextPath } from '@/lib/auth';

// Landing point for links in Supabase emails (confirm sign-up, reset password).
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const next = safeNextPath(searchParams.get('next'), '/dashboard/parent');
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    let error = null;
    if (code) {
      ({ error } = await supabase.auth.exchangeCodeForSession(code));
    } else if (tokenHash && type) {
      ({ error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type }));
    } else {
      error = new Error('missing code');
    }

    if (!error) {
      await claimMyRecords();
      return NextResponse.redirect(`${origin}${next}`);
    }
    console.error('Auth callback failed:', error.message);
  }

  return NextResponse.redirect(`${origin}/login?error=link`);
}
