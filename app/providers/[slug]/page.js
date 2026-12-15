'use client';
import { useParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { mockProviders, DEMO_BADGE } from '@/lib/mock-data';
import styles from './page.module.css';

function totalOpenings(provider) {
  if (!provider.openings) return 0;
  return Object.values(provider.openings).reduce((sum, group) =>
    sum + (group.full_time || 0) + (group.part_time || 0), 0);
}

export default function ProviderProfilePage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
      <ProviderProfile />
    </Suspense>
  );
}

function ProviderProfile() {
  const { slug } = useParams();
  const provider = mockProviders.find(p => p.slug === slug);

  if (!provider) {
    return (
      <>
        <Header />
        <main style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>Provider Not Found</h1>
          <p style={{ color: 'var(--text-muted)' }}>This provider profile does not exist or has been removed.</p>
          <Link href="/search" className="btn btn-coral">Back to Search</Link>
        </main>
        <Footer />
      </>
    );
  }

  const days = provider.operating_hours ? Object.entries(provider.operating_hours) : [];

  return (
    <>
      <Header />
      <main className={styles.main}>
        <div className={styles.demoBanner}>{DEMO_BADGE}</div>

        <div className={styles.heroSection}>
          <div className={styles.heroImage}>
            <span className={styles.typeLabel}>{provider.business_type.replace('_', ' ')}</span>
          </div>
          <div className={styles.heroInfo}>
            <h1>{provider.business_name}</h1>
            <p className={styles.location}>{provider.street_address}, {provider.city}, {provider.state} {provider.zip_code}</p>
            <div className={styles.quickStats}>
              <span>Ages {Math.floor(provider.ages_min_months / 12)}–{Math.floor(provider.ages_max_months / 12)} yr</span>
              <span>Contact for availability</span>
              <span>Capacity: {provider.enrollment_capacity}</span>
            </div>
            {provider.verified_by_carepoly && (
              <div className={styles.verifiedBadge}>CarePoly Verified</div>
            )}
            <div className={styles.heroCta}>
              <Link href={`/find-childcare?provider=${provider.slug}`} className="btn btn-coral">Inquire About This Provider</Link>
              <a href={`tel:${provider.phone}`} className="btn btn-outline">Call {provider.phone}</a>
            </div>
          </div>
        </div>

        <div className={styles.content}>
          <div className={styles.mainCol}>
            <section className={styles.section}>
              <h2>About</h2>
              <p>{provider.description}</p>
            </section>

            <section className={styles.section}>
              <h2>Program Details</h2>
              <div className={styles.detailGrid}>
                <div><strong>Curriculum</strong><span>{(provider.curriculum || []).map(c => c.replace('_', ' ')).join(', ')}</span></div>
                <div><strong>Languages</strong><span>{(provider.languages || []).join(', ')}</span></div>
                <div><strong>Meals Provided</strong><span>{provider.meals_provided ? 'Yes' : 'No'}</span></div>
                <div><strong>Outdoor Play</strong><span>{provider.outdoor_play ? 'Yes' : 'No'}</span></div>
                <div><strong>Transportation</strong><span>{provider.transportation ? 'Yes' : 'No'}</span></div>
              </div>
            </section>

            <section className={styles.section}>
              <h2>Tuition</h2>
              <p className={styles.disclaimer}>Tuition rates supplied by provider. Contact them directly to verify current pricing.</p>
              <div className={styles.tuitionGrid}>
                {provider.tuition_infant_monthly && <div className={styles.tuitionCard}><span className={styles.tuitionLabel}>Infant</span><span className={styles.tuitionPrice}>${provider.tuition_infant_monthly.toLocaleString()}/mo</span></div>}
                {provider.tuition_toddler_monthly && <div className={styles.tuitionCard}><span className={styles.tuitionLabel}>Toddler</span><span className={styles.tuitionPrice}>${provider.tuition_toddler_monthly.toLocaleString()}/mo</span></div>}
                {provider.tuition_preschool_monthly && <div className={styles.tuitionCard}><span className={styles.tuitionLabel}>Preschool</span><span className={styles.tuitionPrice}>${provider.tuition_preschool_monthly.toLocaleString()}/mo</span></div>}
                {provider.tuition_school_age_monthly && <div className={styles.tuitionCard}><span className={styles.tuitionLabel}>School Age</span><span className={styles.tuitionPrice}>${provider.tuition_school_age_monthly.toLocaleString()}/mo</span></div>}
              </div>
            </section>

            <section className={styles.section}>
              <h2>Availability</h2>
              <p className={styles.disclaimer}>Contact the provider directly or <Link href={`/find-childcare?provider=${provider.slug}`} style={{ color: 'var(--coral-text)' }}>submit an inquiry</Link> for current availability. Openings change frequently and are confirmed at the time of referral.</p>
            </section>

            <section className={styles.section}>
              <h2>Hours of Operation</h2>
              <div className={styles.hoursGrid}>
                {days.map(([day, hours]) => (
                  <div key={day} className={styles.hourRow}>
                    <span>{day}</span>
                    <span>{hours.open} – {hours.close}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className={styles.section}>
              <h2>Parent Reviews</h2>
              <div style={{ background: 'var(--bg)', borderRadius: 16, padding: '28px 24px', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: 15, margin: 0 }}>
                  No parent reviews yet. If your family has attended {provider.business_name}, we&apos;d love to hear about your experience.
                </p>
              </div>
            </section>
          </div>

          <aside className={styles.sidebar}>
            <div className={styles.sideCard}>
              <h3>Licensing</h3>
              <div className={styles.licenseInfo}>
                <div><strong>License #</strong><span>{provider.license_number}</span></div>
                <div><strong>Authority</strong><span>{provider.licensing_authority}</span></div>
                <div><strong>Status</strong><span className={styles.licenseActive}>{provider.license_status}</span></div>
                <div><strong>Source</strong><span style={{ textTransform: 'capitalize', fontSize: 13 }}>{provider.license_source?.replace(/_/g, ' ')}</span></div>
              </div>
              {!provider.verified_by_carepoly && (
                <p className={styles.unverified}>License information has not yet been independently verified by CarePoly.</p>
              )}
            </div>

            <div className={styles.sideCard}>
              <h3>Contact</h3>
              <div className={styles.contactInfo}>
                <div>{provider.phone}</div>
                <div>{provider.email}</div>
                {provider.website && provider.website !== 'https://example.com' && <div><a href={provider.website} target="_blank" rel="noopener noreferrer">Website</a></div>}
              </div>
            </div>

            <div className={styles.sideCard} style={{ background: 'var(--cream)' }}>
              <h3>Need Help Choosing?</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>Our team can help you find the right fit and guide you through scheduling a tour.</p>
              <Link href="/find-childcare" className="btn btn-coral" style={{ width: '100%' }}>Get Personalized Help</Link>
            </div>

            <div className={styles.disclosure}>
              <strong>Disclosure:</strong> CarePoly receives a referral fee from participating providers upon successful enrollment. Our recommendations are based on family needs and provider suitability, not fee amounts. Parents never pay CarePoly.
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
