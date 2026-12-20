import { Suspense } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import {
  approveProvider, moderateReview, rejectProvider, replyToParent, setProviderVerified, updateTourRequest,
} from '@/app/actions/admin';
import { getServerSupabase } from '@/lib/supabase-server';
import { requireUser } from '@/lib/auth';

const card = { background: '#fff', border: '1px solid var(--border)', borderRadius: 16, padding: 20, marginBottom: 24 };
const item = { borderTop: '1px solid var(--bg-subtle)', padding: '14px 0', display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'space-between' };
const muted = { fontSize: 13, color: 'var(--text-muted)' };
const fmt = d => new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function QueuePage() {
  return (
    <AdminLayout title="Queue" badge="">
      <Suspense fallback={<p>Loading…</p>}>
        <Queue />
      </Suspense>
    </AdminLayout>
  );
}

async function Queue() {
  // Check here, next to the data. The /admin layout check alone is not enough:
  // without a request-time read in this component, Next.js would prerender it
  // (with admin data) into the static page shell.
  await requireUser(['admin'], '/admin/queue');
  const db = getServerSupabase();
  if (!db) return <p>Set SUPABASE_SERVICE_ROLE_KEY to use the admin queue.</p>;

  const [pending, live, reviews, tours, messages] = await Promise.all([
    db.from('providers').select('id, business_name, business_type, city, state, zip_code, email, phone, license_number, licensing_authority, owner_id, created_at').eq('is_approved', false).is('rejection_reason', null).order('created_at'),
    db.from('providers').select('id, slug, business_name, city, state, verified_by_carepoly, is_active').eq('is_approved', true).order('business_name').limit(500),
    db.from('reviews').select('id, rating, title, body, created_at, providers(business_name, slug), profiles(full_name, email)').eq('status', 'pending').order('created_at'),
    db.from('tour_requests').select('id, status, child_age_months, preferred_times, notes, admin_notes, created_at, providers(business_name, slug, phone, email), profiles(full_name, email, phone)').in('status', ['requested', 'scheduled']).order('created_at'),
    db.from('messages').select('id, parent_id, body, from_carepoly, read_at, created_at, providers(business_name), profiles!messages_parent_id_fkey(full_name, email)').order('created_at', { ascending: false }).limit(500),
  ]);

  // Group messages into one thread per parent, newest activity first.
  const threads = new Map();
  for (const m of messages.data || []) {
    if (!threads.has(m.parent_id)) threads.set(m.parent_id, { parent: m.profiles, items: [] });
    threads.get(m.parent_id).items.push(m);
  }
  const threadList = [...threads.entries()].map(([parentId, t]) => ({
    parentId, parent: t.parent, items: t.items.slice(0, 6).reverse(),
    unanswered: !t.items[0].from_carepoly,
  })).sort((a, b) => b.unanswered - a.unanswered);

  const errors = [pending, live, reviews, tours, messages].map(r => r.error?.message).filter(Boolean);

  return (
    <>
      {errors.length > 0 && <p role="alert" style={{ color: '#991B1B' }}>Some data could not load: {errors.join('; ')}. Has migration 001 been run?</p>}

      <section style={card}>
        <h2 style={{ fontSize: 18 }}>Daycare applications ({pending.data?.length || 0})</h2>
        {(pending.data || []).map(p => (
          <div key={p.id} style={item}>
            <div>
              <strong>{p.business_name}</strong> <span style={muted}>· {String(p.business_type).replace(/_/g, ' ')} · {[p.city, p.state].filter(Boolean).join(', ')} {p.zip_code}</span>
              <div style={muted}>{p.email}{p.phone ? ` · ${p.phone}` : ''} · License {p.license_number || '—'} ({p.licensing_authority || 'authority not given'})</div>
              <div style={muted}>Applied {fmt(p.created_at)} · {p.owner_id ? 'Linked to a daycare account' : 'No account linked yet'}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <form action={approveProvider}><input type="hidden" name="id" value={p.id} /><button className="btn btn-coral btn-sm" type="submit">Approve &amp; publish</button></form>
              <form action={rejectProvider} style={{ display: 'flex', gap: 6 }}>
                <input type="hidden" name="id" value={p.id} />
                <input className="form-input" name="reason" placeholder="Reason (internal)" aria-label="Rejection reason" style={{ width: 170 }} />
                <button className="btn btn-outline btn-sm" type="submit">Reject</button>
              </form>
            </div>
          </div>
        ))}
        {!pending.data?.length && <p style={muted}>No applications waiting.</p>}
      </section>

      <section style={card}>
        <h2 style={{ fontSize: 18 }}>Reviews to check ({reviews.data?.length || 0})</h2>
        {(reviews.data || []).map(r => (
          <div key={r.id} style={item}>
            <div style={{ maxWidth: 640 }}>
              <strong>{r.providers?.business_name}</strong> <span style={{ color: '#E0A400' }}>{'★'.repeat(r.rating)}</span>
              {r.title && <div style={{ fontWeight: 600 }}>{r.title}</div>}
              <p style={{ fontSize: 14, margin: '4px 0', whiteSpace: 'pre-wrap' }}>{r.body}</p>
              <div style={muted}>By {r.profiles?.full_name || 'parent'} ({r.profiles?.email}) · {fmt(r.created_at)}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <form action={moderateReview}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="published" /><button className="btn btn-coral btn-sm" type="submit">Publish</button></form>
              <form action={moderateReview}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="rejected" /><button className="btn btn-outline btn-sm" type="submit">Reject</button></form>
            </div>
          </div>
        ))}
        {!reviews.data?.length && <p style={muted}>No reviews waiting.</p>}
      </section>

      <section style={card}>
        <h2 style={{ fontSize: 18 }}>Open tour requests ({tours.data?.length || 0})</h2>
        {(tours.data || []).map(t => (
          <div key={t.id} style={item}>
            <div style={{ maxWidth: 560 }}>
              <strong>{t.profiles?.full_name || 'Parent'}</strong> → <strong>{t.providers?.business_name}</strong>
              <div style={muted}>Parent: {t.profiles?.email}{t.profiles?.phone ? ` · ${t.profiles.phone}` : ''}</div>
              <div style={muted}>Daycare: {t.providers?.phone || '—'} · {t.providers?.email || '—'}</div>
              <div style={muted}>Child: {t.child_age_months != null ? `${t.child_age_months} months` : 'age not given'} · Times: {t.preferred_times || '—'} · Requested {fmt(t.created_at)}</div>
              {t.notes && <p style={{ fontSize: 14, margin: '4px 0' }}>&ldquo;{t.notes}&rdquo;</p>}
            </div>
            <form action={updateTourRequest} style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 240 }}>
              <input type="hidden" name="id" value={t.id} />
              <select className="form-select" name="status" defaultValue={t.status} aria-label="Tour request status">
                <option value="requested">Requested</option><option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option><option value="cancelled">Cancelled</option>
              </select>
              <textarea className="form-input" name="admin_notes" rows={2} defaultValue={t.admin_notes || ''} placeholder="Internal notes (e.g. booked Tue 10am)" aria-label="Internal notes" />
              <button className="btn btn-outline btn-sm" type="submit">Save</button>
            </form>
          </div>
        ))}
        {!tours.data?.length && <p style={muted}>No open tour requests.</p>}
      </section>

      <section style={card}>
        <h2 style={{ fontSize: 18 }}>Parent messages ({threadList.filter(t => t.unanswered).length} waiting for a reply)</h2>
        {threadList.map(t => (
          <div key={t.parentId} style={{ ...item, display: 'block' }}>
            <strong>{t.parent?.full_name || 'Parent'}</strong> <span style={muted}>{t.parent?.email}</span>
            {t.unanswered && <span className="badge" style={{ marginLeft: 8, background: '#FEF3C7', color: '#92400E' }}>Needs reply</span>}
            <div style={{ margin: '8px 0', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {t.items.map(m => (
                <div key={m.id} style={{ fontSize: 14, background: m.from_carepoly ? 'var(--bg-subtle)' : '#FDECE7', padding: '8px 12px', borderRadius: 10, whiteSpace: 'pre-wrap' }}>
                  <span style={muted}>{m.from_carepoly ? 'CarePoly' : 'Parent'} · {fmt(m.created_at)}{m.providers ? ` · re ${m.providers.business_name}` : ''}</span><br />{m.body}
                </div>
              ))}
            </div>
            <form action={replyToParent} style={{ display: 'flex', gap: 8 }}>
              <input type="hidden" name="parent_id" value={t.parentId} />
              <input className="form-input" name="body" placeholder="Reply as CarePoly…" aria-label={`Reply to ${t.parent?.full_name || 'parent'}`} required style={{ flex: 1 }} />
              <button className="btn btn-coral btn-sm" type="submit">Send</button>
            </form>
          </div>
        ))}
        {!threadList.length && <p style={muted}>No messages yet.</p>}
      </section>

      <section style={card}>
        <h2 style={{ fontSize: 18 }}>Live daycares ({live.data?.length || 0})</h2>
        {(live.data || []).map(p => (
          <div key={p.id} style={{ ...item, alignItems: 'center' }}>
            <div><Link href={`/providers/${p.slug}`}><strong>{p.business_name}</strong></Link> <span style={muted}>· {[p.city, p.state].filter(Boolean).join(', ')}{p.is_active ? '' : ' · hidden by owner'}</span></div>
            <form action={setProviderVerified}>
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="verified" value={p.verified_by_carepoly ? 'false' : 'true'} />
              <button className="btn btn-outline btn-sm" type="submit">{p.verified_by_carepoly ? '✓ Verified — undo' : 'Mark license verified'}</button>
            </form>
          </div>
        ))}
      </section>
    </>
  );
}
