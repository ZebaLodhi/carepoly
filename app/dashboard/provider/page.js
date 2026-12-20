import { Suspense } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ListingForm, OpeningsForm, PhotoUploadForm } from '@/components/ProviderForms';
import { makeCoverPhoto, removePhoto } from '@/app/actions/provider';
import { signOut } from '@/app/login/actions';
import { claimMyRecords, requireUser } from '@/lib/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getServerSupabase } from '@/lib/supabase-server';
import { totalOpenings } from '@/lib/providers';
import { statusColors } from '@/lib/mock-data';
import styles from './page.module.css';

export const metadata = { title: 'Daycare Dashboard', robots: { index: false } };

const TABS = [
  ['listing', 'Listing'],
  ['openings', 'Openings'],
  ['photos', 'Photos'],
  ['leads', 'Referrals'],
  ['tours', 'Tours'],
  ['invoices', 'Invoices'],
];

function Badge({ status }) {
  const sc = statusColors[status] || { bg: '#E5E7EB', text: '#374151', label: String(status || '').replace(/_/g, ' ') };
  return <span className="badge" style={{ background: sc.bg, color: sc.text, textTransform: 'capitalize' }}>{sc.label}</span>;
}

export default function ProviderDashboardPage({ searchParams }) {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <Suspense fallback={<div className={styles.container}><p>Loading your dashboard…</p></div>}>
          <Dashboard searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function Dashboard({ searchParams }) {
  const user = await requireUser(['provider'], '/dashboard/provider');
  await claimMyRecords();
  const params = await searchParams;

  const admin = getServerSupabase();
  const { data: listings } = admin
    ? await admin.from('providers').select('*').eq('owner_id', user.id).order('created_at')
    : { data: [] };

  const listing = (listings || []).find(l => l.id === params.listing) || listings?.[0];
  const tab = TABS.some(([t]) => t === params.tab) ? params.tab : 'listing';

  if (!listing) {
    return (
      <div className={styles.container}>
        <div className={styles.welcome}>
          <h1>Welcome{user.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}</h1>
          <p>Your daycare account is ready.</p>
        </div>
        <section className={styles.card}>
          <h2>Link your daycare listing</h2>
          {!user.emailConfirmed ? (
            <p>Please confirm your email address first, using the link we sent to {user.email}.</p>
          ) : (
            <>
              <p className={styles.subtitle}>We didn&apos;t find a daycare application under <strong>{user.email}</strong>.</p>
              <p>If you haven&apos;t applied yet, <Link href="/partner" style={{ color: 'var(--coral-text)', fontWeight: 600 }}>apply to join CarePoly</Link> while logged in and it will be linked to this account automatically. If you applied with a different email, contact <a href="mailto:hello@carepoly.com" style={{ color: 'var(--coral-text)' }}>hello@carepoly.com</a> and we&apos;ll link it for you.</p>
            </>
          )}
          {!admin && <p className={styles.empty}>Listings can&apos;t be loaded because the server is not fully configured.</p>}
        </section>
        <form action={signOut}><button className="btn btn-outline" type="submit">Log out</button></form>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const [leads, tours, invoices] = await Promise.all([
    supabase.from('leads').select('id, child_age_months, desired_start_date, schedule_type, parent_requirements, status, delivered_at').eq('provider_id', listing.id).order('delivered_at', { ascending: false }).limit(100),
    supabase.from('tours').select('id, scheduled_date, scheduled_time, status, confirmed_by_provider').eq('provider_id', listing.id).order('scheduled_date', { ascending: false }).limit(100),
    supabase.from('invoices').select('id, invoice_number, total, status, issue_date, due_date').eq('provider_id', listing.id).order('issue_date', { ascending: false }).limit(100),
  ]);
  const tabHref = t => `/dashboard/provider?tab=${t}${listings.length > 1 ? `&listing=${listing.id}` : ''}`;
  const status = !listing.is_approved ? 'Waiting for CarePoly approval' : !listing.is_active ? 'Hidden from families' : 'Live';

  return (
    <div className={styles.container}>
      <div className={styles.welcome}>
        <h1>{listing.business_name}</h1>
        <p>
          Listing status: <strong>{status}</strong>
          {listing.is_approved && listing.is_active && <> · <Link href={`/providers/${listing.slug}`} style={{ color: 'var(--coral-text)' }}>View public page</Link></>}
        </p>
        {listings.length > 1 && (
          <p style={{ fontSize: 14 }}>
            Your listings: {listings.map((l, i) => (
              <span key={l.id}>{i > 0 && ' · '}<Link href={`/dashboard/provider?listing=${l.id}`} style={{ fontWeight: l.id === listing.id ? 700 : 400 }}>{l.business_name}</Link></span>
            ))}
          </p>
        )}
      </div>

      <div className={styles.statsRow}>
        <div className={styles.stat}><div className={styles.statValue}>{leads.data?.length || 0}</div><div className={styles.statLabel}>Referrals</div></div>
        <div className={styles.stat}><div className={styles.statValue}>{tours.data?.length || 0}</div><div className={styles.statLabel}>Tours</div></div>
        <div className={styles.stat}><div className={styles.statValue}>{totalOpenings(listing)}</div><div className={styles.statLabel}>Open spots</div></div>
        <div className={styles.stat}><div className={styles.statValue}>{(listing.photos || []).length}</div><div className={styles.statLabel}>Photos</div></div>
      </div>

      <nav className={styles.tabs} aria-label="Dashboard sections">
        {TABS.map(([t, label]) => (
          <Link key={t} href={tabHref(t)} className={`${styles.tab} ${tab === t ? styles.tabActive : ''}`} aria-current={tab === t ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>

      {tab === 'listing' && (
        <section className={styles.card}>
          <h2>Your listing</h2>
          <p className={styles.subtitle}>What families see on your CarePoly page. Changes appear right away.</p>
          <ListingForm listing={listing} />
        </section>
      )}

      {tab === 'openings' && (
        <section className={styles.card}>
          <h2>Current openings</h2>
          <p className={styles.subtitle}>Keep this up to date so CarePoly sends you families you can actually enroll.</p>
          <OpeningsForm listing={listing} />
        </section>
      )}

      {tab === 'photos' && (
        <section className={styles.card}>
          <h2>Photos</h2>
          <p className={styles.subtitle}>The first photo is your cover photo in search results.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, margin: '16px 0 24px' }}>
            {(listing.photos || []).map((url, i) => (
              <div key={url} style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
                <img src={url} alt={`Photo ${i + 1}`} style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block' }} />
                <div style={{ display: 'flex', gap: 6, padding: 8, alignItems: 'center' }}>
                  {i === 0 ? <span style={{ fontSize: 12, fontWeight: 700 }}>Cover</span> : (
                    <form action={makeCoverPhoto}><input type="hidden" name="provider_id" value={listing.id} /><input type="hidden" name="url" value={url} /><button className="btn btn-outline btn-sm" type="submit">Make cover</button></form>
                  )}
                  <form action={removePhoto} style={{ marginLeft: 'auto' }}><input type="hidden" name="provider_id" value={listing.id} /><input type="hidden" name="url" value={url} /><button className="btn btn-outline btn-sm" type="submit">Remove</button></form>
                </div>
              </div>
            ))}
            {!(listing.photos || []).length && <p className={styles.empty}>No photos yet. Listings with photos get far more tour requests.</p>}
          </div>
          <PhotoUploadForm listingId={listing.id} />
        </section>
      )}

      {tab === 'leads' && (
        <section className={styles.card}>
          <h2>Referrals</h2>
          <p className={styles.subtitle}>Families your CarePoly guide has referred to you. Your guide shares contact details once the family agrees.</p>
          {leads.data?.length ? (
            <div className="table-wrap"><table>
              <thead><tr><th>Received</th><th>Child age</th><th>Start date</th><th>Schedule</th><th>Needs</th><th>Status</th></tr></thead>
              <tbody>{leads.data.map(l => (
                <tr key={l.id}>
                  <td style={{ fontSize: 13 }}>{new Date(l.delivered_at).toLocaleDateString()}</td>
                  <td>{l.child_age_months != null ? `${l.child_age_months} mo` : '—'}</td>
                  <td>{l.desired_start_date || '—'}</td>
                  <td style={{ textTransform: 'capitalize' }}>{String(l.schedule_type || '—').replace(/_/g, ' ')}</td>
                  <td style={{ fontSize: 13 }}>{l.parent_requirements || '—'}</td>
                  <td><Badge status={l.status} /></td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <p className={styles.empty}>No referrals yet. CarePoly sends referrals when families match your program and openings.</p>}
        </section>
      )}

      {tab === 'tours' && (
        <section className={styles.card}>
          <h2>Tours</h2>
          {tours.data?.length ? tours.data.map(t => (
            <div key={t.id} className={styles.tourItem}>
              <div className={styles.tourDate}>
                <span className={styles.tourDay}>{new Date(`${t.scheduled_date}T00:00:00`).getDate()}</span>
                <span className={styles.tourMonth}>{new Date(`${t.scheduled_date}T00:00:00`).toLocaleDateString('en-US', { month: 'short' })}</span>
              </div>
              <div>
                <strong>{String(t.scheduled_time).slice(0, 5)}</strong>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{t.confirmed_by_provider ? 'Confirmed' : 'Awaiting your confirmation — your guide will call'}</p>
              </div>
              <span style={{ marginLeft: 'auto' }}><Badge status={t.status} /></span>
            </div>
          )) : <p className={styles.empty}>No tours scheduled yet.</p>}
        </section>
      )}

      {tab === 'invoices' && (
        <section className={styles.card}>
          <h2>Invoices</h2>
          {invoices.data?.length ? (
            <div className="table-wrap"><table>
              <thead><tr><th>Invoice #</th><th>Amount</th><th>Status</th><th>Issued</th><th>Due</th></tr></thead>
              <tbody>{invoices.data.map(inv => (
                <tr key={inv.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{inv.invoice_number}</td>
                  <td><strong>${Number(inv.total).toLocaleString()}</strong></td>
                  <td><Badge status={inv.status} /></td>
                  <td>{inv.issue_date}</td>
                  <td>{inv.due_date}</td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <p className={styles.empty}>No invoices yet.</p>}
        </section>
      )}

      <form action={signOut} style={{ marginTop: 24 }}><button className="btn btn-outline" type="submit">Log out</button></form>
    </div>
  );
}
