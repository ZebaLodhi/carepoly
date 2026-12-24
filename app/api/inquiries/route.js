import { NextResponse } from 'next/server';
import { getServerSupabase, isServerSupabaseConfigured } from '@/lib/supabase-server';
import { validateInquiry, sanitizeString, validateEmail } from '@/lib/validation';
import { getCurrentUser } from '@/lib/auth';
import { notifyTeam } from '@/lib/notify';
import { checkSpam, LIMIT_MESSAGE } from '@/lib/spam';

function generateReferenceId() {
  const prefix = 'CP';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const errors = validateInquiry(body);
  if (errors.length > 0) {
    return NextResponse.json({ errors }, { status: 422 });
  }

  let referenceId = generateReferenceId();

  const children = (body.children || []).map(c => ({
    name: sanitizeString(c.name, 100),
    dob: c.dob || null,
    age_description: sanitizeString(c.age_description, 100),
  }));

  const inquiryData = {
    guest_name: sanitizeString(body.full_name, 200),
    guest_email: sanitizeString(body.email, 200).toLowerCase(),
    guest_phone: sanitizeString(body.phone, 30),
    zip_code: sanitizeString(body.zip_code, 10),
    search_radius_miles: parseInt(body.search_radius_miles) || 15,
    children: JSON.stringify(children),
    desired_start_date: body.desired_start_date || null,
    schedule_type: ['full_time', 'part_time', 'flexible'].includes(body.schedule_type)
      ? body.schedule_type : 'full_time',
    preferred_days: Array.isArray(body.preferred_days) ? body.preferred_days : [],
    preferred_hours_start: body.preferred_hours_start || null,
    preferred_hours_end: body.preferred_hours_end || null,
    budget_monthly_max: parseFloat(body.budget_monthly_max) || null,
    preferred_daycare_types: Array.isArray(body.preferred_daycare_types) ? body.preferred_daycare_types : [],
    preferred_curriculum: Array.isArray(body.preferred_curriculum) ? body.preferred_curriculum : [],
    language_preferences: Array.isArray(body.language_preferences) ? body.language_preferences : [],
    dietary_requirements: sanitizeString(body.dietary_requirements, 500),
    special_accommodations: sanitizeString(body.special_accommodations, 1000),
    additional_notes: sanitizeString(body.additional_notes, 1000),
    consent_share_contact: !!body.consent_share_contact,
    consent_date: new Date().toISOString(),
    status: 'submitted',
    lead_source: sanitizeString(body.lead_source, 50) || 'direct',
    utm_source: sanitizeString(body.utm_source, 100) || null,
    utm_medium: sanitizeString(body.utm_medium, 100) || null,
    utm_campaign: sanitizeString(body.utm_campaign, 100) || null,
    provider_interest: sanitizeString(body.provider_interest, 200) || null,
  };

  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({
      success: true,
      reference_id: referenceId,
      message: 'Your inquiry has been received. A CarePoly guide will reach out within 2 business hours.',
      _demo: true,
      _note: 'Database is not yet connected. This inquiry was validated but not persisted.',
    }, { status: 201 });
  }

  const supabase = getServerSupabase();

  const spam = await checkSpam(request, body, 'parent_request', supabase);
  if (spam === 'limit') return NextResponse.json({ error: LIMIT_MESSAGE }, { status: 429 });
  if (spam === 'bot') {
    // Look like success so bots don't learn to adapt; nothing is saved.
    return NextResponse.json({ success: true, reference_id: referenceId, message: 'Your inquiry has been received.' }, { status: 201 });
  }

  // Attach the inquiry to the parent's account when they're logged in.
  const user = await getCurrentUser();
  if (user?.role === 'parent') inquiryData.parent_id = user.id;

  const insert = row => supabase.from('parent_inquiries').insert(row).select('id').single();
  const row = { ...inquiryData, children, reference_id: referenceId };
  let { data, error } = await insert(row);

  if (error?.code === '23505' && String(error.message).includes('reference')) {
    // Reference collision (very unlikely): try once more with a fresh one.
    referenceId = generateReferenceId();
    ({ data, error } = await insert({ ...row, reference_id: referenceId }));
  }
  if (error?.code === '42703' || error?.code === 'PGRST204') {
    // reference_id column missing (migration 002 not run yet): save without it.
    const { reference_id: _omit, ...withoutRef } = row;
    ({ data, error } = await insert(withoutRef));
  }

  if (error) {
    console.error('Supabase insert error:', error);
    return NextResponse.json({
      error: 'We could not save your inquiry right now. Please try again or contact us directly at hello@carepoly.com.',
    }, { status: 500 });
  }

  // Short summary only: no child names or other details in the email.
  const firstName = String(inquiryData.guest_name || '').split(' ')[0] || 'A parent';
  await notifyTeam({
    subject: `New parent request from ${firstName}`,
    lines: [
      `${firstName} sent a childcare request${referenceId ? ` (${referenceId})` : ''}.`,
      `ZIP ${inquiryData.zip_code || '—'} · ${children.length} ${children.length === 1 ? 'child' : 'children'}.`,
    ],
    path: `/admin/queue?q=${encodeURIComponent(inquiryData.guest_email || '')}#requests`,
  });

  return NextResponse.json({
    success: true,
    inquiry_id: data.id,
    reference_id: referenceId,
    message: 'Your inquiry has been received. A CarePoly guide will reach out within 2 business hours.',
  }, { status: 201 });
}
