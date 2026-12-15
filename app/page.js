import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import QuickCapture from '@/components/QuickCapture';
import styles from './page.module.css';

export const metadata = {
  title: 'CarePoly — Childcare Referrals in Northern Virginia, Maryland & DC',
  description: 'Find quality daycares and preschools near you. CarePoly is a free, human-guided childcare referral service serving Northern Virginia, Maryland, and Washington, DC.',
};

export default function Home() {
  return (
    <>
      <Header />

      {/* Hero */}
      <section className={`w ${styles.hero}`}>
        <div className={styles.heroText}>
          <div className={styles.locationPill}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B5503A" strokeWidth="2">
              <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/>
              <circle cx="12" cy="10" r="2.5"/>
            </svg>
            Northern Virginia &middot; Maryland &middot; Washington, DC
          </div>
          <h1>Finding childcare shouldn&apos;t feel like a <em>second job.</em></h1>
          <p className={styles.heroDesc}>CarePoly is your guide to daycares and preschools near you. Tell us about your family and we&apos;ll do the legwork. For programs, we&apos;re the partner who brings the right families through your door.</p>
          <div className={styles.heroBtns}>
            <Link href="/find-childcare" className="btn btn-coral btn-lg">Find Childcare</Link>
            <Link href="/partner" className="btn btn-white btn-lg">For Providers</Link>
          </div>
          <div className={styles.heroTrust}>
            <span className={styles.trustDots}>
              <span className={styles.dotGreen}></span>
              <span className={styles.dotGold}></span>
              <span className={styles.dotCoral}></span>
            </span>
            Free for families &middot; A real person, not a list
          </div>
        </div>
        <div className={styles.heroVisual}>
          <div className={styles.heroGrid}>
            <div className={`${styles.heroImg} ${styles.heroImgMain}`}>
              <img src="https://images.unsplash.com/photo-1587654780014-64c95e18fa4d?w=600&h=800&fit=crop&crop=faces" alt="A parent and child walking into preschool" />
            </div>
            <div className={`${styles.heroImg} ${styles.heroImgSide}`}>
              <img src="https://images.unsplash.com/photo-1544776193-352d25ca82cd?w=500&h=500&fit=crop&crop=faces" alt="Educator reading with a small group" />
            </div>
            <div className={`${styles.heroImg} ${styles.heroImgPill}`}>
              <img src="https://images.unsplash.com/photo-1566140967404-b8b3932483f5?w=400&h=200&fit=crop" alt="Outdoor play area" />
            </div>
          </div>
        </div>
      </section>

      {/* Quick Capture */}
      <QuickCapture />

      {/* How It Works */}
      <section className={styles.howSection}>
        <div className="w">
          <div className={styles.howHeader}>
            <span className={styles.labelCoral}>How CarePoly works</span>
            <h2>Two doors. <em>One friendly guide.</em></h2>
          </div>
          <div className={styles.howColumns}>
            <div className={`${styles.howCard} ${styles.howCardLight}`}>
              <h3>I&apos;m a parent</h3>
              {[
                ['1', 'Tell us about your family', "Your child's age, your schedule, where you live and what matters to you."],
                ['2', 'Meet your matches', 'We connect you with licensed programs that suit you and have space.'],
                ['3', 'Visit and explore', 'We set up tours so you can see each place and ask your questions.'],
                ['4', 'Choose with confidence', "Enroll with the program you love. We're a phone call away."],
              ].map(([n, title, desc]) => (
                <div key={n} className={styles.howStep}>
                  <span className={`${styles.stepCircle} ${styles.stepCircleCoral}`}>{n}</span>
                  <div><strong>{title}</strong><p>{desc}</p></div>
                </div>
              ))}
            </div>
            <div className={`${styles.howCard} ${styles.howCardDark}`}>
              <h3>I run a daycare or preschool</h3>
              {[
                ['1', 'Tell us about your program', 'Ages, openings, hours and what makes your program special.'],
                ['2', 'We introduce families', "Local parents we've already spoken with, who fit your program."],
                ['3', 'Welcome them on a tour', 'We schedule visits at times that work for your team.'],
                ['4', 'Pay only when they enroll', 'No upfront cost, and clear refund terms you can count on.'],
              ].map(([n, title, desc]) => (
                <div key={n} className={styles.howStep}>
                  <span className={`${styles.stepCircle} ${styles.stepCircleGold}`}>{n}</span>
                  <div><strong>{title}</strong><p>{desc}</p></div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link href="/ecosystem" className="btn btn-coral">See the Full Ecosystem &rarr;</Link>
          </div>
        </div>
      </section>

      {/* For Parents */}
      <section className="w" style={{ paddingBottom: 40 }}>
        <div className={styles.parentsCard}>
          <div className={styles.parentsContent}>
            <span className={styles.labelGreen}>For parents</span>
            <h2>We&apos;ll help you find a place where your child <em style={{ color: '#2F6F57' }}>feels at home.</em></h2>
            <div className={styles.featuresGrid}>
              {[
                ['A simpler search', 'One conversation instead of endless calls.'],
                ['Options that fit', 'Matched to your child, hours and budget.'],
                ['Time for your family', 'We confirm openings and set up visits.'],
                ['Hidden local gems', 'Small centers and home programs nearby.'],
              ].map(([t, d]) => (
                <div key={t} className={styles.featureCard}><strong>{t}</strong><p>{d}</p></div>
              ))}
            </div>
            <Link href="/find-childcare" className="btn btn-coral">Find Childcare</Link>
          </div>
        </div>
      </section>

      {/* For Programs */}
      <section className="w" style={{ paddingBottom: 80 }}>
        <div className={styles.programsCard}>
          <div className={styles.programsContent}>
            <span style={{ color: '#A6452F', fontSize: 15, fontWeight: 600 }}>For providers</span>
            <h2>A partner who cares about your program <em style={{ color: '#A6452F' }}>as much as you do.</em></h2>
            <div className={styles.checkList}>
              {[
                'Connect with local families who are looking for care now',
                'Receive qualified enrollment inquiries, not cold leads',
                'Be seen by parents who might never have found you',
                'Start relationships with families who already trust the fit',
                'Grow enrollment with no upfront cost',
              ].map(item => (
                <div key={item} className={styles.checkItem}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#A6452F" strokeWidth="2"><path d="M5 12l5 5L20 7"/></svg>
                  {item}
                </div>
              ))}
            </div>
            <Link href="/partner" className="btn btn-dark">Partner With CarePoly</Link>
          </div>
        </div>
      </section>

      {/* By the Numbers */}
      <section className={styles.numbersSection}>
        <div className="w">
          <div className={styles.numbersHeader}>
            <span className={styles.labelCoral}>CarePoly at a glance</span>
            <h2>Built for families in our community.</h2>
          </div>
          <div className={styles.numbersGrid}>
            {[
              ['3', 'Metro areas', 'Northern Virginia, Maryland, and Washington, DC'],
              ['20+', 'ZIP codes served', 'Fairfax, Loudoun, Arlington, Montgomery, PG County and more'],
              ['Free', 'For every family', 'Parents never pay CarePoly — ever'],
              ['1', 'Dedicated guide', 'A real person walks you through every step'],
            ].map(([num, label, desc]) => (
              <div key={label} className={styles.numberCard}>
                <span className={styles.numberValue}>{num}</span>
                <strong>{label}</strong>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Promises */}
      <section className={styles.promisesSection}>
        <div className="w">
          <div className={styles.promisesHeader}>
            <div>
              <span className={styles.labelCoral}>Why families and programs choose CarePoly</span>
              <h2>Our promises to you.</h2>
            </div>
          </div>
          <div className={styles.promisesGrid}>
            {[
              ['1', "You'll talk to a person", 'A guide who listens, knows the area and gives you an honest view.'],
              ['2', 'We check for space first', 'No dead ends. We confirm openings before we refer you.'],
              ['3', 'Licensed programs only', 'Every partner holds a current state license or registration.'],
              ['4', 'Free for families, always', 'Partner programs pay us when a child enrolls, and we\'re open about it.'],
              ['5', 'Rooted in our community', 'Focused on Northern Virginia, Maryland and Washington, DC.'],
              ['6', 'Fair to programs', 'No listing fees. You pay only for families who enroll.'],
            ].map(([n, t, d]) => (
              <div key={n} className={styles.promiseCard}>
                <span className={styles.promiseNum}>{n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About CarePoly */}
      <section className={styles.aboutSection}>
        <div className="w">
          <div className={styles.aboutGrid}>
            <div className={styles.aboutContent}>
              <span className={styles.labelGreen}>About CarePoly</span>
              <h2>A childcare referral service built on <em style={{ color: '#2F6F57' }}>honesty and care.</em></h2>
              <p>CarePoly is a childcare referral and enrollment service serving families and daycare providers in Northern Virginia, Maryland, and Washington, DC. We connect parents looking for quality childcare with licensed programs that have space — guided by real people, not algorithms.</p>
              <p>We are not a directory. We personally review every inquiry, verify provider licensing, and guide families from their first question through enrollment day. Our recommendations are based on each family&apos;s needs and each provider&apos;s strengths — never on who pays the highest fee.</p>
            </div>
            <div className={styles.aboutDetails}>
              <div className={styles.aboutCard}>
                <h3>How we earn revenue</h3>
                <p>CarePoly is <strong>free for families</strong>. We receive a one-time referral fee from daycare providers when a CarePoly-referred family successfully enrolls. Fee structures are agreed in advance with each provider. Parents never pay CarePoly.</p>
              </div>
              <div className={styles.aboutCard}>
                <h3>Contact us</h3>
                <div className={styles.contactList}>
                  <div>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--green-dark)" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 4-10 8L2 4"/></svg>
                    <a href="mailto:hello@carepoly.com">hello@carepoly.com</a>
                  </div>
                  <div>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--green-dark)" strokeWidth="2"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
                    <span>Northern Virginia, Maryland &amp; Washington, DC</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparency Disclosure */}
      <section className={styles.disclosureSection}>
        <div className="w">
          <div className={styles.disclosureBanner}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <div>
              <strong>Transparency Disclosure</strong>
              <p>CarePoly receives compensation from participating daycare providers upon successful enrollment of a referred family. Our recommendations are always based on family needs and provider suitability, not fee amounts. Parents never pay CarePoly for our services. Fee structures vary by provider and are agreed upon before any referrals are made.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="w" style={{ padding: '80px 0' }}>
        <div className={styles.ctaBanner}>
          <div className={styles.ctaText}>
            <h2>Let&apos;s find the right place, <em>together.</em></h2>
            <p>Parents, start your free search. Program owners, let&apos;s talk about filling your open spots.</p>
          </div>
          <div className={styles.ctaBtns}>
            <Link href="/find-childcare" className="btn btn-white btn-lg" style={{ color: '#A6452F' }}>Find Childcare</Link>
            <Link href="/partner" className="btn btn-dark btn-lg">Partner With CarePoly</Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
