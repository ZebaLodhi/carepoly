import { SITE_URL } from '@/lib/site';

// Emails the CarePoly team through Resend (https://resend.com).
// Needs RESEND_API_KEY, ALERT_EMAIL_TO and ALERT_EMAIL_FROM (server-only).
// Best effort: a missing key or a Resend failure is logged and never stops
// the form or message that triggered the alert.

const API = process.env.RESEND_API_BASE || 'https://api.resend.com'; // override only for local tests

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function notifyTeam({ subject, lines = [], path = '/admin/queue' }) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ALERT_EMAIL_TO;
  const from = process.env.ALERT_EMAIL_FROM;
  if (!key || !to || !from) {
    console.warn('Team alert skipped (RESEND_API_KEY, ALERT_EMAIL_TO or ALERT_EMAIL_FROM not set):', subject);
    return false;
  }
  const link = `${SITE_URL}${path}`;
  const text = [...lines, '', `Open in CarePoly admin: ${link}`].join('\n');
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1A1A1A">
${lines.map(l => `<p style="margin:0 0 8px">${esc(l)}</p>`).join('\n')}
<p style="margin:18px 0 0"><a href="${esc(link)}" style="background:#1D4538;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Open in CarePoly admin</a></p>
</div>`;
  try {
    const res = await fetch(`${API}/emails`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: to.split(',').map(s => s.trim()).filter(Boolean),
        subject: `[CarePoly] ${subject}`,
        text,
        html,
      }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      console.error('Team alert failed:', res.status, (await res.text()).slice(0, 300));
      return false;
    }
    return true;
  } catch (err) {
    console.error('Team alert failed:', err?.message || err);
    return false;
  }
}
