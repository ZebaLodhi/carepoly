import { Suspense } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import { requireUser } from '@/lib/auth';
import { getServerSupabase } from '@/lib/supabase-server';
import { statusColors } from '@/lib/status';
import DashHero from '@/components/DashHero';
import { AboutGuide } from '@/components/Illustrations';
import { card, muted, fmtDate, daycareStatus, queueLink } from '@/lib/admin-ui';

export default function AdminOverview() {
  return (
    <AdminLayout title="Overview">
      <Suspense fallback={<p>Loading…</p>}>
        <Overview />
      </Suspense>
    </AdminLayout>
  );
}

async function Overview() {
  // Checked next to the data so the page is never prerendered with admin data.
  const user = await requireUser(['admin'], '/admin');
  const db = getServerSupabase();
  if (!db) return <p>Set SUPABASE_SERVICE_ROLE_KEY to see the overview.</p>;

  const count = q => q.then(r => (r.error ? null : r.count));
  const head = { count: 'exact', head: true };
  const [newReq, allReq, pending, approved, parents, latestReq, latestApps, reqParents] = await Promise.all([
    count(db.from('parent_inquiries').select('id', head).eq('status', 'submitted')),
    count(db.from('parent_inquiries').select('id', head)),
    count(db.from('providers').select('id', head).eq('is_approved', false).is('rejection_reason', null)),
    count(db.from('providers').select('id', head).eq('is_approved', true)),
    db.from('profiles').select('id, email').eq('role', 'parent'),
    db.from('parent_inquiries').select('id, guest_name, guest_email, zip_code, status, created_at').order('created_at', { ascending: false }).limit(5),
    db.from('providers').select('id, business_name, city, state, is_approved, is_active, rejection_reason, created_at').order('created_at', { ascending: false }).limit(5),
    db.from('parent_inquiries').select('parent_id, guest_email'),
  ]);

  // Parents with an account who have not sent a request yet.
  const withRequest = new Set();
  for (const r of reqParents.data || []) {
    if (r.parent_id) withRequest.add(r.parent_id);
    if (r.guest_email) withRequest.add(r.guest_email.toLowerCase());
  }
  const noRequest = (parents.data || []).filter(p => !withRequest.has(p.id) && !withRequest.has((p.email || '').toLowerCase())).length;

  const stats = [
    { label: 'New parent requests', value: newReq, href: '/admin/queue#requests', color: 'var(--coral)' },
    { label: 'All parent requests', value: allReq, href: '/admin/parents', color: 'var(--forest)' },
    { label: 'Daycares waiting for review', value: pending, href: '/admin/queue', color: 'var(--gold)' },
    { label: 'Approved daycares', value: approved, href: '/admin/providers', color: 'var(--green)' },
    { label: 'Parent accounts, no request yet', value: parents.error ? null : noRequest, href: '/admin/parents?status=none', color: 'var(--coral-light)' },
  ];

  const first = user.fullName ? user.fullName.split(' ')[0] : '';
  return (
    <>
      <DashHero
        tone="forest"
        eyebrow="CarePoly team"
        title={`Hello${first ? `, ${first}` : ''}.`}
        accent={newReq ? `${newReq} new ${newReq === 1 ? 'family' : 'families'} waiting.` : 'All caught up.'}
        art={<AboutGuide />}
        actions={<><Link href="/admin/queue" className="btn btn-coral">Open the queue</Link></>}
      >
        <p>Every family here is matched by a real person. Here&apos;s where things stand today.</p>
      </DashHero>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 28 }}>
        {stats.map(s => (
          <Link key={s.label} href={s.href} className="stat-card" style={{ borderTop: `4px solid ${s.color}` }} data-testid="stat">
            <div className="stat-card-value">{s.value ?? '—'}</div>
            <div className="stat-card-label">{s.label}</div>
          </Link>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
        <section style={card}>
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>Latest parent requests</h2>
          {(latestReq.data || []).map(r => {
            const sc = statusColors[r.status] || statusColors.submitted;
            return (
              <div key={r.id} style={{ borderTop: '1px solid var(--border)', padding: '10px 0', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <div><Link href={queueLink(r.guest_email)}><strong>{r.guest_name || 'Parent'}</strong></Link><div style={muted}>ZIP {r.zip_code || '—'} · {fmtDate(r.created_at)}</div></div>
                <span className="badge" style={{ background: sc.bg, color: sc.text, alignSelf: 'center' }}>{sc.label}</span>
              </div>
            );
          })}
          {!latestReq.data?.length && <p style={muted}>No requests yet.</p>}
        </section>
        <section style={card}>
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>Latest daycare applications</h2>
          {(latestApps.data || []).map(p => {
            const st = daycareStatus(p);
            return (
              <div key={p.id} style={{ borderTop: '1px solid var(--border)', padding: '10px 0', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <div><Link href={`/admin/daycares/${p.id}`}><strong>{p.business_name}</strong></Link><div style={muted}>{[p.city, p.state].filter(Boolean).join(', ') || '—'} · {fmtDate(p.created_at)}</div></div>
                <span className="badge" style={{ background: st.bg, color: st.text, alignSelf: 'center' }}>{st.label}</span>
              </div>
            );
          })}
          {!latestApps.data?.length && <p style={muted}>No applications yet.</p>}
        </section>
      </div>
    </>
  );
}
