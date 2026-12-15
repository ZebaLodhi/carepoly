'use client';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { mockInquiries, mockTours, statusColors, DEMO_BADGE } from '@/lib/mock-data';
import styles from './page.module.css';

const JOURNEY_STEPS = [
  { key: 'submitted', label: 'Inquiry Submitted', desc: 'We received your request' },
  { key: 'matching', label: 'Finding Matches', desc: 'Our team is reviewing options' },
  { key: 'recommendations_sent', label: 'Recommendations Ready', desc: 'Review your matched providers' },
  { key: 'tours_scheduled', label: 'Tours Scheduled', desc: 'Visit your selected daycares' },
  { key: 'deciding', label: 'Deciding', desc: 'Take your time to choose' },
  { key: 'enrolled', label: 'Enrolled', desc: 'Welcome to your new daycare!' },
];

function getStepIndex(status) {
  const idx = JOURNEY_STEPS.findIndex(s => s.key === status);
  return idx >= 0 ? idx : 0;
}

export default function ParentDashboard() {
  const inquiry = mockInquiries[0];
  const tours = mockTours;
  const currentStep = getStepIndex(inquiry.status);

  return (
    <>
      <Header />
      <main className={styles.main}>
        <div className={styles.demoBanner}>{DEMO_BADGE}</div>

        <div className={styles.container}>
          <div className={styles.welcome}>
            <h1>Welcome, {inquiry.guest_name.split(' ')[0]}</h1>
            <p>Here is an overview of your childcare search journey.</p>
          </div>

          <section className={styles.progressSection}>
            <h2>Your Journey</h2>
            <div className={styles.progressTrack}>
              {JOURNEY_STEPS.map((step, i) => (
                <div key={step.key} className={`${styles.step} ${i <= currentStep ? styles.stepComplete : ''} ${i === currentStep ? styles.stepCurrent : ''}`}>
                  <div className={styles.stepDot}>
                    {i < currentStep ? '✓' : i + 1}
                  </div>
                  <div className={styles.stepInfo}>
                    <strong>{step.label}</strong>
                    <span>{step.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className={styles.grid}>
            <section className={styles.card}>
              <h2>Your Inquiry</h2>
              <div className={styles.infoList}>
                <div><span>Reference</span><strong>{inquiry.id}</strong></div>
                <div><span>Children</span><strong>{inquiry.children.map(c => c.name).join(', ')}</strong></div>
                <div><span>Location</span><strong>ZIP {inquiry.zip_code} ({inquiry.search_radius_miles} mi radius)</strong></div>
                <div><span>Start Date</span><strong>{inquiry.desired_start_date}</strong></div>
                <div><span>Schedule</span><strong style={{ textTransform: 'capitalize' }}>{inquiry.schedule_type.replace('_', ' ')}</strong></div>
                <div><span>Budget</span><strong>${inquiry.budget_monthly_max?.toLocaleString()}/mo max</strong></div>
                <div>
                  <span>Status</span>
                  <span className="badge" style={{ background: (statusColors[inquiry.status] || {}).bg, color: (statusColors[inquiry.status] || {}).text }}>
                    {(statusColors[inquiry.status] || {}).label}
                  </span>
                </div>
              </div>
            </section>

            <section className={styles.card}>
              <h2>Upcoming Tours</h2>
              {tours.length > 0 ? tours.map(tour => (
                <div key={tour.id} className={styles.tourCard}>
                  <div className={styles.tourDate}>
                    <span className={styles.tourDay}>{new Date(tour.scheduled_date).toLocaleDateString('en-US', { day: 'numeric' })}</span>
                    <span className={styles.tourMonth}>{new Date(tour.scheduled_date).toLocaleDateString('en-US', { month: 'short' })}</span>
                  </div>
                  <div>
                    <strong>{tour.provider_name}</strong>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{tour.scheduled_time} &middot; {tour.confirmed_by_provider ? 'Confirmed' : 'Pending'}</p>
                  </div>
                </div>
              )) : (
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No tours scheduled yet. We will reach out once we have found great matches for you.</p>
              )}
            </section>
          </div>

          <section className={styles.card}>
            <h2>What Happens Next?</h2>
            <div className={styles.nextSteps}>
              {currentStep < 2 && (
                <div className={styles.nextStep}>
                  <span className={styles.nextIcon}>🔍</span>
                  <div>
                    <strong>We are finding your matches</strong>
                    <p>Our team is reviewing daycare options that fit your needs. We will send recommendations soon.</p>
                  </div>
                </div>
              )}
              {currentStep === 2 && (
                <div className={styles.nextStep}>
                  <span className={styles.nextIcon}>📋</span>
                  <div>
                    <strong>Review your recommendations</strong>
                    <p>Check the providers we matched you with and let us know which ones you would like to tour.</p>
                  </div>
                </div>
              )}
              {currentStep === 3 && (
                <div className={styles.nextStep}>
                  <span className={styles.nextIcon}>🏫</span>
                  <div>
                    <strong>Attend your tours</strong>
                    <p>Visit the daycares, ask questions, and see the environment. We will check in with you after.</p>
                  </div>
                </div>
              )}
              <div className={styles.nextStep}>
                <span className={styles.nextIcon}>💬</span>
                <div>
                  <strong>Questions?</strong>
                  <p>Your CarePoly guide is here to help. Reach out anytime.</p>
                  <a
                    href={`mailto:hello@carepoly.com?subject=Question about inquiry ${inquiry.id}`}
                    className="btn btn-coral"
                    style={{ marginTop: 12, display: 'inline-block', fontSize: 14 }}
                  >
                    Contact My Guide
                  </a>
                </div>
              </div>
            </div>
          </section>

          <div className={styles.disclosure}>
            CarePoly is a free service for parents. We receive referral fees from daycare providers upon successful enrollment. Our recommendations are always based on your family&apos;s needs.
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
