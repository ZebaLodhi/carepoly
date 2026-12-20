import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { TourRequestForm, ReviewForm, MessageForm } from '@/components/ParentForms';
import { toggleFavorite } from '@/app/actions/parent';
import { getCurrentUser } from '@/lib/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  AGE_GROUPS, ageRangeLabel, getPublicProviderBySlug, getPublishedReviews,
  getRatingSummaries, programTypeLabel, totalOpenings,
} from '@/lib/providers';
import styles from './page.module.css';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const pretty = s => String(s || '').replace(/_/g, ' ');

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { provider } = await getPublicProviderBySlug(slug);
  if (!provider) return { title: 'Daycare not found' };
  return {
    title: `${provider.business_name} — ${provider.city || ''} ${provider.state || ''}`.trim(),
    description: (provider.description || `${programTypeLabel(provider.business_type)} in ${provider.city}, ${provider.state}.`).slice(0, 160),
  };
}

export default function ProviderPage({ params }) {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <Suspense fallback={<div style={{ minHeight: '70vh' }} />}>
          <ProviderProfile params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function ProviderProfile({ params }) {
  const { slug } = await params;
  const { provider, isSample } = await getPublicProviderBySlug(slug);
  if (!provider) notFound();

  const [reviews, ratings] = await Promise.all([getPublishedReviews(provider.id), getRatingSummaries()]);
  const rating = ratings[provider.id];
  const open = totalOpenings(provider);
  const photos = (provider.photos || []).filter(Boolean);
  const hours = provider.operating_hours || {};
  const tuition = AGE_GROUPS.map(g => ({ label: g.label.split(' (')[0], price: Number(provider[g.tuition]) || null })).filter(t => t.price);

  return (
    <>
      {isSample && <div className={styles.demoBanner}>Sample listing — the database is not connected in this environment.</div>}

      <div className={styles.heroSection}>
        <div className={styles.heroImage}>
          {photos[0] && <img src={photos[0]} alt={`${provider.business_name}`} className={styles.heroPhoto} />}
          <span className={styles.typeLabel}>{programTypeLabel(provider.business_type)}</span>
        </div>
        <div className={styles.heroInfo}>
          <h1>{provider.business_name}</h1>
          <p className={styles.location}>{[provider.street_address, provider.city, provider.state].filter(Boolean).join(', ')} {provider.zip_code}</p>
          <div className={styles.quickStats}>
            <span>Ages {ageRangeLabel(provider.ages_min_months, provider.ages_max_months)}</span>
            <span>{open > 0 ? `${open} opening${open !== 1 ? 's' : ''}` : provider.waitlist_available ? 'Waitlist available' : 'Contact for availability'}</span>
            {rating && <span><span className={styles.stars}>★</span> {rating.average} ({rating.count} review{rating.count !== 1 ? 's' : ''})</span>}
          </div>
          {provider.verified_by_carepoly && <div className={styles.verifiedBadge}>CarePoly Verified</div>}
          <div className={styles.heroCta}>
            <a href="#actions" className="btn btn-coral">Request a tour</a>
            <Link href={`/find-childcare?provider=${provider.slug}`} className="btn btn-outline">Get matched by a guide</Link>
          </div>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.mainCol}>
          {provider.description && (
            <section className={styles.section}>
              <h2>About</h2>
              <p style={{ whiteSpace: 'pre-line' }}>{provider.description}</p>
            </section>
          )}

          {photos.length > 1 && (
            <section className={styles.section}>
              <h2>Photos</h2>
              <div className={styles.gallery}>
                {photos.map((src, i) => <img key={src} src={src} alt={`${provider.business_name} photo ${i + 1}`} loading="lazy" />)}
              </div>
            </section>
          )}

          <section className={styles.section}>
            <h2>Program details</h2>
            <div className={styles.detailGrid}>
              <div><strong>Curriculum</strong><span>{(provider.curriculum || []).map(pretty).join(', ') || '—'}</span></div>
              <div><strong>Languages</strong><span>{(provider.languages || []).join(', ') || '—'}</span></div>
              <div><strong>Meals provided</strong><span>{provider.meals_provided ? 'Yes' : 'No'}</span></div>
              <div><strong>Outdoor play</strong><span>{provider.outdoor_play ? 'Yes' : 'No'}</span></div>
              <div><strong>Transportation</strong><span>{provider.transportation ? 'Yes' : 'No'}</span></div>
              {provider.enrollment_capacity ? <div><strong>Capacity</strong><span>{provider.enrollment_capacity} children</span></div> : null}
            </div>
            {provider.meal_details && <p style={{ marginTop: 12 }}>{provider.meal_details}</p>}
          </section>

          <section className={styles.section}>
            <h2>Tuition</h2>
            <p className={styles.disclaimer}>Monthly rates supplied by the daycare. Your CarePoly guide confirms current pricing before a tour.</p>
            {tuition.length ? (
              <div className={styles.tuitionGrid}>
                {tuition.map(t => (
                  <div key={t.label} className={styles.tuitionCard}>
                    <span className={styles.tuitionLabel}>{t.label}</span>
                    <span className={styles.tuitionPrice}>${t.price.toLocaleString()}/mo</span>
                  </div>
                ))}
              </div>
            ) : <p>Tuition available on request.</p>}
            {provider.registration_fee ? <p style={{ marginTop: 12 }}>Registration fee: ${Number(provider.registration_fee).toLocaleString()}</p> : null}
            {provider.tuition_notes && <p style={{ marginTop: 8 }}>{provider.tuition_notes}</p>}
          </section>

          <section className={styles.section}>
            <h2>Availability</h2>
            {open > 0 ? (
              <div className={styles.openList}>
                {Object.entries(provider.openings || {}).map(([group, slots]) => {
                  const ft = Number(slots?.full_time) || 0;
                  const pt = Number(slots?.part_time) || 0;
                  if (!ft && !pt) return null;
                  return (
                    <div key={group} className={styles.openingRow}>
                      <span className={styles.openingGroup}>{pretty(group)}</span>
                      <span>{[ft && `${ft} full-time`, pt && `${pt} part-time`].filter(Boolean).join(' · ')}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p>No openings listed right now.{provider.waitlist_available ? ' This daycare keeps a waitlist.' : ''}</p>
            )}
            {provider.availability_updated_at && (
              <p className={styles.disclaimer} style={{ marginTop: 8 }}>
                Last updated by the daycare on {new Date(provider.availability_updated_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}.
              </p>
            )}
          </section>

          {Object.keys(hours).length > 0 && (
            <section className={styles.section}>
              <h2>Hours</h2>
              <div className={styles.hoursGrid}>
                {DAYS.filter(d => hours[d]).map(d => (
                  <div key={d} className={styles.hourRow}><span>{d}</span><span>{hours[d].open} – {hours[d].close}</span></div>
                ))}
              </div>
            </section>
          )}

          <section className={styles.section} id="reviews">
            <h2>Parent reviews</h2>
            {rating && <p className={styles.ratingLine}><span className={styles.stars}>{'★'.repeat(Math.round(rating.average))}</span> {rating.average} out of 5 · {rating.count} review{rating.count !== 1 ? 's' : ''}</p>}
            {reviews.length ? reviews.map(r => (
              <div key={r.id} className={styles.review}>
                <span className={styles.stars} aria-label={`${r.rating} out of 5 stars`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                {r.title && <strong>{r.title}</strong>}
                <p>{r.body}</p>
                <span className={styles.reviewDate}>{new Date(r.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
              </div>
            )) : (
              <p>No parent reviews yet. If your family has attended {provider.business_name}, log in as a parent to share your experience.</p>
            )}
          </section>
        </div>

        <aside className={styles.sidebar}>
          <div className={styles.sideCard} id="actions">
            <Suspense fallback={<p className={styles.actionHint}>Loading…</p>}>
              <ParentActions provider={provider} />
            </Suspense>
          </div>

          <div className={styles.sideCard}>
            <h3>Licensing</h3>
            <div className={styles.licenseInfo}>
              <div><strong>License #</strong><span>{provider.license_number || '—'}</span></div>
              <div><strong>Authority</strong><span>{provider.licensing_authority || '—'}</span></div>
              <div><strong>Status</strong><span className={styles.licenseActive}>{provider.license_status || '—'}</span></div>
              <div><strong>Source</strong><span style={{ textTransform: 'capitalize', fontSize: 13 }}>{pretty(provider.license_source)}</span></div>
            </div>
            {!provider.verified_by_carepoly && <p className={styles.unverified}>License information has not yet been independently verified by CarePoly.</p>}
          </div>

          {(provider.phone || provider.email || provider.website) && (
            <div className={styles.sideCard}>
              <h3>Contact</h3>
              <div className={styles.contactInfo}>
                {provider.phone && <div>{provider.phone}</div>}
                {provider.email && <div>{provider.email}</div>}
                {provider.website && /^https?:\/\//.test(provider.website) && provider.website !== 'https://example.com' && (
                  <div><a href={provider.website} target="_blank" rel="noopener noreferrer nofollow">Website</a></div>
                )}
              </div>
            </div>
          )}

          <div className={styles.disclosure}>
            <strong>Disclosure:</strong> CarePoly receives a referral fee from participating daycares upon successful enrollment. Our recommendations are based on family needs, not fee amounts. Parents never pay CarePoly.
          </div>
        </aside>
      </div>
    </>
  );
}

async function ParentActions({ provider }) {
  const user = await getCurrentUser();
  const returnTo = `/providers/${provider.slug}`;

  if (!user) {
    return (
      <>
        <h3>Interested?</h3>
        <p className={styles.actionHint}>Create a free parent account to save this daycare, request a tour, or leave a review.</p>
        <div className={styles.actionList}>
          <Link href={`/login?mode=signup&next=${encodeURIComponent(returnTo)}`} className="btn btn-coral">Create free account</Link>
          <Link href={`/login?next=${encodeURIComponent(returnTo)}`} className="btn btn-outline">Log in</Link>
        </div>
      </>
    );
  }

  if (user.role !== 'parent') {
    return (
      <>
        <h3>Parent tools</h3>
        <p className={styles.actionHint}>Saving daycares, tour requests and reviews are available to parent accounts.</p>
      </>
    );
  }

  const supabase = await createSupabaseServerClient();
  const [fav, tours, review] = await Promise.all([
    supabase.from('parent_favorites').select('id').eq('parent_id', user.id).eq('provider_id', provider.id).maybeSingle(),
    supabase.from('tour_requests').select('id, status').eq('parent_id', user.id).eq('provider_id', provider.id).in('status', ['requested', 'scheduled']).limit(1),
    supabase.from('reviews').select('id, status').eq('parent_id', user.id).eq('provider_id', provider.id).maybeSingle(),
  ]);
  const isFavorite = Boolean(fav.data);
  const openTour = tours.data?.[0];
  const myReview = review.data;

  return (
    <>
      <h3>Your next step</h3>
      <form action={toggleFavorite} style={{ marginBottom: 16 }}>
        <input type="hidden" name="provider_id" value={provider.id} />
        <input type="hidden" name="return_to" value={returnTo} />
        <button type="submit" className={`btn ${isFavorite ? 'btn-coral' : 'btn-outline'} ${styles.favBtn}`} aria-pressed={isFavorite}>
          {isFavorite ? '♥ Saved to your list' : '♡ Save this daycare'}
        </button>
      </form>

      {openTour ? (
        <p className={styles.actionHint}>
          Your tour request is <strong>{openTour.status === 'scheduled' ? 'scheduled' : 'with your guide'}</strong>. Track it in <Link href="/dashboard/parent" style={{ color: 'var(--coral-text)' }}>your dashboard</Link>.
        </p>
      ) : (
        <TourRequestForm providerId={provider.id} />
      )}

      <details style={{ marginTop: 20 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>Ask your guide a question</summary>
        <div style={{ marginTop: 12 }}>
          <MessageForm providerId={provider.id} placeholder={`Ask about ${provider.business_name}…`} />
        </div>
      </details>

      <details style={{ marginTop: 16 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>{myReview ? 'Your review' : 'Write a review'}</summary>
        <div style={{ marginTop: 12 }}>
          {myReview
            ? <p className={styles.actionHint}>{myReview.status === 'published' ? 'Your review is published. Thank you!' : myReview.status === 'pending' ? 'Your review is waiting for our team to check it.' : 'Your review was not published.'}</p>
            : <ReviewForm providerId={provider.id} />}
        </div>
      </details>
    </>
  );
}
