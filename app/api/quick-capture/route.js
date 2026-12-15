import { NextResponse } from 'next/server';
import { validateEmail, validateZipCode, sanitizeString } from '@/lib/validation';

export async function POST(request) {
  try {
    const body = await request.json();
    const email = sanitizeString(body.email, 254);
    const zip = sanitizeString(body.zip, 10);

    const errors = [];
    if (!validateEmail(email)) errors.push('A valid email is required.');
    if (!validateZipCode(zip)) errors.push('A valid 5-digit ZIP code is required.');

    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    // When Supabase is connected, persist to a quick_captures table
    // For now, log and return success
    console.log('Quick capture:', { email, zip, timestamp: new Date().toISOString() });

    return NextResponse.json({
      success: true,
      message: 'We will notify you when openings are available in your area.',
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}
