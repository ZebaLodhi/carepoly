import { Suspense } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import { approveProvider, setProviderVerified } from '@/app/actions/admin';
import { getServerSupabase } from '@/lib/supabase-server';
import { requireUser } from '@/lib/auth';
import { AGE_GROUPS, ageRangeLabel, programTypeLabel, totalOpenings } from '@/lib/providers';
import { signedPhotoUrls } from '@/lib/photos';

export const metadata = { title: 'Daycare details', robots: { index: false } };

const card = { background: '#fff', border: '1px solid var(--border)', borderRadius: 24, padding: 24, marginBottom: 24 };
const muted = { fontSize: 13, color: 'var(--text-muted)' };
const fmt = d => (d ? new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—');
const money = n => (Number(n) > 0 ? `$${Number(n).toLocaleString('en-US')}` : '—');
const yes = b => (b ? 'Yes' : 'No');
const list = v => (Array.isArray(v) && v.length ? v.join(', ') : '—');
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function DaycareDetailPage({ params }) {
  return (
    <AdminLayout title="Daycare details" badge="">
      <Suspense fallback={<p>Loading…</p>}>
        <Detail params={params} />
      </Suspense>
    </AdminLayout>
  );
}

function Row({ label, children }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 12, padding: '6px 0', borderTop: '1px solid var(--bg-subtle)', fontSize: 14 }}>
      <span style={muted}>{label}</span><span style={{ whiteSpace: 'pre-wrap' }}>{children ?? '—'}</span>
    </div>
  );
}

async function Detail({ params }) {
  // Checked here, next to the data, so the daycare's details are never
  // prerendered into a page shell that someone else could receive.
  await requireUser(['admin'], '/admin/queue');
  const db = getServerSupabase();
  if (!db) return <p>Set SUPABASE_SERVICE_ROLE_KEY to view daycares.</p>;

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(String(id))) return <p>Daycare not found. <Link href="/admin/queue">Back to the queue</Link></p>;
  const { data: p } = await db.from('providers').select('*').eq('id', id).maybeSingle();
  if (!p) return <p>Daycare not found. <Link href="/admin/queue">Back to the queue</Link></p>;

  const [photos, owner] = await Promise.all([
    signedPhotoUrls(db, p.photos),
    p.owner_id ? db.from('profiles').select('full_name, email, phone').eq('id', p.owner_id).maybeSingle() : { data: null },
  ]);
  const hours = p.operating_hours || {};
  const status = p.is_approved ? 'Approved' : p.rejection_reason ? `Not approved (${p.rejection_reason})` : 'Waiting for approval';

  return (
    <>
      <p style={{ marginBottom: 16 }}><Link href="/admin/queue#daycares" style={{ color: 'var(--coral-text)' }}>← Back to the queue</Link></p>

      <section style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ fontSize: 22 }}>{p.business_name}</h2>
            <div style={muted}>{programTypeLabel(p.business_type)} · {status}{p.verified_by_carepoly ? ' · ✓ License verified' : ''}{p.is_active ? '' : ' · not accepting new families'}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            {!p.is_approved && <form action={approveProvider}><input type="hidden" name="id" value={p.id} /><button className="btn btn-coral btn-sm" type="submit">Approve</button></form>}
            <form action={setProviderVerified}>
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="verified" value={p.verified_by_carepoly ? 'false' : 'true'} />
              <button className="btn btn-outline btn-sm" type="submit">{p.verified_by_carepoly ? '✓ Verified — undo' : 'Mark license verified'}</button>
            </form>
          </div>
        </div>
      </section>

      <section style={card}>
        <h3 style={{ fontSize: 17 }}>Openings ({totalOpenings(p)})</h3>
        <p style={muted}>Last updated {fmt(p.availability_updated_at)}{p.waitlist_available ? ' · has a waitlist' : ''}</p>
        <div className="table-wrap"><table>
          <thead><tr><th>Age group</th><th>Full-time</th><th>Part-time</th><th>Monthly tuition</th></tr></thead>
          <tbody>{AGE_GROUPS.map(g => (
            <tr key={g.value}>
              <td>{g.label}</td>
              <td>{p.openings?.[g.value]?.full_time ?? 0}</td>
              <td>{p.openings?.[g.value]?.part_time ?? 0}</td>
              <td>{money(p[g.tuition])}</td>
            </tr>
          ))}</tbody>
        </table></div>
        <Row label="Registration fee">{money(p.registration_fee)}</Row>
        <Row label="Tuition notes">{p.tuition_notes}</Row>
      </section>

      <section style={card}>
        <h3 style={{ fontSize: 17 }}>Contact</h3>
        <Row label="Director">{p.director_name}</Row>
        <Row label="Email">{p.email}</Row>
        <Row label="Phone">{p.phone}</Row>
        <Row label="Website">{p.website}</Row>
        <Row label="Address">{[p.street_address, p.city, p.state, p.zip_code].filter(Boolean).join(', ')}</Row>
        <Row label="Account">{owner?.data ? `${owner.data.full_name || ''} ${owner.data.email}${owner.data.phone ? ` · ${owner.data.phone}` : ''}` : 'No daycare account linked yet'}</Row>
      </section>

      <section style={card}>
        <h3 style={{ fontSize: 17 }}>Program</h3>
        <Row label="Ages">{ageRangeLabel(p.ages_min_months || 0, p.ages_max_months || 0)}</Row>
        <Row label="Capacity">{p.enrollment_capacity}</Row>
        <Row label="Hours">{DAYS.filter(d => hours[d]).map(d => `${d} ${hours[d].open}–${hours[d].close}`).join(' · ') || '—'}</Row>
        <Row label="Curriculum">{list(p.curriculum)}</Row>
        <Row label="Languages">{list(p.languages)}</Row>
        <Row label="Special programs">{list(p.special_programs)}</Row>
        <Row label="Meals">{yes(p.meals_provided)}{p.meal_details ? ` — ${p.meal_details}` : ''}</Row>
        <Row label="Outdoor play">{yes(p.outdoor_play)}</Row>
        <Row label="Transportation">{yes(p.transportation)}</Row>
        <Row label="About">{p.description}</Row>
      </section>

      <section style={card}>
        <h3 style={{ fontSize: 17 }}>License and agreement</h3>
        <Row label="License number">{p.license_number}</Row>
        <Row label="Licensing authority">{p.licensing_authority}</Row>
        <Row label="License expires">{p.license_expiration_date}</Row>
        <Row label="Referral agreement">{p.referral_agreement_accepted ? `Accepted ${fmt(p.referral_agreement_date)}` : 'Not accepted'}</Row>
        <Row label="Referral fee">{[p.referral_fee_type, p.referral_fee_amount && money(p.referral_fee_amount), p.referral_fee_percentage && `${p.referral_fee_percentage}%`, p.referral_fee_weeks && `${p.referral_fee_weeks} weeks`].filter(Boolean).join(' · ') || '—'}</Row>
        <Row label="Applied">{fmt(p.created_at)}</Row>
      </section>

      <section style={card}>
        <h3 style={{ fontSize: 17 }}>Photos ({photos.length})</h3>
        <p style={muted}>Private. These links expire after an hour.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, marginTop: 12 }}>
          {photos.map(({ entry, url }, i) => (url
            ? <a key={entry} href={url} target="_blank" rel="noreferrer"><img src={url} alt={`Photo ${i + 1}`} style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 10, display: 'block' }} /></a>
            : <div key={entry} style={{ ...muted, aspectRatio: '4 / 3', display: 'grid', placeItems: 'center', background: 'var(--bg-subtle)', borderRadius: 10 }}>Photo unavailable</div>))}
        </div>
        {!photos.length && <p style={muted}>No photos uploaded.</p>}
      </section>
    </>
  );
}
