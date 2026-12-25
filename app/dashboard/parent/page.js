import { ChildBackpack } from '@/components/Illustrations';
import DashHero, { HelpBand } from '@/components/DashHero';
import { Suspense } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { MessageForm, MyDetailsForm } from '@/components/ParentForms';
import { signOut } from '@/app/login/actions';
import { claimMyRecords, requireUser } from '@/lib/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import styles from './page.module.css';

export const metadata = { title: 'My Dashboard', robots: { index: false } };

const JOURNEY_STEPS = [
  { key: 'submitted', label: 'Request sent', desc: 'We received your request' },
  { key: 'matching', label: 'Finding matches', desc: 'Your guide is reviewing options' },
  { key: 'recommendations_sent', label: 'Options shared', desc: 'Your guide shares options with you' },
  { key: 'tours_scheduled', label: 'Visits', desc: 'Your guide arranges visits' },
  { key: 'deciding', label: 'Deciding', desc: 'Take your time' },
  { key: 'enrolled', label: 'Enrolled', desc: 'Welcome to your new daycare!' },
];
const STEP_OF = { reviewing: 'submitted', tours_completed: 'tours_scheduled' };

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

  const [inquiries, messages] = await Promise.all([
    supabase.from('parent_inquiries').select('*').eq('parent_id', user.id).order('created_at', { ascending: false }).limit(5),
    supabase.from('messages').select('id, body, from_carepoly, created_at').eq('parent_id', user.id).order('created_at', { ascending: true }).limit(200),
  ]);

  const inquiry = inquiries.data?.[0];
  const stepKey = inquiry ? (STEP_OF[inquiry.status] || inquiry.status) : null;
  const currentStep = Math.max(0, JOURNEY_STEPS.findIndex(s => s.key === stepKey));

  return (
    <div className={styles.container}>
      <DashHero
        tone="peach"
        eyebrow="Parent dashboard"
        title={`Welcome${user.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}.`}
        art={<ChildBackpack />}
        actions={inquiry
          ? <a href="#messages" className="btn btn-forest">Message your guide</a>
          : <Link href="/find-childcare" className="btn btn-forest">Start my request</Link>}
      >
        <p>Your childcare search in one place. Your CarePoly guide keeps you posted here, every step of the way.</p>
      </DashHero>

      {!user.emailConfirmed && (
        <div className={styles.demoBanner} style={{ position: 'static', marginBottom: 24 }}>Please confirm your email address ({user.email}) to link any requests you sent before signing up.</div>
      )}

      {inquiry ? (
        <section className={`${styles.card} ${styles.sectionCard} ${styles.progressSection}`}>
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
            Request sent {fmtDate(inquiry.created_at)}{inquiry.reference_id ? ` · Ref ${inquiry.reference_id}` : ''} · ZIP {inquiry.zip_code}
            {inquiry.desired_start_date ? ` · start ${inquiry.desired_start_date}` : ''}
            {inquiry.budget_monthly_max ? ` · up to $${Number(inquiry.budget_monthly_max).toLocaleString()}/mo` : ''}
          </p>
        </section>
      ) : (
        <section className={`${styles.card} ${styles.sectionCard}`}>
          <h2>Get matched by a CarePoly guide</h2>
          <p className={styles.muted} style={{ marginBottom: 12 }}>Tell us about your child and schedule, and a real person will shortlist daycares with openings that fit. It&apos;s free for parents.</p>
          <Link href="/find-childcare" className="btn btn-forest">Start my request</Link>
        </section>
      )}

      <section className={`${styles.card} ${styles.sectionCard}`} id="messages">
        <h2>Messages with your CarePoly guide</h2>
        <div className={styles.thread}>
          {messages.data?.length ? messages.data.map(m => (
            <div key={m.id} className={`${styles.bubble} ${m.from_carepoly ? styles.bubbleGuide : styles.bubbleMine}`}>
              {m.body}
              <span className={styles.bubbleMeta}>{m.from_carepoly ? 'CarePoly guide' : 'You'} · {fmtDate(m.created_at)}</span>
            </div>
          )) : <p className={styles.muted}>No messages yet. Ask your guide anything — about your search, tuition, or what to look for on a tour.</p>}
        </div>
        <MessageForm />
      </section>

      <section className={`${styles.card} ${styles.sectionCard}`}>
        <h2>Your details</h2>
        <p className={styles.muted} style={{ marginBottom: 12 }}>Signed in as {user.email}</p>
        <MyDetailsForm fullName={user.fullName} phone={user.phone} />
      </section>

      <HelpBand title="Questions? We're here." text="Your CarePoly guide is a real person. Ask anything about your search, tuition or tours.">
        <a href="#messages" className="btn btn-forest">Send a message</a>
        <a href="mailto:hello@carepoly.com" className="btn btn-outline">Email us</a>
      </HelpBand>

      <form action={signOut}><button className="btn btn-outline" type="submit">Log out</button></form>

      <div className={styles.disclosure}>
        CarePoly is free for parents. We receive referral fees from daycares when a family enrolls. Our recommendations are always based on your family&apos;s needs.
      </div>
    </div>
  );
}
