import { Suspense } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import { requireUser } from '@/lib/auth';
import { getServerSupabase } from '@/lib/supabase-server';
import { statusColors } from '@/lib/status';
import { card, muted, fmtDate, cleanSearch, queueLink } from '@/lib/admin-ui';

const STAGES = ['submitted', 'reviewing', 'matching', 'recommendations_sent', 'tours_scheduled', 'tours_completed', 'deciding', 'enrolled', 'paused', 'closed'];

export default function ParentCRM({ searchParams }) {
  return (
    <AdminLayout title="Parent CRM">
      <Suspense fallback={<p>Loading…</p>}>
        <Parents searchParams={searchParams} />
      </Suspense>
    </AdminLayout>
  );
}

async function Parents({ searchParams }) {
  await requireUser(['admin'], '/admin/parents');
  const db = getServerSupabase();
  if (!db) return <p>Set SUPABASE_SERVICE_ROLE_KEY to see parents.</p>;

  const params = (await searchParams) || {};
  const q = cleanSearch(params.q).toLowerCase();
  const status = STAGES.includes(params.status) || params.status === 'none' ? params.status : '';

  const [profiles, requests] = await Promise.all([
    db.from('profiles').select('id, full_name, email, phone, created_at').eq('role', 'parent').order('created_at', { ascending: false }).limit(2000),
    db.from('parent_inquiries').select('id, parent_id, guest_name, guest_email, guest_phone, zip_code, children, status, created_at').order('created_at', { ascending: false }).limit(2000),
  ]);

  // One row per parent: their account (if any) and their latest request (if any).
  const rows = [];
  const byKey = new Map();
  for (const p of profiles.data || []) {
    const row = { key: p.id, name: p.full_name, email: p.email, phone: p.phone, joined: p.created_at, hasAccount: true, request: null, count: 0 };
    rows.push(row);
    byKey.set(p.id, row);
    if (p.email) byKey.set(p.email.toLowerCase(), row);
  }
  for (const r of requests.data || []) {
    const email = (r.guest_email || '').toLowerCase();
    let row = (r.parent_id && byKey.get(r.parent_id)) || (email && byKey.get(email));
    if (!row) {
      row = { key: r.id, name: r.guest_name, email: r.guest_email, phone: r.guest_phone, joined: r.created_at, hasAccount: false, request: null, count: 0 };
      rows.push(row);
      if (email) byKey.set(email, row);
    }
    row.count += 1;
    if (!row.request) row.request = r; // requests are newest first
  }

  const filtered = rows.filter(r => {
    if (status === 'none' && r.request) return false;
    if (status && status !== 'none' && r.request?.status !== status) return false;
    if (q) {
      const hay = [r.name, r.email, r.phone, r.request?.zip_code].filter(Boolean).join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const errors = [profiles, requests].map(r => r.error?.message).filter(Boolean);

  return (
    <>
      {errors.length > 0 && <p role="alert" style={{ color: '#991B1B' }}>Some data could not load: {errors.join('; ')}</p>}
      <form style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        <input className="form-input" name="q" defaultValue={params.q || ''} placeholder="Search name, email, phone or ZIP" aria-label="Search parents" style={{ width: 280 }} />
        <select className="form-select" name="status" defaultValue={status} aria-label="Filter by request status" style={{ width: 200 }}>
          <option value="">All parents</option>
          <option value="none">No request yet</option>
          {STAGES.map(s => <option key={s} value={s}>{statusColors[s]?.label}</option>)}
        </select>
        <button className="btn btn-coral btn-sm" type="submit">Search</button>
        {(q || status) && <Link className="btn btn-outline btn-sm" href="/admin/parents">Clear</Link>}
      </form>
      <p style={{ ...muted, marginBottom: 12 }}>{filtered.length} of {rows.length} parents</p>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Parent</th><th>Contact</th><th>Children</th><th>ZIP</th><th>Request</th><th>Account</th><th>Joined</th></tr>
          </thead>
          <tbody>
            {filtered.map(r => {
              const sc = r.request && (statusColors[r.request.status] || statusColors.submitted);
              const kids = Array.isArray(r.request?.children) ? r.request.children : [];
              return (
                <tr key={r.key} data-testid="parent-row">
                  <td><strong>{r.name || '—'}</strong></td>
                  <td style={{ fontSize: 13 }}><div>{r.email || '—'}</div><div style={{ color: 'var(--text-muted)' }}>{r.phone || ''}</div></td>
                  <td style={{ fontSize: 13 }}>{kids.length ? kids.map((c, i) => <div key={i}>{c.name || `Child ${i + 1}`}{c.age_months != null ? ` (${c.age_months} mo)` : ''}</div>) : '—'}</td>
                  <td>{r.request?.zip_code || '—'}</td>
                  <td>
                    {r.request
                      ? <Link href={queueLink(r.email)}><span className="badge" style={{ background: sc.bg, color: sc.text }}>{sc.label}</span>{r.count > 1 ? <span style={muted}> +{r.count - 1}</span> : null}</Link>
                      : <span className="badge" style={{ background: '#F3F4F6', color: '#374151' }}>No request yet</span>}
                  </td>
                  <td style={{ fontSize: 13 }}>{r.hasAccount ? 'Yes' : 'Form only'}</td>
                  <td style={{ fontSize: 13, whiteSpace: 'nowrap' }}>{fmtDate(r.joined)}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No parents match.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
