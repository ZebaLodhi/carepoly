import { Suspense } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { MessageForm, MyDetailsForm } from '@/components/ParentForms';
import { cancelTourRequest, deleteReview } from '@/app/actions/parent';
import { signOut } from '@/app/login/actions';
import { claimMyRecords, requireUser } from '@/lib/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { statusColors } from '@/lib/mock-data';
import styles from './page.module.css';

export const metadata = { title: 'My Dashboard', robots: { index: false } };

const JOURNEY_STEPS = [
  { key: 'submitted', label: 'Request sent', desc: 'We received your request' },
  { key: 'matching', label: 'Finding matches', desc: 'Your guide is reviewing options' },
  { key: 'recommendations_sent', label: 'Recommendations', desc: 'Review your matches' },
  { key: 'tours_scheduled', label: 'Tours', desc: 'Visit your top picks' },
  { key: 'deciding', label: 'Deciding', desc: 'Take your time' },
  { key: 'enrolled', label: 'Enrolled', desc: 'Welcome to your new daycare!' },
];
const STEP_OF = { reviewing: 'submitted', tours_completed: 'tours_scheduled' };
const TOUR_LABEL = { requested: 'With your guide', scheduled: 'Scheduled', completed: 'Completed', cancelled: 'Cancelled' };
const REVIEW_LABEL = { pending: 'Waiting for review by our team', published: 'Published', rejected: 'Not published' };

const fmtDate = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function ParentDashboardPage() {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <Suspense fallback={<div className={styles.container}><p>Loading your dashboard…</p></div>}>
          <Dashboard />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function Dashboard() {
  const user = await requireUser(['parent'], '/dashboard/parent');
  await claimMyRecords();
  const supabase = await createSupabaseServerClient();

  const [inquiries, favorites, tourRequests, messages, reviews] = await Promise.all([
    supabase.from('parent_inquiries').select('id, status, zip_code, search_radius_miles, children, desired_start_date, schedule_type, budget_monthly_max, created_at').eq('parent_id', user.id).order('created_at', { ascending: false }).limit(5),
    supabase.from('parent_favorites').select('id, created_at, providers(id, slug, business_name, city, state, photos)').eq('parent_id', user.id).order('created_at', { ascending: false }),
    supabase.from('tour_requests').select('id, status, preferred_times, created_at, providers(slug, business_name)').eq('parent_id', user.id).order('created_at', { ascending: false }).limit(50),
    supabase.from('messages').select('id, body, from_carepoly, created_at, providers(business_name)').eq('parent_id', user.id).order('created_at', { ascending: true }).limit(200),
    supabase.from('reviews').select('id, rating, title, status, created_at, providers(slug, business_name)').eq('parent_id', user.id).order('created_at', { ascending: false }),
  ]);

  const inquiry = inquiries.data?.[0];
  const stepKey = inquiry ? (STEP_OF[inquiry.status] || inquiry.status) : null;
  const currentStep = Math.max(0, JOURNEY_STEPS.findIndex(s => s.key === stepKey));
  const saved = (favorites.data || []).filter(f => f.providers);

  return (
    <div className={styles.container}>
      <div className={styles.welcome}>
        <h1>Welcome{user.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}</h1>
        <p>Your childcare search in one place.</p>
      </div>

      {!user.emailConfirmed && (
        <div className={styles.demoBanner} style={{ position: 'static', marginBottom: 24 }}>Please confirm your email address ({user.email}) to link any requests you sent before signing up.</div>
      )}

      {inquiry ? (
        <section className={styles.progressSection}>
          <h2>Your search with CarePoly</h2>
          {['paused', 'closed'].includes(inquiry.status) ? (
            <p className={styles.muted}>This request is {inquiry.status}. <Link href="/find-childcare" style={{ color: 'var(--coral-text)' }}>Start a new request</Link> anytime.</p>
          ) : (
            <div className={styles.progressTrack}>
              {JOURNEY_STEPS.map((step, i) => (
                <div key={step.key} className={`${styles.step} ${i <= currentStep ? styles.stepComplete : ''} ${i === currentStep ? styles.stepCurrent : ''}`}>
                  <div className={styles.stepDot}>{i < currentStep ? '✓' : i + 1}</div>
                  <div className={styles.stepInfo}><strong>{step.label}</strong><span>{step.desc}</span></div>
                </div>
              ))}
            </div>
          )}
          <p className={styles.muted} style={{ marginTop: 12 }}>
            Request sent {fmtDate(inquiry.created_at)} · ZIP {inquiry.zip_code}
            {inquiry.desired_start_date ? ` · start ${inquiry.desired_start_date}` : ''}
            {inquiry.budget_monthly_max ? ` · up to $${Number(inquiry.budget_monthly_max).toLocaleString()}/mo` : ''}
          </p>
        </section>
      ) : (
        <section className={`${styles.card} ${styles.sectionCard}`}>
          <h2>Get matched by a CarePoly guide</h2>
          <p className={styles.muted} style={{ marginBottom: 12 }}>Tell us about your child and schedule, and a real person will shortlist daycares with openings that fit. It&apos;s free for parents.</p>
          <Link href="/find-childcare" className="btn btn-coral">Start my request</Link>
        </section>
      )}

      <section className={`${styles.card} ${styles.sectionCard}`}>
        <h2>Saved daycares ({saved.length})</h2>
        {saved.length ? (
          <div className={styles.favList}>
            {saved.map(f => (
              <Link key={f.id} href={`/providers/${f.providers.slug}`} className={styles.favItem}>
                <img src={f.providers.photos?.[0] || '/images/card-1.jpg'} alt="" />
                <span><strong>{f.providers.business_name}</strong><small>{[f.providers.city, f.providers.state].filter(Boolean).join(', ')}</small></span>
              </Link>
            ))}
          </div>
        ) : <p className={styles.muted}>Nothing saved yet. <Link href="/search" style={{ color: 'var(--coral-text)' }}>Browse daycares</Link> and tap &ldquo;Save&rdquo; on ones you like.</p>}
      </section>

      <div className={styles.grid}>
        <section className={styles.card}>
          <h2>Tour requests</h2>
          {tourRequests.data?.length ? tourRequests.data.map(t => (
            <div key={t.id} className={styles.row}>
              <div>
                <strong>{t.providers ? <Link href={`/providers/${t.providers.slug}`}>{t.providers.business_name}</Link> : 'Daycare no longer listed'}</strong>
                <div className={styles.muted}>Requested {fmtDate(t.created_at)}{t.preferred_times ? ` · ${t.preferred_times}` : ''}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="badge" style={{ background: (statusColors[t.status] || statusColors.requested).bg, color: (statusColors[t.status] || statusColors.requested).text }}>{TOUR_LABEL[t.status]}</span>
                {['requested', 'scheduled'].includes(t.status) && (
                  <form action={cancelTourRequest}><input type="hidden" name="id" value={t.id} /><button type="submit" className="btn btn-outline btn-sm">Cancel</button></form>
                )}
              </div>
            </div>
          )) : <p className={styles.muted}>No tour requests yet. Open any daycare&apos;s page and choose &ldquo;Request a tour&rdquo;.</p>}
        </section>

        <section className={styles.card}>
          <h2>Your reviews</h2>
          {reviews.data?.length ? reviews.data.map(r => (
            <div key={r.id} className={styles.row}>
              <div>
                <strong>{r.providers?.business_name || 'Daycare'}</strong> <span style={{ color: '#E0A400' }}>{'★'.repeat(r.rating)}</span>
                <div className={styles.muted}>{REVIEW_LABEL[r.status]}</div>
              </div>
              <form action={deleteReview}><input type="hidden" name="id" value={r.id} /><button type="submit" className="btn btn-outline btn-sm">Delete</button></form>
            </div>
          )) : <p className={styles.muted}>Reviews you write appear here.</p>}
        </section>
      </div>

      <section className={`${styles.card} ${styles.sectionCard}`} id="messages">
        <h2>Messages with your CarePoly guide</h2>
        <div className={styles.thread}>
          {messages.data?.length ? messages.data.map(m => (
            <div key={m.id} className={`${styles.bubble} ${m.from_carepoly ? styles.bubbleGuide : styles.bubbleMine}`}>
              {m.body}
              <span className={styles.bubbleMeta}>{m.from_carepoly ? 'CarePoly guide' : 'You'} · {fmtDate(m.created_at)}{m.providers ? ` · about ${m.providers.business_name}` : ''}</span>
            </div>
          )) : <p className={styles.muted}>No messages yet. Ask anything — about a daycare, tuition, or what to look for on a tour.</p>}
        </div>
        <MessageForm />
      </section>

      <section className={`${styles.card} ${styles.sectionCard}`}>
        <h2>Your details</h2>
        <p className={styles.muted} style={{ marginBottom: 12 }}>Signed in as {user.email}</p>
        <MyDetailsForm fullName={user.fullName} phone={user.phone} />
      </section>

      <form action={signOut}><button className="btn btn-outline" type="submit">Log out</button></form>

      <div className={styles.disclosure}>
        CarePoly is free for parents. We receive referral fees from daycares when a family enrolls. Our recommendations are always based on your family&apos;s needs.
      </div>
    </div>
  );
}
