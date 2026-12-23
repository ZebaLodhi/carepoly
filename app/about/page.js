import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import { AboutGuide } from '@/components/Illustrations';
import styles from './page.module.css';

export const metadata = {
  alternates: { canonical: '/about' },
  title: 'About Us',
  description: 'CarePoly is a childcare referral service connecting families with quality daycares and preschools across the United States.',
};

const beliefs = [
  'Every family deserves a real person to help them find childcare, not just a list of search results.',
  'Recommendations should be based on what fits, never on who pays the highest fee.',
  'Providers deserve qualified families, not cold leads.',
  'Transparency about how we earn revenue builds the trust our service depends on.',
];

const areas = [
  { name: 'All 50 states + DC', detail: 'Families anywhere in the United States can send us a request. Tell us your ZIP code and we look near you.' },
  { name: 'Licensed programs only', detail: 'We only introduce licensed daycares and preschools, and we check each program\u2019s license with its state.' },
  { name: 'Guided by your ZIP', detail: 'Your guide looks for programs within the distance you\u2019re willing to drive, with real openings for your child\u2019s age.' },
];

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="About CarePoly"
          title="A childcare referral service built on"
          accent="honesty and care."
          description="We connect parents looking for quality childcare with licensed programs that have space, guided by real people, not algorithms. We are not a directory. We personally review every inquiry, verify provider licensing, and guide families from their first question through enrollment day."
          art={<AboutGuide />}
        />

        <section className={`w ${styles.block}`}>
          <h2 className={styles.h2}>What we believe</h2>
          <div className={styles.beliefs}>
            {beliefs.map((b, i) => (
              <div key={i} className={styles.belief}>
                <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                <p>{b}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={`${styles.revenue} on-dark`}>
          <div className={`w ${styles.revenueInner}`}>
            <div>
              <p className={`eyebrow ${styles.gold}`}>How we earn revenue</p>
              <h2 className={styles.h2}>Free for families. Always.</h2>
            </div>
            <div className={styles.revenueText}>
              <p>CarePoly is <strong>free for families</strong>. We receive a one-time referral fee from daycare providers when a CarePoly-referred family successfully enrolls. Fee structures are agreed in advance with each provider. Parents never pay CarePoly.</p>
              <p>Our recommendations are always based on each family&apos;s needs and each provider&apos;s strengths, never on fee amounts. We disclose this relationship throughout our website.</p>
            </div>
          </div>
        </section>

        <section className={`w ${styles.block}`}>
          <h2 className={styles.h2}>Where we serve</h2>
          <div className={styles.areas}>
            {areas.map(a => (
              <div key={a.name} className={styles.area}>
                <svg width="36" height="36" viewBox="0 0 84 84" aria-hidden="true"><path d="M42 74s-22-20-22-38a22 22 0 0 1 44 0c0 18-22 38-22 38z" fill="#C4583C" stroke="#1D4538" strokeWidth="4" strokeLinejoin="round"/><circle cx="42" cy="36" r="8" fill="#FFFFFF" stroke="#1D4538" strokeWidth="3"/></svg>
                <h3>{a.name}</h3>
                <p>{a.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className={`w ${styles.block} ${styles.contactWrap}`}>
          <div className={styles.contact}>
            <div>
              <h2 className={styles.h2}>Contact us</h2>
              <p>Have a question or want to learn more? We&apos;d love to hear from you.</p>
            </div>
            <a href="mailto:hello@carepoly.com" className={styles.email}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 4-10 8L2 4" /></svg>
              hello@carepoly.com
            </a>
          </div>
        </section>

        <CtaBand title="Ready when you are.">
          <Link href="/find-childcare" className="btn btn-forest">Find childcare</Link>
          <Link href="/partner" className="btn btn-outline">Partner with us</Link>
        </CtaBand>
      </main>
      <Footer />
    </>
  );
}
