'use server';
import { refresh, updateTag } from 'next/cache';
import { requireUser } from '@/lib/auth';
import { getServerSupabase } from '@/lib/supabase-server';
import { sanitizeString } from '@/lib/validation';

// Admin actions use the service key after confirming the caller is an admin.
async function adminContext() {
  const user = await requireUser(['admin']);
  const db = getServerSupabase();
  if (!db) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured.');
  return { user, db };
}

const id = formData => String(formData.get('id') || '');

export async function approveProvider(formData) {
  const { db } = await adminContext();
  await db.from('providers').update({
    is_approved: true, is_active: true, approval_date: new Date().toISOString(), rejection_reason: null,
  }).eq('id', id(formData));
  updateTag('providers');
}

export async function rejectProvider(formData) {
  const { db } = await adminContext();
  const reason = sanitizeString(formData.get('reason'), 500) || 'Not approved';
  await db.from('providers').update({ is_approved: false, rejection_reason: reason }).eq('id', id(formData));
  updateTag('providers');
}

export async function setProviderVerified(formData) {
  const { db } = await adminContext();
  const verified = formData.get('verified') === 'true';
  await db.from('providers').update({
    verified_by_carepoly: verified,
    verification_date: verified ? new Date().toISOString() : null,
    license_source: verified ? 'verified_by_carepoly' : 'supplied_by_provider',
  }).eq('id', id(formData));
  updateTag('providers');
}

export async function moderateReview(formData) {
  const { db } = await adminContext();
  const status = formData.get('status') === 'published' ? 'published' : 'rejected';
  await db.from('reviews').update({ status }).eq('id', id(formData));
  updateTag('reviews');
}

export async function updateTourRequest(formData) {
  const { db } = await adminContext();
  const status = ['requested', 'scheduled', 'completed', 'cancelled'].includes(formData.get('status')) ? formData.get('status') : 'requested';
  await db.from('tour_requests').update({
    status, admin_notes: sanitizeString(formData.get('admin_notes'), 2000) || null,
  }).eq('id', id(formData));
  refresh();
}

export async function replyToParent(formData) {
  const { user, db } = await adminContext();
  const parentId = String(formData.get('parent_id') || '');
  const body = sanitizeString(formData.get('body'), 4000);
  if (!parentId || !body) return;
  await db.from('messages').insert({ parent_id: parentId, sender_id: user.id, from_carepoly: true, body });
  await db.from('messages').update({ read_at: new Date().toISOString() })
    .eq('parent_id', parentId).eq('from_carepoly', false).is('read_at', null);
  refresh();
}

const INQUIRY_STATUSES = [
  'submitted', 'reviewing', 'matching', 'recommendations_sent', 'tours_scheduled',
  'tours_completed', 'deciding', 'enrolled', 'paused', 'closed',
];

export async function updateParentRequest(formData) {
  const { user, db } = await adminContext();
  const inquiryId = id(formData);
  if (!inquiryId) return;
  const status = formData.get('status');
  if (INQUIRY_STATUSES.includes(status)) {
    await db.from('parent_inquiries').update({ status }).eq('id', inquiryId);
  }
  const note = sanitizeString(formData.get('notes'), 4000);
  if (note) {
    await db.from('inquiry_notes').upsert({
      inquiry_id: inquiryId, body: note, updated_by: user.id, updated_at: new Date().toISOString(),
    });
  } else {
    await db.from('inquiry_notes').delete().eq('inquiry_id', inquiryId);
  }
  refresh();
}
