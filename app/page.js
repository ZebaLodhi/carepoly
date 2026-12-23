import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FaqAccordion from '@/components/FaqAccordion';
import {
  HeroScene, StepForm, StepOpenings, StepCall, StepVisit, PartnerBlocks, SunPlane,
} from '@/components/Illustrations';
import styles from './page.module.css';

export const metadata = {
  title: 'CarePoly — Childcare Referrals in Northern Virginia, Maryland & DC',
  description: 'Free, human-guided childcare concierge for Northern Virginia, Maryland and Washington, DC. Tell us about your family once and a CarePoly guide finds licensed daycares and preschools with real openings.',
};

const trust = [
  { label: 'Licensed programs only', icon: <><path d="M12 3l7 3v6c0 4-3 7.5-7 9-4-1.5-7-5-7-9V6z" /><path d="M9 12l2 2 4-4" /></> },
  { label: 'Your details stay private', icon: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></> },
  { label: 'A real guide, not a chatbot', icon: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></> },
  { label: 'Free for parents', icon: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /> },
];

const steps = [
  { num: '01', title: 'Tell us about your family', desc: 'Your child\u2019s age, the days and hours you need, your ZIP and how far you\u2019ll drive, and your budget. Only CarePoly sees it.', Art: StepForm, tone: 'wide' },
  { num: '02', title: 'We check real openings', desc: 'Licensed partner programs update their openings with us directly.', Art: StepOpenings, tone: 'sage' },
  { num: '03', title: 'Your guide calls you', desc: 'We talk through the options that fit, and answer your questions.', Art: StepCall },
  { num: '04', title: 'Visit, then decide', desc: 'We arrange visits at times that work for you. No pressure.', Art: StepVisit },
];

const benefits = [
  { title: 'Families looking now', desc: 'Parents in your area who\u2019ve told us their child\u2019s age, schedule and budget.' },
  { title: 'Your openings, kept private', desc: 'Update spots by age group from your dashboard. Only our team sees them.' },
  { title: 'Pay only on enrollment', desc: 'No subscriptions and no upfront costs.' },
];

function Arrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <Header />

      <main>
        {/* Hero */}
        <section className={`w ${styles.hero}`}>
          <HeroScene className={styles.heroArt} />
          <div className={styles.heroText}>
            <p className={styles.eyebrow}>Childcare concierge · Northern Virginia, Maryland &amp; DC</p>
            <h1 className={styles.heroH1}>Childcare, found for you <em>by a real person.</em></h1>
            <p className={styles.heroDesc}>Tell us about your family once. A CarePoly guide checks licensed daycares and preschools with real openings, then walks you through the ones that fit. Free for parents.</p>
          </div>

          <div className={styles.doors}>
            <Link href="/find-childcare" className={`${styles.door} ${styles.doorParents}`}>
              <span className={styles.doorLabel}>For parents</span>
              <span className={styles.doorTitle}>I&apos;m looking for childcare</span>
              <span className={styles.doorDesc}>Share your child&apos;s age, schedule, ZIP and budget. About two minutes.</span>
              <span className={styles.doorCta}>Start my request <Arrow /></span>
            </Link>
            <Link href="/partner" className={`${styles.door} ${styles.doorDaycares}`}>
              <span className={styles.doorLabel}>For daycares</span>
              <span className={styles.doorTitle}>I run a daycare or preschool</span>
              <span className={styles.doorDesc}>Share your openings privately. We send you families who fit. No listing fees.</span>
              <span className={styles.doorCta}>Become a partner <Arrow /></span>
            </Link>
          </div>
        </section>

        {/* Trust strip */}
        <section className={`w ${styles.trustWrap}`} aria-label="Why families trust CarePoly">
          <ul className={styles.trust}>
            {trust.map(t => (
              <li key={t.label}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#81B29A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{t.icon}</svg>
                {t.label}
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section id="how" className={`w ${styles.how}`}>
          <div className={styles.howHead}>
            <h2 className={styles.h2}>Less searching. More time with your family.</h2>
            <p>You tell us what you need. We do the calling, checking and comparing.</p>
          </div>
          <div className={styles.tiles}>
            {steps.map(({ num, title, desc, Art, tone }) => (
              <div key={num} className={`${styles.tile} ${tone ? styles[tone] : ''}`}>
                <div className={styles.tileTop}>
                  <span className={styles.tileNum}>{num}</span>
                  <Art className={styles.tileArt} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
            <div className={`${styles.tile} ${styles.dark}`}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#C9D8CC" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
              <h3>Private by design</h3>
              <p>Daycares never see your details on our site. We only introduce you when you&apos;re ready.</p>
            </div>
          </div>
        </section>

        {/* For daycares */}
        <section className={styles.daycares}>
          <div className={`w ${styles.daycaresInner}`}>
            <div className={styles.daycaresText}>
              <p className={styles.eyebrowGold}>For daycares and preschools</p>
              <h2 className={styles.h2}>Families who fit your program. No listing fees.</h2>
              <p className={styles.daycaresDesc}>Share your details and openings with CarePoly privately. We match families to programs with space, and you pay a referral fee only when a family enrolls.</p>
              <Link href="/partner" className={styles.btnCoral}>Become a CarePoly partner</Link>
              <PartnerBlocks className={styles.blocksArt} />
            </div>
            <ul className={styles.benefits}>
              {benefits.map(b => (
                <li key={b.title}>
                  <strong>{b.title}</strong>
                  <span>{b.desc}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section className={`w ${styles.faq}`}>
          <div className={styles.faqLeft}>
            <h2 className={styles.h2Small}>Questions parents ask us</h2>
            <p>Anything else? Write to <a href="mailto:hello@carepoly.com">hello@carepoly.com</a>.</p>
          </div>
          <div className={styles.faqBody}>
            <FaqAccordion />
          </div>
        </section>

        {/* Closing band */}
        <section className={`w ${styles.ctaWrap}`}>
          <div className={styles.cta}>
            <SunPlane className={styles.ctaArt} />
            <h2 className={styles.ctaH2}>Your childcare search starts with one short form.</h2>
            <div className={styles.ctaBtns}>
              <Link href="/find-childcare" className={styles.btnForest}>Find childcare</Link>
              <Link href="/partner" className={styles.btnOutline}>I run a daycare</Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
