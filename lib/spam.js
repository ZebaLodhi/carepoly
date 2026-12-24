import { createHash } from 'node:crypto';

// Spam checks for the public forms. No accounts or outside services needed.
//  1. Trap field: a hidden input real people never see or fill in.
//  2. Speed: a form sent within 3 seconds of opening is a bot.
//  3. Rate limit: at most 5 accepted submissions per visitor per hour
//     (needs migration 004; skipped if the table is missing).

export const TRAP_FIELD = 'contact_url';
const MIN_MS = 3000;
const MAX_PER_HOUR = 5;

function ipHash(request) {
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim()
    || request.headers.get('x-real-ip') || 'unknown';
  const salt = process.env.SPAM_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || 'carepoly';
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 40);
}

// Returns 'bot' (pretend success, save nothing), 'limit' (ask to try later) or null (OK).
export async function checkSpam(request, body, form, db) {
  if (String(body?.[TRAP_FIELD] || '').trim()) return 'bot';
  const started = Number(body?.form_started_at);
  if (started && Date.now() - started < MIN_MS) return 'bot';

  if (!db) return null;
  const hash = ipHash(request);
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count, error } = await db.from('form_attempts')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', hash).eq('form', form).gte('created_at', since);
  if (error) return null; // table missing (migration 004 not run): don't block real people
  if (count >= MAX_PER_HOUR) return 'limit';
  await db.from('form_attempts').insert({ ip_hash: hash, form });
  return null;
}

export const LIMIT_MESSAGE = 'You have sent several forms in a short time. Please wait an hour and try again, or email us at hello@carepoly.com.';
