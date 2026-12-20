'use server';
import { randomUUID } from 'node:crypto';
import { refresh, updateTag } from 'next/cache';
import { requireUser } from '@/lib/auth';
import { getServerSupabase } from '@/lib/supabase-server';
import { AGE_GROUPS, PROGRAM_TYPES } from '@/lib/providers';
import { sanitizeString, validateEmail, validatePhone, validateZipCode } from '@/lib/validation';

const BUCKET = 'provider-photos';
const MAX_PHOTOS = 12;
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const PHOTO_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SERVICE_UNAVAILABLE = { error: 'Saving is not available right now. Please contact hello@carepoly.com.' };

/**
 * Loads a listing only if the signed-in daycare account owns it.
 * Writes use the service key, so this check plus the field whitelists
 * below are what keep owners to their own, editable fields.
 */
async function ownedListing(providerId) {
  const user = await requireUser(['provider']);
  const admin = getServerSupabase();
  if (!admin || !providerId) return { admin: null, listing: null };
  const { data: listing } = await admin
    .from('providers').select('id, slug, photos').eq('id', providerId).eq('owner_id', user.id).maybeSingle();
  return { admin, listing };
}

function money(value) {
  const n = parseFloat(String(value ?? '').replace(/[$,]/g, ''));
  return n > 0 && n < 100000 ? Math.round(n * 100) / 100 : null;
}

function int(value, min, max) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : null;
}

function list(value, maxItems = 12) {
  return String(value || '').split(',').map(s => sanitizeString(s, 50)).filter(Boolean).slice(0, maxItems);
}

function time(value) {
  return /^\d{2}:\d{2}$/.test(String(value || '')) ? String(value) : null;
}

async function afterListingChange() {
  updateTag('providers');
  refresh();
}

export async function updateListing(_prev, formData) {
  const { admin, listing } = await ownedListing(String(formData.get('provider_id') || ''));
  if (!admin) return SERVICE_UNAVAILABLE;
  if (!listing) return { error: 'We could not find that listing on your account.' };

  const email = sanitizeString(formData.get('email'), 200).toLowerCase();
  const phone = sanitizeString(formData.get('phone'), 30);
  const zip = sanitizeString(formData.get('zip_code'), 10);
  const website = sanitizeString(formData.get('website'), 300);
  const errors = [];
  if (sanitizeString(formData.get('business_name'), 200).length < 2) errors.push('Business name is required.');
  if (!validateEmail(email)) errors.push('Enter a valid contact email.');
  if (phone && !validatePhone(phone)) errors.push('Enter a valid phone number.');
  if (!validateZipCode(zip)) errors.push('Enter a valid ZIP code.');
  if (website && !/^https?:\/\/\S+\.\S+/.test(website)) errors.push('Website must start with http:// or https://');

  const agesMin = int(formData.get('ages_min_months'), 0, 216) ?? 0;
  const agesMax = int(formData.get('ages_max_months'), 0, 216) ?? 60;
  if (agesMin > agesMax) errors.push('Youngest age must be less than oldest age.');
  if (errors.length) return { error: errors.join(' ') };

  const hours = {};
  for (const day of DAYS) {
    const open = time(formData.get(`open_${day}`));
    const close = time(formData.get(`close_${day}`));
    if (open && close) hours[day] = { open, close };
  }

  const type = String(formData.get('business_type') || '');

  const update = {
    business_name: sanitizeString(formData.get('business_name'), 200),
    director_name: sanitizeString(formData.get('director_name'), 200) || null,
    email,
    phone: phone || null,
    website: website || null,
    street_address: sanitizeString(formData.get('street_address'), 300) || null,
    city: sanitizeString(formData.get('city'), 100) || null,
    state: ['VA', 'MD', 'DC'].includes(formData.get('state')) ? formData.get('state') : 'VA',
    zip_code: zip,
    business_type: PROGRAM_TYPES.some(t => t.value === type) ? type : 'center',
    description: sanitizeString(formData.get('description'), 3000) || null,
    ages_min_months: agesMin,
    ages_max_months: agesMax,
    enrollment_capacity: int(formData.get('enrollment_capacity'), 0, 2000),
    curriculum: list(formData.get('curriculum')),
    languages: list(formData.get('languages')),
    special_programs: list(formData.get('special_programs')),
    meals_provided: formData.get('meals_provided') === 'on',
    meal_details: sanitizeString(formData.get('meal_details'), 500) || null,
    outdoor_play: formData.get('outdoor_play') === 'on',
    transportation: formData.get('transportation') === 'on',
    operating_hours: Object.keys(hours).length ? hours : null,
    tuition_infant_monthly: money(formData.get('tuition_infant_monthly')),
    tuition_toddler_monthly: money(formData.get('tuition_toddler_monthly')),
    tuition_preschool_monthly: money(formData.get('tuition_preschool_monthly')),
    tuition_school_age_monthly: money(formData.get('tuition_school_age_monthly')),
    registration_fee: money(formData.get('registration_fee')),
    tuition_notes: sanitizeString(formData.get('tuition_notes'), 500) || null,
    license_number: sanitizeString(formData.get('license_number'), 100) || null,
    licensing_authority: sanitizeString(formData.get('licensing_authority'), 200) || null,
    license_expiration_date: /^\d{4}-\d{2}-\d{2}$/.test(String(formData.get('license_expiration_date') || '')) ? formData.get('license_expiration_date') : null,
    is_active: formData.get('is_active') === 'on',
  };

  const { error } = await admin.from('providers').update(update).eq('id', listing.id);
  if (error) {
    console.error('Listing update failed:', error.message);
    return { error: 'We could not save your changes. Please try again.' };
  }
  await afterListingChange();
  return { message: 'Your listing has been saved.' };
}

export async function updateOpenings(_prev, formData) {
  const { admin, listing } = await ownedListing(String(formData.get('provider_id') || ''));
  if (!admin) return SERVICE_UNAVAILABLE;
  if (!listing) return { error: 'We could not find that listing on your account.' };

  const openings = {};
  for (const g of AGE_GROUPS) {
    openings[g.value] = {
      full_time: int(formData.get(`${g.value}_full_time`), 0, 99) ?? 0,
      part_time: int(formData.get(`${g.value}_part_time`), 0, 99) ?? 0,
    };
  }

  const { error } = await admin.from('providers').update({
    openings,
    waitlist_available: formData.get('waitlist_available') === 'on',
    availability_updated_at: new Date().toISOString(),
  }).eq('id', listing.id);

  if (error) {
    console.error('Openings update failed:', error.message);
    return { error: 'We could not save your openings. Please try again.' };
  }
  await afterListingChange();
  return { message: 'Openings updated. Families will see them right away.' };
}

export async function uploadPhoto(_prev, formData) {
  const { admin, listing } = await ownedListing(String(formData.get('provider_id') || ''));
  if (!admin) return SERVICE_UNAVAILABLE;
  if (!listing) return { error: 'We could not find that listing on your account.' };

  const file = formData.get('photo');
  if (!file || typeof file === 'string' || file.size === 0) return { error: 'Choose a photo to upload.' };
  const ext = PHOTO_TYPES[file.type];
  if (!ext) return { error: 'Photos must be JPG, PNG or WebP.' };
  if (file.size > MAX_PHOTO_BYTES) return { error: 'Photos must be 4 MB or smaller.' };
  const photos = listing.photos || [];
  if (photos.length >= MAX_PHOTOS) return { error: `You can have up to ${MAX_PHOTOS} photos. Remove one first.` };

  const path = `${listing.id}/${randomUUID()}.${ext}`;
  const { error: uploadError } = await admin.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) {
    console.error('Photo upload failed:', uploadError.message);
    return { error: 'We could not upload that photo. Please try again.' };
  }
  const { data } = admin.storage.from(BUCKET).getPublicUrl(path);

  const { error } = await admin.from('providers').update({ photos: [...photos, data.publicUrl] }).eq('id', listing.id);
  if (error) {
    await admin.storage.from(BUCKET).remove([path]);
    return { error: 'We could not save that photo. Please try again.' };
  }
  await afterListingChange();
  return { message: 'Photo added.', uploadedAt: Date.now() };
}

export async function removePhoto(formData) {
  const { admin, listing } = await ownedListing(String(formData.get('provider_id') || ''));
  if (!admin || !listing) return;

  const url = String(formData.get('url') || '');
  const photos = listing.photos || [];
  if (!photos.includes(url)) return;

  await admin.from('providers').update({ photos: photos.filter(p => p !== url) }).eq('id', listing.id);

  // Only delete files that live in this listing's own folder of our bucket.
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const path = url.includes(marker) ? decodeURIComponent(url.split(marker)[1]) : '';
  if (path.startsWith(`${listing.id}/`)) await admin.storage.from(BUCKET).remove([path]);

  await afterListingChange();
}

export async function makeCoverPhoto(formData) {
  const { admin, listing } = await ownedListing(String(formData.get('provider_id') || ''));
  if (!admin || !listing) return;
  const url = String(formData.get('url') || '');
  const photos = listing.photos || [];
  if (!photos.includes(url)) return;
  await admin.from('providers').update({ photos: [url, ...photos.filter(p => p !== url)] }).eq('id', listing.id);
  await afterListingChange();
}
