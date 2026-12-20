import { NextResponse } from 'next/server';
import { dashboardPathFor, getCurrentUser } from '@/lib/auth';

// Tells the site header whether someone is logged in. Returns no private details.
export async function GET() {
  const user = await getCurrentUser();
  const body = user
    ? { user: { firstName: user.fullName.split(' ')[0] || '', role: user.role, dashboard: dashboardPathFor(user.role) } }
    : { user: null };
  return NextResponse.json(body, { headers: { 'Cache-Control': 'private, no-store' } });
}
