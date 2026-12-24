import { Suspense } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import { requireUser } from '@/lib/auth';
import { getServerSupabase } from '@/lib/supabase-server';
import { totalOpenings } from '@/lib/providers';
import { muted, fmtDate, cleanSearch, daycareStatus } from '@/lib/admin-ui';

const FILTERS = [['', 'All daycares'], ['pending', 'Waiting for review'], ['approved', 'Approved'], ['paused', 'Approved · paused'], ['rejected', 'Rejected']];

export default function DaycareCRM({ searchParams }) {
  return (
    <AdminLayout title="Daycare CRM">
      <Suspense fallback={<p>Loading…</p>}>
        <Daycares searchParams={searchParams} />
      </Suspense>
    </AdminLayout>
  );
}

async function Daycares({ searchParams }) {
  await requireUser(['admin'], '/admin/providers');
  const db = getServerSupabase();
  if (!db) return <p>Set SUPABASE_SERVICE_ROLE_KEY to see daycares.</p>;

  const params = (await searchParams) || {};
  const q = cleanSearch(params.q);
  const filter = FILTERS.some(([k]) => k && k === params.status) ? params.status : '';

  let query = db.from('providers')
    .select('id, business_name, business_type, email, phone, city, state, zip_code, openings, is_approved, is_active, rejection_reason, owner_id, created_at')
    .order('created_at', { ascending: false }).limit(2000);
  if (q) query = query.or(['business_name', 'email', 'city', 'zip_code', 'state'].map(c => `${c}.ilike.%${q}%`).join(','));
  const { data, error } = await query;
  const all = data || [];
  const list = filter ? all.filter(p => daycareStatus(p).key === filter) : all;

  return (
    <>
      {error && <p role="alert" style={{ color: '#991B1B' }}>Daycares could not load: {error.message}</p>}
      <form style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        <input className="form-input" name="q" defaultValue={params.q || ''} placeholder="Search name, email, city, state or ZIP" aria-label="Search daycares" style={{ width: 300 }} />
        <select className="form-select" name="status" defaultValue={filter} aria-label="Filter by status" style={{ width: 200 }}>
          {FILTERS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
        <button className="btn btn-coral btn-sm" type="submit">Search</button>
        {(q || filter) && <Link className="btn btn-outline btn-sm" href="/admin/providers">Clear</Link>}
      </form>
      <p style={{ ...muted, marginBottom: 12 }}>{list.length} daycares</p>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Daycare</th><th>Contact</th><th>Location</th><th>Open spots</th><th>Status</th><th>Account</th><th>Applied</th></tr>
          </thead>
          <tbody>
            {list.map(p => {
              const st = daycareStatus(p);
              return (
                <tr key={p.id} data-testid="daycare-crm-row">
                  <td><Link href={`/admin/daycares/${p.id}`}><strong>{p.business_name}</strong></Link><div style={muted}>{String(p.business_type || '').replace(/_/g, ' ')}</div></td>
                  <td style={{ fontSize: 13 }}><div>{p.email || '—'}</div><div style={{ color: 'var(--text-muted)' }}>{p.phone || ''}</div></td>
                  <td style={{ fontSize: 13 }}>{[p.city, p.state].filter(Boolean).join(', ') || '—'} {p.zip_code || ''}</td>
                  <td>{totalOpenings(p)}</td>
                  <td><span className="badge" style={{ background: st.bg, color: st.text }}>{st.label}</span></td>
                  <td style={{ fontSize: 13 }}>{p.owner_id ? 'Linked' : 'Not linked'}</td>
                  <td style={{ fontSize: 13, whiteSpace: 'nowrap' }}>{fmtDate(p.created_at)}</td>
                </tr>
              );
            })}
            {list.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No daycares match.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
