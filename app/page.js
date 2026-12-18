import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FinderForm from '@/components/FinderForm';
import FaqAccordion from '@/components/FaqAccordion';
import styles from './page.module.css';

export const metadata = {
  title: 'CarePoly — Childcare Referrals in Northern Virginia, Maryland & DC',
  description: 'Find quality daycares and preschools near you. CarePoly is a free, human-guided childcare referral service serving Northern Virginia, Maryland, and Washington, DC.',
};

export default function Home() {
  return (
    <>
      <Header />

      {/* Hero — text-based, off-white background */}
      <section className={styles.hero}>
        <div className={`w ${styles.heroInner}`}>
          <h1 className={styles.heroH1}>Finding the right childcare should feel easier.</h1>
          <div className={styles.heroRight}>
            <p className={styles.heroDesc}>Discover daycare centers and preschools that fit your family&apos;s needs. CarePoly helps connect parents with childcare providers they can feel confident about.</p>
            <div className={styles.heroBtns}>
              <Link href="/find-childcare" className="btn btn-coral btn-lg">Find childcare</Link>
            </div>
            <Link href="/partner" className={styles.heroPartnerLink}>Partner with CarePoly</Link>
          </div>
        </div>
      </section>

      {/* Emotional — "You are choosing the people..." */}
      <section className={styles.emotionalSection}>
        <div className={`w ${styles.emotionalGrid}`}>
          <div className={styles.emotionalPhoto}>
            <img src="https://images.unsplash.com/photo-1587654780014-64c95e18fa4d?w=600&h=700&fit=crop&crop=faces&q=80" alt="" />
          </div>
          <div className={styles.emotionalContent}>
            <h2>You are choosing the people who will know your child</h2>
            <p>Not just a building, or a price, or the shortest drive. Someone will learn which song settles them at nap time. Someone will notice the first drawing that looks like a face.</p>
            <p>That choice deserves more than an evening of open browser tabs. Tell us about your family, and a CarePoly guide will help you find places worth visiting.</p>
            <div className={styles.emotionalPhotoSmall}>
              <img src="https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&h=280&fit=crop&crop=faces&q=80" alt="" />
            </div>
          </div>
        </div>
      </section>

      {/* How It Goes */}
      <section className={styles.howSection}>
        <div className="w">
          <h2 className={styles.howH2}>How it goes</h2>
          <div className={styles.howGrid}>
            <div className={styles.howItem}>
              <strong>Tell us what you need</strong>
              <p>Your child&apos;s age, your hours, and when you&apos;d like to start.</p>
            </div>
            <div className={styles.howItem}>
              <strong>See options that fit</strong>
              <p>A CarePoly guide looks for daycares and preschools that match.</p>
            </div>
            <div className={styles.howItem}>
              <strong>Share your location</strong>
              <p>Your ZIP code and how far you are willing to drive.</p>
            </div>
            <div className={styles.howItem}>
              <strong>Meet the providers</strong>
              <p>We introduce you, and you visit before you decide.</p>
            </div>
          </div>
          <div className={styles.howFormWrap}>
            <FinderForm />
          </div>
        </div>
      </section>

      {/* For Providers — "To the people who run the classrooms" */}
      <section className={styles.providerSection}>
        <div className="w">
          <div className={styles.providerGrid}>
            <div className={styles.providerContent}>
              <h2>To the people who run the classrooms</h2>
              <p>CarePoly helps daycares and preschools connect with parents actively looking for childcare.</p>
              <Link href="/partner" className={`btn btn-outline ${styles.providerBtn}`}>Become a CarePoly partner</Link>
            </div>
            <div className={styles.providerBenefits}>
              <div className={styles.benefitItem}>
                <strong>Parent referrals</strong>
                <p>Families in your area who have told us what they&apos;re looking for.</p>
              </div>
              <div className={styles.benefitItem}>
                <strong>More visibility</strong>
                <p>Be introduced to parents who may not have found you yet.</p>
              </div>
              <div className={styles.benefitItem}>
                <strong>Qualified inquiries</strong>
                <p>To know ages, schedules and start dates before you pick up the phone.</p>
              </div>
              <div className={styles.benefitItem}>
                <strong>A fair partnership</strong>
                <p>No listing fees. You pay only when a referred family enrolls.</p>
              </div>
            </div>
          </div>
          <div className={styles.providerPhoto}>
            <img src="https://images.unsplash.com/photo-1544776193-352d25ca82cd?w=1200&h=500&fit=crop&crop=faces&q=80" alt="" />
          </div>
        </div>
      </section>

      {/* Good Questions */}
      <section className={styles.faqSection}>
        <div className="w">
          <div className={styles.faqGrid}>
            <h2 className={styles.faqH2}>Good questions</h2>
            <div className={styles.faqBody}>
              <FaqAccordion />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner — terracotta */}
      <section className={styles.ctaSection}>
        <div className={styles.ctaBanner}>
          <h2>Your childcare search starts here.</h2>
          <div className={styles.ctaBtns}>
            <Link href="/find-childcare" className="btn btn-forest btn-lg">Find childcare</Link>
            <Link href="/partner" className="btn btn-outline-white btn-lg">Partner with CarePoly</Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
