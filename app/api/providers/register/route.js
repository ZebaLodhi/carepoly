import { NextResponse } from 'next/server';
import { getServerSupabase, isServerSupabaseConfigured } from '@/lib/supabase-server';
import { validateProviderRegistration, sanitizeString } from '@/lib/validation';
import { getCurrentUser } from '@/lib/auth';
import { cleanState } from '@/lib/states';
import { notifyTeam } from '@/lib/notify';
import { checkSpam, LIMIT_MESSAGE } from '@/lib/spam';

function generateSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const errors = validateProviderRegistration(body);
  if (errors.length > 0) {
    return NextResponse.json({ errors }, { status: 422 });
  }

  const providerData = {
    business_name: sanitizeString(body.business_name, 200),
    slug: generateSlug(sanitizeString(body.business_name, 200)),
    owner_name: sanitizeString(body.owner_name, 200),
    director_name: sanitizeString(body.director_name, 200),
    email: sanitizeString(body.email, 200).toLowerCase(),
    phone: sanitizeString(body.phone, 30),
    website: sanitizeString(body.website, 300),
    street_address: sanitizeString(body.street_address, 300),
    city: sanitizeString(body.city, 100),
    state: cleanState(body.state),
    zip_code: sanitizeString(body.zip_code, 10),
    business_type: ['center', 'home_based', 'preschool', 'montessori', 'religious', 'cooperative', 'employer_sponsored', 'other']
      .includes(body.business_type) ? body.business_type : 'center',
    license_number: sanitizeString(body.license_number, 100),
    licensing_authority: sanitizeString(body.licensing_authority, 200),
    license_expiration_date: body.license_expiration_date || null,
    ages_min_months: parseInt(body.ages_min_months) || 6,
    ages_max_months: parseInt(body.ages_max_months) || 60,
    enrollment_capacity: parseInt(body.enrollment_capacity) || null,
    curriculum: Array.isArray(body.curriculum) ? body.curriculum.map(c => sanitizeString(c, 50)) : [],
    languages: Array.isArray(body.languages) ? body.languages.map(l => sanitizeString(l, 50)) : ['English'],
    meals_provided: !!body.meals_provided,
    outdoor_play: body.outdoor_play !== false,
    transportation: !!body.transportation,
    tuition_infant_monthly: parseFloat(body.tuition_infant_monthly) || null,
    tuition_toddler_monthly: parseFloat(body.tuition_toddler_monthly) || null,
    tuition_preschool_monthly: parseFloat(body.tuition_preschool_monthly) || null,
    description: sanitizeString(body.description, 2000),
    operating_hours: body.operating_hours_open && body.operating_hours_close ? {
      Mon: { open: body.operating_hours_open, close: body.operating_hours_close },
      Tue: { open: body.operating_hours_open, close: body.operating_hours_close },
      Wed: { open: body.operating_hours_open, close: body.operating_hours_close },
      Thu: { open: body.operating_hours_open, close: body.operating_hours_close },
      Fri: { open: body.operating_hours_open, close: body.operating_hours_close },
    } : null,
    referral_agreement_accepted: true,
    referral_agreement_date: new Date().toISOString(),
    is_active: false,
    is_approved: false,
  };

  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({
      success: true,
      message: 'Your application has been received. A CarePoly team member will review it within 1-2 business days.',
      _demo: true,
      _note: 'Database is not yet connected. This application was validated but not persisted.',
    }, { status: 201 });
  }

  const supabase = getServerSupabase();

  const spam = await checkSpam(request, body, 'daycare_application', supabase);
  if (spam === 'limit') return NextResponse.json({ error: LIMIT_MESSAGE }, { status: 429 });
  if (spam === 'bot') {
    return NextResponse.json({ success: true, message: 'Your application has been received.' }, { status: 201 });
  }

  // A logged-in daycare account owns the listing straight away.
  const user = await getCurrentUser();
  if (user?.role === 'provider') providerData.owner_id = user.id;

  // Slugs (web addresses) must be unique: add a short suffix if the name is taken.
  let { data, error } = await supabase.from('providers').insert(providerData).select('id, slug').single();
  for (let attempt = 0; error?.code === '23505' && attempt < 3; attempt++) {
    providerData.slug = `${generateSlug(providerData.business_name)}-${Math.random().toString(36).slice(2, 6)}`;
    ({ data, error } = await supabase.from('providers').insert(providerData).select('id, slug').single());
  }

  if (error) {
    console.error('Supabase insert error:', error);
    return NextResponse.json({
      error: 'We could not save your application right now. Please try again or contact us at hello@carepoly.com.',
    }, { status: 500 });
  }

  await notifyTeam({
    subject: `New daycare application: ${providerData.business_name}`,
    lines: [
      `${providerData.business_name} applied to join CarePoly.`,
      `${[providerData.city, providerData.state].filter(Boolean).join(', ') || 'Location not given'} ${providerData.zip_code || ''}`.trim(),
    ],
    path: `/admin/daycares/${data.id}`,
  });

  return NextResponse.json({
    success: true,
    provider_id: data.id,
    linked_to_account: Boolean(providerData.owner_id),
    message: 'Your application has been received. A CarePoly team member will review it within 1-2 business days.',
  }, { status: 201 });
}
