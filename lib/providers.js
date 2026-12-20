import { cacheLife, cacheTag } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { mockProviders } from '@/lib/mock-data';

// Columns anyone may read (matches the grant in supabase/migrations/001).
export const PUBLIC_PROVIDER_COLUMNS = [
  'id', 'slug', 'business_name', 'director_name', 'email', 'phone', 'website',
  'street_address', 'city', 'state', 'zip_code', 'latitude', 'longitude',
  'business_type', 'license_number', 'licensing_authority', 'license_expiration_date',
  'license_status', 'license_source', 'enrollment_capacity',
  'ages_min_months', 'ages_max_months', 'curriculum', 'languages',
  'meals_provided', 'meal_details', 'outdoor_play', 'transportation', 'special_programs',
  'operating_hours', 'tuition_infant_monthly', 'tuition_toddler_monthly',
  'tuition_preschool_monthly', 'tuition_school_age_monthly', 'registration_fee',
  'tuition_notes', 'logo_url', 'photos', 'video_tour_url', 'description',
  'openings', 'availability_updated_at', 'waitlist_available',
  'verified_by_carepoly', 'verification_date', 'updated_at',
].join(', ');

export const AGE_GROUPS = [
  { value: 'infant', label: 'Infant (0–12 mo)', min: 0, max: 12, tuition: 'tuition_infant_monthly' },
  { value: 'toddler', label: 'Toddler (1–3 yr)', min: 12, max: 36, tuition: 'tuition_toddler_monthly' },
  { value: 'preschool', label: 'Preschool (3–5 yr)', min: 36, max: 60, tuition: 'tuition_preschool_monthly' },
  { value: 'school_age', label: 'School age (5+ yr)', min: 60, max: 156, tuition: 'tuition_school_age_monthly' },
];

export const PROGRAM_TYPES = [
  { value: 'center', label: 'Childcare center' },
  { value: 'home_based', label: 'Home-based' },
  { value: 'preschool', label: 'Preschool' },
  { value: 'montessori', label: 'Montessori' },
  { value: 'religious', label: 'Faith-based' },
  { value: 'cooperative', label: 'Cooperative' },
  { value: 'employer_sponsored', label: 'Employer-sponsored' },
  { value: 'other', label: 'Other' },
];

export function programTypeLabel(value) {
  return PROGRAM_TYPES.find(t => t.value === value)?.label || 'Childcare program';
}

function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, skipAutoInitialize: true } });
}

/**
 * All approved, active daycares. Cached on the server for a few minutes and
 * refreshed immediately when a daycare or admin saves a change.
 * Without Supabase settings (local development) it returns sample listings.
 */
export async function getPublicProviders() {
  'use cache';
  cacheTag('providers');
  cacheLife('minutes');

  const supabase = publicClient();
  if (!supabase) return { providers: mockProviders, isSample: true };

  const { data, error } = await supabase
    .from('providers')
    .select(PUBLIC_PROVIDER_COLUMNS)
    .eq('is_active', true)
    .eq('is_approved', true)
    .order('business_name');

  if (error) throw new Error(`Could not load daycares: ${error.message}`);
  return { providers: data || [], isSample: false };
}

export async function getPublicProviderBySlug(slug) {
  const { providers, isSample } = await getPublicProviders();
  return { provider: providers.find(p => p.slug === slug) || null, isSample };
}

/** Average rating and count of published reviews, keyed by provider id. */
export async function getRatingSummaries() {
  'use cache';
  cacheTag('reviews');
  cacheLife('minutes');

  const supabase = publicClient();
  if (!supabase) return {};
  const { data, error } = await supabase.from('reviews').select('provider_id, rating').eq('status', 'published');
  if (error) {
    console.error('Could not load ratings:', error.message);
    return {};
  }
  const sums = {};
  for (const r of data || []) {
    const s = (sums[r.provider_id] ||= { total: 0, count: 0 });
    s.total += r.rating;
    s.count += 1;
  }
  return Object.fromEntries(
    Object.entries(sums).map(([id, s]) => [id, { average: Math.round((s.total / s.count) * 10) / 10, count: s.count }]),
  );
}

export async function getPublishedReviews(providerId) {
  'use cache';
  cacheTag('reviews');
  cacheLife('minutes');

  const supabase = publicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('reviews')
    .select('id, rating, title, body, created_at')
    .eq('provider_id', providerId)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) {
    console.error('Could not load reviews:', error.message);
    return [];
  }
  return data || [];
}

export function totalOpenings(provider) {
  if (!provider?.openings) return 0;
  return Object.values(provider.openings).reduce(
    (sum, g) => sum + (Number(g?.full_time) || 0) + (Number(g?.part_time) || 0), 0);
}

export function lowestTuition(provider, ageGroup) {
  const columns = ageGroup
    ? [AGE_GROUPS.find(a => a.value === ageGroup)?.tuition].filter(Boolean)
    : AGE_GROUPS.map(a => a.tuition);
  const prices = columns.map(c => Number(provider[c])).filter(n => n > 0);
  return prices.length ? Math.min(...prices) : null;
}

export function ageRangeLabel(minMonths = 0, maxMonths = 0) {
  const fmt = m => (m < 24 ? `${m} mo` : `${Math.floor(m / 12)} yr`);
  return `${fmt(minMonths)} – ${fmt(maxMonths)}`;
}

/** Filter and sort for the search page. All inputs come from the URL. */
export function searchProviders(providers, { zip = '', type = '', age = '', budget = '', openings = '' } = {}) {
  const group = AGE_GROUPS.find(a => a.value === age);
  const maxBudget = Number(budget) > 0 ? Number(budget) : null;
  const zip5 = /^\d{5}$/.test(zip) ? zip : '';
  const area = zip5 ? zip5.slice(0, 3) : (/^\d{3,4}$/.test(zip) ? zip.slice(0, 3) : '');

  const results = providers.filter(p => {
    if (area && !String(p.zip_code || '').startsWith(area)) return false;
    if (type && p.business_type !== type) return false;
    if (group && !((p.ages_min_months ?? 0) < group.max && (p.ages_max_months ?? 999) >= group.min)) return false;
    if (maxBudget) {
      const price = lowestTuition(p, group?.value);
      if (price && price > maxBudget) return false;
    }
    if (openings === 'yes' && totalOpenings(p) === 0) return false;
    return true;
  });

  // Exact ZIP first, then programs with openings, then by name.
  return results.sort((a, b) =>
    (b.zip_code === zip5) - (a.zip_code === zip5)
    || (totalOpenings(b) > 0) - (totalOpenings(a) > 0)
    || a.business_name.localeCompare(b.business_name));
}
