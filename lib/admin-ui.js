// Small shared pieces for the admin pages.
export const card = { background: '#fff', border: '1px solid var(--border)', borderRadius: 16, padding: 20, marginBottom: 24 };
export const muted = { fontSize: 13, color: 'var(--text-muted)' };
export const fmtDate = d => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—');

// Keep only characters that are safe inside a PostgREST or() filter.
export const cleanSearch = q => String(q || '').replace(/[^\p{L}\p{N}@._\- ]/gu, '').trim().slice(0, 80);

export function daycareStatus(p) {
  if (p.rejection_reason) return { label: 'Rejected', bg: '#FEE2E2', text: '#991B1B', key: 'rejected' };
  if (!p.is_approved) return { label: 'Waiting for review', bg: '#FEF3C7', text: '#92400E', key: 'pending' };
  if (p.is_active === false) return { label: 'Approved · paused', bg: '#F3F4F6', text: '#374151', key: 'paused' };
  return { label: 'Approved', bg: '#D1FAE5', text: '#065F46', key: 'approved' };
}

// Link to one parent's request in the queue (the queue searches by email).
export const queueLink = email => `/admin/queue?requests=all&q=${encodeURIComponent(email || '')}#requests`;
