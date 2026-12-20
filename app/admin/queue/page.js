import { Suspense } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import {
  approveProvider, rejectProvider, replyToParent, updateParentRequest,
} from '@/app/actions/admin';
import { statusColors } from '@/lib/mock-data';
import { ageRangeLabel, lowestTuition, totalOpenings } from '@/lib/providers';
import { getServerSupabase } from '@/lib/supabase-server';
import { requireUser } from '@/lib/auth';

const card = { background: '#fff', border: '1px solid var(--border)', borderRadius: 16, padding: 20, marginBottom: 24 };
const item = { borderTop: '1px solid var(--bg-subtle)', padding: '14px 0', display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'space-between' };
const muted = { fontSize: 13, color: 'var(--text-muted)' };
const fmt = d => new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

const INQUIRY_LABEL = {
  submitted: 'New', reviewing: 'Reviewing', matching: 'Finding matches', recommendations_sent: 'Recommendations sent',
  tours_scheduled: 'Tours scheduled', tours_completed: 'Tours completed', deciding: 'Deciding',
  enrolled: 'Enrolled', paused: 'Paused', closed: 'Closed',
};
const OPEN_STATUSES = Object.keys(INQUIRY_LABEL).filter(s => !['enrolled', 'closed'].includes(s));
const REQUEST_COLUMNS = 'id, reference_id, parent_id, guest_name, guest_email, guest_phone, zip_code, search_radius_miles, children, desired_start_date, schedule_type, preferred_days, preferred_hours_start, preferred_hours_end, budget_monthly_min, budget_monthly_max, preferred_daycare_types, preferred_curriculum, language_preferences, dietary_requirements, special_accommodations, additional_notes, consent_share_contact, provider_interest, lead_source, utm_source, utm_medium, utm_campaign, status, created_at, profiles!parent_inquiries_parent_id_fkey(full_name, email, phone)';

// Keep only characters that are safe inside a PostgREST or() filter.
const cleanSearch = q => String(q || '').replace(/[^\p{L}\p{N}@._\- ]/gu, '').trim().slice(0, 80);

export default function QueuePage({ searchParams }) {
  return (
    <AdminLayout title="Queue" badge="">
      <Suspense fallback={<p>Loading…</p>}>
        <Queue searchParams={searchParams} />
      </Suspense>
    </AdminLayout>
  );
}

async function Queue({ searchParams }) {
  // Check here, next to the data. The /admin layout check alone is not enough:
  // without a request-time read in this component, Next.js would prerender it
  // (with admin data) into the static page shell.
  await requireUser(['admin'], '/admin/queue');
  const db = getServerSupabase();
  if (!db) return <p>Set SUPABASE_SERVICE_ROLE_KEY to use the admin queue.</p>;

  const params = (await searchParams) || {};
  const showAll = params.requests === 'all';
  const q = cleanSearch(params.q);
  const buildRequestQuery = withRef => {
    let query = db.from('parent_inquiries')
      .select(withRef ? REQUEST_COLUMNS : REQUEST_COLUMNS.replace('reference_id, ', ''))
      .order('created_at', { ascending: false }).limit(200);
    if (!showAll) query = query.in('status', OPEN_STATUSES);
    if (q) {
      const cols = ['guest_name', 'guest_email', 'zip_code', ...(withRef ? ['reference_id'] : [])];
      query = query.or(cols.map(c => `${c}.ilike.%${q}%`).join(','));
    }
    return query;
  };

  const dq = cleanSearch(params.dq);
  let daycareQuery = db.from('providers').select('id, business_name, city, state, zip_code, ages_min_months, ages_max_months, openings, availability_updated_at, is_active, verified_by_carepoly, tuition_infant_monthly, tuition_toddler_monthly, tuition_preschool_monthly, tuition_school_age_monthly').eq('is_approved', true).order('business_name').limit(500);
  if (dq) daycareQuery = daycareQuery.or(['business_name', 'zip_code', 'city'].map(c => `${c}.ilike.%${dq}%`).join(','));

  const [pending, live, messages] = await Promise.all([
    db.from('providers').select('id, business_name, business_type, city, state, zip_code, email, phone, license_number, licensing_authority, owner_id, created_at').eq('is_approved', false).is('rejection_reason', null).order('created_at'),
    daycareQuery,
    db.from('messages').select('id, parent_id, body, from_carepoly, read_at, created_at, profiles!messages_parent_id_fkey(full_name, email)').order('created_at', { ascending: false }).limit(500),
  ]);
  let [requests, notes] = await Promise.all([
    buildRequestQuery(true),
    db.from('inquiry_notes').select('inquiry_id, body, updated_at'),
  ]);
  // Before migration 002 there is no reference_id column: still show requests.
  if (requests.error?.code === '42703') requests = await buildRequestQuery(false);
  const noteOf = new Map((notes.data || []).map(n => [n.inquiry_id, n]));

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

  const errors = [requests, notes, pending, live, messages].map(r => r.error?.message).filter(Boolean);
  const requestList = requests.data || [];

  return (
    <>
      {errors.length > 0 && <p role="alert" style={{ color: '#991B1B' }}>Some data could not load: {errors.join('; ')}. Have migrations 001, 002 and 003 been run?</p>}

      <ParentRequests list={requestList} noteOf={noteOf} q={q} showAll={showAll} />

      <section style={card}>
        <h2 style={{ fontSize: 18 }}>Daycare applications ({pending.data?.length || 0})</h2>
        {(pending.data || []).map(p => (
          <div key={p.id} style={item}>
            <div>
              <strong>{p.business_name}</strong> <span style={muted}>· {String(p.business_type).replace(/_/g, ' ')} · {[p.city, p.state].filter(Boolean).join(', ')} {p.zip_code}</span>
              <div style={muted}>{p.email}{p.phone ? ` · ${p.phone}` : ''} · License {p.license_number || '—'} ({p.licensing_authority || 'authority not given'})</div>
              <div style={muted}><Link href={`/admin/daycares/${p.id}`} style={{ color: 'var(--coral-text)' }}>View all details</Link> · Applied {fmt(p.created_at)} · {p.owner_id ? 'Linked to a daycare account' : 'No account linked yet'}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <form action={approveProvider}><input type="hidden" name="id" value={p.id} /><button className="btn btn-coral btn-sm" type="submit">Approve</button></form>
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
        <h2 style={{ fontSize: 18 }}>Parent messages ({threadList.filter(t => t.unanswered).length} waiting for a reply)</h2>
        {threadList.map(t => (
          <div key={t.parentId} style={{ ...item, display: 'block' }}>
            <strong>{t.parent?.full_name || 'Parent'}</strong> <span style={muted}>{t.parent?.email}</span>
            {t.unanswered && <span className="badge" style={{ marginLeft: 8, background: '#FEF3C7', color: '#92400E' }}>Needs reply</span>}
            <div style={{ margin: '8px 0', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {t.items.map(m => (
                <div key={m.id} style={{ fontSize: 14, background: m.from_carepoly ? 'var(--bg-subtle)' : '#FDECE7', padding: '8px 12px', borderRadius: 10, whiteSpace: 'pre-wrap' }}>
                  <span style={muted}>{m.from_carepoly ? 'CarePoly' : 'Parent'} · {fmt(m.created_at)}</span><br />{m.body}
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

      <section style={card} id="daycares">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <h2 style={{ fontSize: 18 }}>Approved daycares ({live.data?.length || 0})</h2>
          <form method="get" action="/admin/queue#daycares" style={{ display: 'flex', gap: 8 }}>
            <input className="form-input" name="dq" defaultValue={dq} placeholder="Name, city or ZIP" aria-label="Search daycares" style={{ width: 220 }} />
            <button className="btn btn-outline btn-sm" type="submit">Search</button>
          </form>
        </div>
        {(live.data || []).map(p => {
          const open = totalOpenings(p);
          const tuition = lowestTuition(p);
          return (
            <div key={p.id} style={{ ...item, alignItems: 'center' }} data-testid="daycare-row">
              <div>
                <Link href={`/admin/daycares/${p.id}`}><strong>{p.business_name}</strong></Link>
                {p.verified_by_carepoly && <span style={{ ...muted, marginLeft: 6 }}>✓ Verified</span>}
                <div style={muted}>
                  {[p.city, p.state].filter(Boolean).join(', ')} {p.zip_code} · Ages {ageRangeLabel(p.ages_min_months || 0, p.ages_max_months || 0)}
                  {tuition ? ` · from $${tuition.toLocaleString('en-US')}/mo` : ''}
                  {p.is_active ? '' : ' · not accepting new families'}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong>{open} {open === 1 ? 'opening' : 'openings'}</strong>
                <div style={muted}>{p.availability_updated_at ? `updated ${fmt(p.availability_updated_at)}` : 'never updated'}</div>
              </div>
            </div>
          );
        })}
        {!live.data?.length && <p style={muted}>{dq ? 'No daycares match that search.' : 'No approved daycares yet.'}</p>}
      </section>
    </>
  );
}

function parseChildren(value) {
  if (Array.isArray(value)) return value;
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
}
const list = v => (Array.isArray(v) && v.length ? v.map(x => String(x).replace(/_/g, ' ')).join(', ') : '—');
const money = n => `$${Number(n).toLocaleString('en-US')}`;
const time = t => (t ? String(t).slice(0, 5) : '');

function budgetLabel(r) {
  if (r.budget_monthly_min && r.budget_monthly_max) return `${money(r.budget_monthly_min)}–${money(r.budget_monthly_max)}/mo`;
  if (r.budget_monthly_max) return `up to ${money(r.budget_monthly_max)}/mo`;
  if (r.budget_monthly_min) return `from ${money(r.budget_monthly_min)}/mo`;
  return 'not given';
}

function ParentRequests({ list: requests, noteOf, q, showAll }) {
  const newCount = requests.filter(r => r.status === 'submitted').length;
  return (
    <section style={card} id="requests">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <h2 style={{ fontSize: 18 }}>
          Parent requests ({requests.length}{requests.length === 200 ? '+' : ''})
          {newCount > 0 && <span className="badge" style={{ marginLeft: 8, background: '#FEF3C7', color: '#92400E' }}>{newCount} new</span>}
        </h2>
        <form method="get" action="/admin/queue" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input className="form-input" name="q" defaultValue={q} placeholder="Name, email, ZIP or reference" aria-label="Search parent requests" style={{ width: 240 }} />
          <select className="form-select" name="requests" defaultValue={showAll ? 'all' : 'open'} aria-label="Which requests" style={{ width: 150 }}>
            <option value="open">Open only</option>
            <option value="all">All, incl. closed</option>
          </select>
          <button className="btn btn-outline btn-sm" type="submit">Search</button>
          {(q || showAll) && <Link className="btn btn-outline btn-sm" href="/admin/queue">Clear</Link>}
        </form>
      </div>

      {requests.map(r => {
        const name = r.profiles?.full_name || r.guest_name || 'Parent';
        const email = r.profiles?.email || r.guest_email;
        const phone = r.profiles?.phone || r.guest_phone;
        const children = parseChildren(r.children);
        const colors = statusColors[r.status] || { bg: '#F3F4F6', text: '#374151' };
        const note = noteOf.get(r.id);
        return (
          <div key={r.id} style={item} data-testid="parent-request">
            <div style={{ maxWidth: 620 }}>
              <strong>{name}</strong>{' '}
              <span className="badge" style={{ background: colors.bg, color: colors.text }}>{INQUIRY_LABEL[r.status] || r.status}</span>{' '}
              <span style={muted}>{r.parent_id ? '· Account linked' : '· Guest'}</span>
              <div style={muted}>{email || '—'}{phone ? ` · ${phone}` : ''}</div>
              <div style={muted}>{r.reference_id ? `Ref ${r.reference_id} · ` : ''}Sent {fmt(r.created_at)} · ZIP {r.zip_code} ({r.search_radius_miles || 15} mi)</div>
              <div style={{ fontSize: 14, marginTop: 6 }}>
                <div>Children: {children.length ? children.map(c => [c.name, c.age_description || (c.dob ? `born ${c.dob}` : '')].filter(Boolean).join(', ')).join(' · ') : '—'}</div>
                <div>Start {r.desired_start_date || 'not given'} · {String(r.schedule_type || '').replace(/_/g, ' ') || 'schedule not given'} · Budget {budgetLabel(r)}</div>
                {r.provider_interest && <div>Asked about: <strong>{r.provider_interest}</strong></div>}
              </div>
              <details style={{ marginTop: 6, fontSize: 14 }}>
                <summary style={{ cursor: 'pointer', color: 'var(--coral-text)' }}>All details</summary>
                <div style={{ display: 'grid', gap: 2, marginTop: 6 }}>
                  <div>Days: {list(r.preferred_days)}{r.preferred_hours_start ? ` · ${time(r.preferred_hours_start)}–${time(r.preferred_hours_end)}` : ''}</div>
                  <div>Daycare types: {list(r.preferred_daycare_types)}</div>
                  <div>Curriculum: {list(r.preferred_curriculum)}</div>
                  <div>Languages: {list(r.language_preferences)}</div>
                  {r.dietary_requirements && <div>Dietary: {r.dietary_requirements}</div>}
                  {r.special_accommodations && <div>Accommodations: {r.special_accommodations}</div>}
                  {r.additional_notes && <div style={{ whiteSpace: 'pre-wrap' }}>Notes from parent: {r.additional_notes}</div>}
                  <div style={muted}>Consent to share contact: {r.consent_share_contact ? 'yes' : 'no'} · Source: {r.lead_source || '—'}{r.utm_source ? ` · utm ${[r.utm_source, r.utm_medium, r.utm_campaign].filter(Boolean).join('/')}` : ''}</div>
                </div>
              </details>
            </div>
            <form action={updateParentRequest} style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 260 }}>
              <input type="hidden" name="id" value={r.id} />
              <select className="form-select" name="status" defaultValue={r.status} aria-label={`Status for ${name}`}>
                {Object.entries(INQUIRY_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <textarea className="form-input" name="notes" rows={3} defaultValue={note?.body || ''} placeholder="Internal notes (parents never see these)" aria-label={`Internal notes for ${name}`} />
              {note && <span style={muted}>Notes saved {fmt(note.updated_at)}</span>}
              <button className="btn btn-outline btn-sm" type="submit">Save</button>
            </form>
          </div>
        );
      })}
      {!requests.length && <p style={muted}>{q ? 'No requests match that search.' : 'No open requests.'}</p>}
    </section>
  );
}
