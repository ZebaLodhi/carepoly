'use server';
import { refresh } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth';
import { sanitizeString } from '@/lib/validation';
import { notifyTeam } from '@/lib/notify';

// Every action re-checks the user here. Row level security in the
// database (migration 001) enforces the same rules a second time.

async function parentContext(nextPath) {
  const user = await requireUser(['parent'], nextPath);
  const supabase = await createSupabaseServerClient();
  return { user, supabase };
}

export async function sendMessage(_prev, formData) {
  const { user, supabase } = await parentContext();
  const body = sanitizeString(formData.get('body'), 4000);
  if (!body) return { error: 'Please write a message.' };

  const { error } = await supabase.from('messages').insert({
    parent_id: user.id,
    sender_id: user.id,
    body,
  });
  if (error) {
    console.error('Message failed:', error.message);
    return { error: 'We could not send your message. Please try again.' };
  }
  await notifyTeam({
    subject: 'New message from a parent',
    lines: [`${user.fullName || user.email || 'A parent'} sent you a message in CarePoly.`],
    path: '/admin/queue',
  });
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
