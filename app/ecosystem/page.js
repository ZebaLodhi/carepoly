import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import { HowPath } from '@/components/Illustrations';
import styles from './page.module.css';

const PARENT_JOURNEY = [
  { title: 'Submit inquiry', desc: 'Parents share their needs, preferences, and location through our guided form.' },
  { title: 'Matching', desc: 'CarePoly reviews the inquiry and matches families with suitable daycare options.' },
  { title: 'Recommendations', desc: 'Parents receive a curated shortlist of vetted providers tailored to their needs.' },
  { title: 'Tour scheduling', desc: 'We coordinate tours so families can visit and experience each daycare firsthand.' },
  { title: 'Follow-up', desc: 'After tours, we check in. Happy? We guide enrollment. Not satisfied? We find alternatives.' },
  { title: 'Enrollment', desc: 'Once a family chooses, we assist with the enrollment process from start to finish.' },
];

const DAYCARE_JOURNEY = [
  { title: 'Register', desc: 'Daycares join as partners, with no listing fees and no upfront costs.' },
  { title: 'Get qualified families', desc: 'Receive referrals from families who match your program, age range, and openings.' },
  { title: 'Keep openings current', desc: 'Update your spots by age group from your private dashboard. Only our team sees them.' },
  { title: 'Host tours', desc: 'Welcome families, showcase your program, and make a great impression.' },
  { title: 'Enroll families', desc: 'When a referred family enrolls, let your CarePoly guide know.' },
  { title: 'Referral fee', desc: 'Pay a one-time referral fee only upon successful enrollment. No enrollment, no fee.' },
];

const PILLARS = [
  { title: 'Parents', subtitle: 'Find the right daycare', tone: 'peach', items: ['Free personalized guidance', 'Curated provider matches', 'Tour scheduling support', 'Post-tour follow-up', 'Enrollment assistance'] },
  { title: 'CarePoly', subtitle: 'The trusted bridge', tone: 'sage', items: ['Human-guided matching', 'Quality verification', 'Transparent process', 'Satisfaction follow-up', 'No listing directory'] },
  { title: 'Daycares', subtitle: 'Grow your enrollment', tone: 'dark', items: ['No upfront costs', 'Qualified family referrals', 'Private openings dashboard', 'Fee on enrollment only', 'Private availability updates'] },
];

const DIFFERENT = [
  { title: 'Not a directory', desc: 'We do not dump a list of daycares on you. We actively match, guide, and follow up.' },
  { title: 'Human-guided', desc: 'Real people review every inquiry. Technology assists; it does not replace the human touch.' },
  { title: 'Free for parents', desc: 'Parents never pay. We earn only when a referred family successfully enrolls.' },
  { title: 'Verified information', desc: 'We clearly label what is verified and what is provider-supplied. No fabricated data.' },
  { title: 'Satisfaction loop', desc: 'After every tour, we follow up. Not happy? We find alternatives. No dead ends.' },
  { title: 'Transparent fees', desc: 'Fee structures are agreed upfront with providers. No hidden costs for anyone.' },
];

function Check() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
}

export default function EcosystemPage() {
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="How it works"
          title="One request. A real guide."
          accent="The right fit."
          description="A transparent, human-guided service connecting families with quality childcare, and helping daycares grow through trusted referrals."
          art={<HowPath />}
        >
          <Link href="/find-childcare" className="btn btn-forest">Start my request</Link>
          <Link href="/partner" className="btn btn-outline">I run a daycare</Link>
        </PageHero>

        <section className={`w ${styles.block}`}>
          <h2 className={styles.h2}>Three pillars</h2>
          <div className={styles.pillars}>
            {PILLARS.map(p => (
              <div key={p.title} className={`${styles.pillar} ${styles[p.tone]}`}>
                <h3>{p.title}</h3>
                <p className={styles.pillarSub}>{p.subtitle}</p>
                <ul>
                  {p.items.map(item => <li key={item}><Check />{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className={`w ${styles.block}`}>
          <div className={styles.head}>
            <h2 className={styles.h2}>The parent journey</h2>
            <p>From first inquiry to enrollment day, we guide families every step.</p>
          </div>
          <ol className={styles.steps}>
            {PARENT_JOURNEY.map((s, i) => (
              <li key={s.title} className={styles.step}>
                <span className={styles.stepNum}>{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </li>
            ))}
          </ol>
          <Link href="/find-childcare" className={`btn btn-forest ${styles.after}`}>Ready to start? Find childcare</Link>
        </section>

        <section className={`w ${styles.block}`}>
          <div className={styles.head}>
            <h2 className={styles.h2}>The daycare partner journey</h2>
            <p>Join our network at zero cost. Pay only when families enroll.</p>
          </div>
          <ol className={styles.steps}>
            {DAYCARE_JOURNEY.map((s, i) => (
              <li key={s.title} className={`${styles.step} ${styles.stepAlt}`}>
                <span className={styles.stepNum}>{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </li>
            ))}
          </ol>
          <Link href="/partner" className={`btn btn-outline ${styles.after}`}>Join our provider network</Link>
        </section>

        <section className={`${styles.revenue} on-dark`}>
          <div className="w">
            <p className={`eyebrow ${styles.gold}`}>Transparent by design</p>
            <h2 className={styles.h2}>How revenue works</h2>
            <div className={styles.flow}>
              <div className={styles.flowCard}><h3>Parents</h3><p>Never pay CarePoly. Our service is completely free for families.</p></div>
              <span className={styles.arrow} aria-hidden="true">→</span>
              <div className={styles.flowCard}><h3>Enrollment</h3><p>A family chooses a daycare and officially enrolls their child.</p></div>
              <span className={styles.arrow} aria-hidden="true">→</span>
              <div className={styles.flowCard}><h3>Referral fee</h3><p>The daycare pays CarePoly a one-time referral fee. Fee type (fixed, percentage, or weekly tuition) is agreed in advance.</p></div>
            </div>
            <p className={styles.note}><strong>Transparency commitment:</strong> CarePoly discloses that it receives compensation from providers. Recommendations are based on family needs and provider suitability, never on fee amounts.</p>
          </div>
        </section>

        <section className={`w ${styles.block}`}>
          <h2 className={styles.h2}>Why CarePoly is different</h2>
          <div className={styles.diffGrid}>
            {DIFFERENT.map(d => (
              <div key={d.title} className={styles.diff}>
                <h3>{d.title}</h3>
                <p>{d.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <CtaBand title="Ready to get started?">
          <Link href="/find-childcare" className="btn btn-forest">Find childcare</Link>
          <Link href="/partner" className="btn btn-outline">Become a partner</Link>
        </CtaBand>
      </main>
      <Footer />
    </>
  );
}
