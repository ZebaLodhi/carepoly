'use client';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import styles from './page.module.css';

const PARENT_JOURNEY = [
  { step: 1, title: 'Submit Inquiry', desc: 'Parents share their needs, preferences, and location through our guided form.' },
  { step: 2, title: 'Smart Matching', desc: 'CarePoly reviews the inquiry and matches families with suitable daycare options.' },
  { step: 3, title: 'Recommendations', desc: 'Parents receive a curated shortlist of vetted providers tailored to their needs.' },
  { step: 4, title: 'Tour Scheduling', desc: 'We coordinate tours so families can visit and experience each daycare firsthand.' },
  { step: 5, title: 'Follow-Up', desc: 'After tours, we check in. Happy? We guide enrollment. Not satisfied? We find alternatives.' },
  { step: 6, title: 'Enrollment', desc: 'Once a family chooses, we assist with the enrollment process from start to finish.' },
];

const DAYCARE_JOURNEY = [
  { title: 'Register', desc: 'Daycares join as partners — no listing fees, no upfront costs.' },
  { title: 'Get Qualified Leads', desc: 'Receive referrals from families who match your program, age range, and openings.' },
  { title: 'Manage Leads', desc: 'Track incoming leads, schedule tours, and update availability through your dashboard.' },
  { title: 'Host Tours', desc: 'Welcome families, showcase your program, and make a great impression.' },
  { title: 'Enroll Families', desc: 'When a referred family enrolls, confirm it in your dashboard.' },
  { title: 'Referral Fee', desc: 'Pay a one-time referral fee only upon successful enrollment. No enrollment = no fee.' },
];

const PILLARS = [
  { title: 'Parents', subtitle: 'Find the perfect daycare', color: 'var(--coral)', items: ['Free personalized guidance', 'Curated provider matches', 'Tour scheduling support', 'Post-tour follow-up', 'Enrollment assistance'] },
  { title: 'CarePoly', subtitle: 'The trusted bridge', color: 'var(--gold)', items: ['Human-guided matching', 'Quality verification', 'Transparent process', 'Satisfaction follow-up', 'No listing directory'] },
  { title: 'Daycares', subtitle: 'Grow your enrollment', color: 'var(--green-dark)', items: ['No upfront costs', 'Qualified lead delivery', 'Dashboard management', 'Fee on enrollment only', 'Profile & availability tools'] },
];

export default function EcosystemPage() {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <section className={styles.hero}>
          <h1>The CarePoly Ecosystem</h1>
          <p>A transparent, human-guided platform connecting families with quality childcare — and helping daycares grow through trusted referrals.</p>
        </section>

        <section className={styles.section}>
          <h2>Three Pillars</h2>
          <div className={styles.pillars}>
            {PILLARS.map(pillar => (
              <div key={pillar.title} className={styles.pillar}>
                <div className={styles.pillarHeader} style={{ background: pillar.color }}>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.subtitle}</p>
                </div>
                <ul className={styles.pillarList}>
                  {pillar.items.map(item => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section} style={{ background: 'var(--cream)' }}>
          <h2>The Parent Journey</h2>
          <p className={styles.sectionDesc}>From first inquiry to enrollment day — we guide families every step.</p>
          <div className={styles.timeline}>
            {PARENT_JOURNEY.map(item => (
              <div key={item.step} className={styles.timelineItem}>
                <div className={styles.timelineDot}>{item.step}</div>
                <div className={styles.timelineContent}>
                  <h4>{item.title}</h4>
                  <p>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div style={{ textAlign: 'center', padding: '32px 0' }}>
          <Link href="/find-childcare" className="btn btn-coral">Ready to start? Find Childcare &rarr;</Link>
        </div>

        <section className={styles.section}>
          <h2>The Daycare Partner Journey</h2>
          <p className={styles.sectionDesc}>Join our network at zero cost. Pay only when families enroll.</p>
          <div className={styles.cardGrid}>
            {DAYCARE_JOURNEY.map((item, i) => (
              <div key={i} className={styles.journeyCard}>
                <span className={styles.journeyStep}>{i + 1}</span>
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <div style={{ textAlign: 'center', padding: '32px 0' }}>
          <Link href="/partner" className="btn btn-dark">Join our provider network &rarr;</Link>
        </div>

        <section className={styles.section} style={{ background: 'var(--green-dark)', color: 'white' }}>
          <h2 style={{ color: 'white' }}>How Revenue Works</h2>
          <div className={styles.revenueFlow}>
            <div className={styles.revenueCard}>
              <h4>Parents</h4>
              <p>Never pay CarePoly. Our service is completely free for families.</p>
            </div>
            <div className={styles.revenueArrow}>→</div>
            <div className={styles.revenueCard}>
              <h4>Enrollment</h4>
              <p>A family chooses a daycare and officially enrolls their child.</p>
            </div>
            <div className={styles.revenueArrow}>→</div>
            <div className={styles.revenueCard}>
              <h4>Referral Fee</h4>
              <p>The daycare pays CarePoly a one-time referral fee. Fee type (fixed, percentage, or weekly tuition) is agreed in advance.</p>
            </div>
          </div>
          <div className={styles.revenueNote}>
            <strong>Transparency Commitment:</strong> CarePoly discloses that it receives compensation from providers. Recommendations are based on family needs and provider suitability, never on fee amounts.
          </div>
        </section>

        <section className={styles.section}>
          <h2>Why CarePoly Is Different</h2>
          <div className={styles.diffGrid}>
            {[
              { title: 'Not a Directory', desc: 'We do not dump a list of daycares on you. We actively match, guide, and follow up.' },
              { title: 'Human-Guided', desc: 'Real people review every inquiry. Technology assists; it does not replace the human touch.' },
              { title: 'Free for Parents', desc: 'Parents never pay. We earn only when a referred family successfully enrolls.' },
              { title: 'Verified Information', desc: 'We clearly label what is verified and what is provider-supplied. No fabricated data.' },
              { title: 'Satisfaction Loop', desc: 'After every tour, we follow up. Not happy? We find alternatives. No dead ends.' },
              { title: 'Transparent Fees', desc: 'Fee structures are agreed upfront with providers. No hidden costs for anyone.' },
            ].map((item, i) => (
              <div key={i} className={styles.diffCard}>
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.ctaSection}>
          <h2>Ready to Get Started?</h2>
          <div className={styles.ctaButtons}>
            <Link href="/find-childcare" className="btn btn-coral btn-lg">Find Childcare</Link>
            <Link href="/partner" className="btn btn-white btn-lg">Become a Partner</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
