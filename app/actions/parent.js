'use server';
import { refresh, updateTag } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth';
import { getPublicProviders } from '@/lib/providers';
import { sanitizeString } from '@/lib/validation';

// Every action re-checks the user here. Row level security in the
// database (migration 001) enforces the same rules a second time.

async function parentContext(nextPath) {
  const user = await requireUser(['parent'], nextPath);
  const supabase = await createSupabaseServerClient();
  return { user, supabase };
}

async function approvedProvider(providerId) {
  const { providers } = await getPublicProviders();
  return providers.find(p => p.id === providerId) || null;
}

export async function toggleFavorite(formData) {
  const providerId = String(formData.get('provider_id') || '');
  const { user, supabase } = await parentContext(String(formData.get('return_to') || ''));
  const provider = await approvedProvider(providerId);
  if (!provider) return;

  const { data: existing } = await supabase
    .from('parent_favorites').select('id').eq('parent_id', user.id).eq('provider_id', providerId).maybeSingle();

  if (existing) {
    await supabase.from('parent_favorites').delete().eq('id', existing.id);
  } else {
    await supabase.from('parent_favorites').insert({ parent_id: user.id, provider_id: providerId });
  }
  refresh();
}

export async function requestTour(_prev, formData) {
  const providerId = String(formData.get('provider_id') || '');
  const { user, supabase } = await parentContext();
  const provider = await approvedProvider(providerId);
  if (!provider) return { error: 'This daycare is not available for tours right now.' };

  const { data: open } = await supabase
    .from('tour_requests').select('id').eq('parent_id', user.id).eq('provider_id', providerId)
    .in('status', ['requested', 'scheduled']).limit(1);
  if (open?.length) return { error: 'You already have a tour request open for this daycare.' };

  const ageRaw = formData.get('child_age_months');
  const childAge = ageRaw === '' || ageRaw === null ? null : Math.max(0, Math.min(216, parseInt(ageRaw, 10) || 0));

  const { error } = await supabase.from('tour_requests').insert({
    parent_id: user.id,
    provider_id: providerId,
    child_age_months: childAge,
    preferred_times: sanitizeString(formData.get('preferred_times'), 500) || null,
    notes: sanitizeString(formData.get('notes'), 1000) || null,
  });
  if (error) {
    console.error('Tour request failed:', error.message);
    return { error: 'We could not send your request. Please try again.' };
  }
  refresh();
  return { message: `Tour requested! Your CarePoly guide will contact ${provider.business_name} and confirm a time with you.` };
}

export async function cancelTourRequest(formData) {
  const { user, supabase } = await parentContext();
  const id = String(formData.get('id') || '');
  await supabase.from('tour_requests').update({ status: 'cancelled' })
    .eq('id', id).eq('parent_id', user.id).in('status', ['requested', 'scheduled']);
  refresh();
}

export async function submitReview(_prev, formData) {
  const providerId = String(formData.get('provider_id') || '');
  const { user, supabase } = await parentContext();
  const provider = await approvedProvider(providerId);
  if (!provider) return { error: 'This daycare cannot be reviewed right now.' };

  const rating = parseInt(formData.get('rating'), 10);
  const title = sanitizeString(formData.get('title'), 120);
  const body = sanitizeString(formData.get('body'), 4000);
  if (!(rating >= 1 && rating <= 5)) return { error: 'Please choose a star rating.' };
  if (body.length < 10) return { error: 'Please write at least a sentence about your experience.' };

  const { error } = await supabase.from('reviews').insert({
    provider_id: providerId, parent_id: user.id, rating, title: title || null, body,
  });
  if (error) {
    if (error.code === '23505') return { error: 'You have already reviewed this daycare.' };
    console.error('Review failed:', error.message);
    return { error: 'We could not save your review. Please try again.' };
  }
  refresh();
  return { message: 'Thank you! Your review will appear once our team has checked it (usually within 1 business day).' };
}

export async function deleteReview(formData) {
  const { user, supabase } = await parentContext();
  await supabase.from('reviews').delete().eq('id', String(formData.get('id') || '')).eq('parent_id', user.id);
  updateTag('reviews');
}

export async function sendMessage(_prev, formData) {
  const { user, supabase } = await parentContext();
  const body = sanitizeString(formData.get('body'), 4000);
  if (!body) return { error: 'Please write a message.' };

  const providerId = String(formData.get('provider_id') || '');
  const provider = providerId ? await approvedProvider(providerId) : null;

  const { error } = await supabase.from('messages').insert({
    parent_id: user.id,
    sender_id: user.id,
    provider_id: provider?.id || null,
    body,
  });
  if (error) {
    console.error('Message failed:', error.message);
    return { error: 'We could not send your message. Please try again.' };
  }
  refresh();
  return { message: 'Message sent. Your CarePoly guide usually replies within 1 business day.', sentAt: Date.now() };
}

export async function updateMyProfile(_prev, formData) {
  const { user, supabase } = await parentContext();
  const fullName = sanitizeString(formData.get('full_name'), 200);
  const phone = sanitizeString(formData.get('phone'), 30);
  if (fullName.length < 2) return { error: 'Please enter your name.' };
  const { error } = await supabase.from('profiles').update({ full_name: fullName, phone: phone || null }).eq('id', user.id);
  if (error) return { error: 'We could not save your details.' };
  refresh();
  return { message: 'Saved.' };
}
