import { DaycareBuilding, WelcomeDoor } from '@/components/Illustrations';
import DashHero, { HelpBand } from '@/components/DashHero';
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
import { signedPhotoUrls } from '@/lib/photos';
import { statusColors } from '@/lib/status';
import styles from './page.module.css';

export const metadata = { title: 'Daycare Dashboard', robots: { index: false } };

const TABS = [
  ['listing', 'Center details'],
  ['openings', 'Openings'],
  ['photos', 'Photos'],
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
        <DashHero
          tone="sage"
          eyebrow="Daycare dashboard"
          title={`Welcome${user.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}.`}
          art={<WelcomeDoor />}
        >
          <p>Your daycare account is ready. Link your program below to start receiving families.</p>
        </DashHero>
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
  const [invoices, photoUrls] = await Promise.all([
    supabase.from('invoices').select('id, invoice_number, total, status, issue_date, due_date').eq('provider_id', listing.id).order('issue_date', { ascending: false }).limit(100),
    signedPhotoUrls(admin, listing.photos),
  ]);
  const tabHref = t => `/dashboard/provider?tab=${t}${listings.length > 1 ? `&listing=${listing.id}` : ''}`;
  const status = listing.is_approved ? 'Approved' : listing.rejection_reason ? 'Not approved — contact hello@carepoly.com' : 'Waiting for CarePoly approval';

  return (
    <div className={styles.container}>
      <DashHero tone="sage" eyebrow="Daycare dashboard" title={listing.business_name} art={<DaycareBuilding />}>
        <p>
          Status: <strong className={`${styles.status} ${listing.is_approved ? styles.statusOk : listing.rejection_reason ? styles.statusNo : styles.statusWait}`}>{status}</strong>
        </p>
        <p>Only the CarePoly team sees what you share here.</p>
        {listings.length > 1 && (
          <p style={{ fontSize: 14 }}>
            Your listings: {listings.map((l, i) => (
              <span key={l.id}>{i > 0 && ' · '}<Link href={`/dashboard/provider?listing=${l.id}`} style={{ fontWeight: l.id === listing.id ? 700 : 400 }}>{l.business_name}</Link></span>
            ))}
          </p>
        )}
      </DashHero>

      <div className={styles.statsRow}>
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
          <h2>Center details</h2>
          <p className={styles.subtitle}>Shared privately with the CarePoly team so we can match families to your program. Families never see this page.</p>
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
          <p className={styles.subtitle}>Only the CarePoly team sees your photos. They help us describe your program to families.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, margin: '16px 0 24px' }}>
            {photoUrls.map(({ entry, url }, i) => (
              <div key={entry} style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
                {url
                  ? <img src={url} alt={`Photo ${i + 1}`} style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block' }} />
                  : <div style={{ aspectRatio: '4 / 3', display: 'grid', placeItems: 'center', background: 'var(--bg-subtle)', fontSize: 13 }}>Photo unavailable</div>}
                <div style={{ display: 'flex', gap: 6, padding: 8, alignItems: 'center' }}>
                  {i === 0 ? <span style={{ fontSize: 12, fontWeight: 700 }}>Main photo</span> : (
                    <form action={makeCoverPhoto}><input type="hidden" name="provider_id" value={listing.id} /><input type="hidden" name="photo" value={entry} /><button className="btn btn-outline btn-sm" type="submit">Make main</button></form>
                  )}
                  <form action={removePhoto} style={{ marginLeft: 'auto' }}><input type="hidden" name="provider_id" value={listing.id} /><input type="hidden" name="photo" value={entry} /><button className="btn btn-outline btn-sm" type="submit">Remove</button></form>
                </div>
              </div>
            ))}
            {!(listing.photos || []).length && <p className={styles.empty}>No photos yet.</p>}
          </div>
          <PhotoUploadForm listingId={listing.id} />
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

      <HelpBand title="Questions? We're here." text="Talk to the CarePoly team about your listing, openings or the families we send you.">
        <a href="mailto:hello@carepoly.com" className="btn btn-forest">Email hello@carepoly.com</a>
      </HelpBand>

      <form action={signOut} style={{ marginTop: 24 }}><button className="btn btn-outline" type="submit">Log out</button></form>
    </div>
  );
}
