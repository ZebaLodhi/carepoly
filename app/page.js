import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FinderForm from '@/components/FinderForm';
import FaqAccordion from '@/components/FaqAccordion';
import ProviderPreviewCard from '@/components/ProviderPreviewCard';
import { mockProviders } from '@/lib/mock-data';
import styles from './page.module.css';

export const metadata = {
  title: 'CarePoly — Childcare Referrals in Northern Virginia, Maryland & DC',
  description: 'Find quality daycares and preschools near you. CarePoly is a free, human-guided childcare referral service serving Northern Virginia, Maryland, and Washington, DC.',
};

const steps = [
  { num: 1, title: 'Tell us what you need', desc: 'Your child\u2019s age, your hours, and when you\u2019d like to start.' },
  { num: 2, title: 'Share your location', desc: 'Your ZIP code and how far you are willing to drive.' },
  { num: 3, title: 'See options that fit', desc: 'A CarePoly guide looks for daycares and preschools that match.' },
  { num: 4, title: 'Meet the providers', desc: 'We introduce you, and you visit before you decide.' },
];

const features = [
  { title: 'One request, several options', desc: 'Tell us once, and we look across our network.' },
  { title: 'Matched to your family', desc: 'Age, location, schedule, budget \u2014 it all factors in.' },
  { title: 'Easier to compare', desc: 'See programs side by side before you visit.' },
  { title: 'A person to ask', desc: 'A CarePoly guide is a real person, not a chatbot.' },
];

const benefits = [
  { title: 'Parent referrals', desc: 'Families in your area who have told us what they\u2019re looking for.' },
  { title: 'More visibility', desc: 'Be introduced to parents who may not have found you yet.' },
  { title: 'Qualified inquiries', desc: 'You\u2019ll know ages, schedules, and start dates before you pick up the phone.' },
  { title: 'A fair partnership', desc: 'No listing fees. You pay a referral fee when a referred family enrolls.' },
];

const cardImages = ['/images/card-1.jpg', '/images/card-2.jpg', '/images/card-3.jpg'];

export default function Home() {
  return (
    <>
      <Header />

      {/* 1 — Hero with photo background */}
      <section className={styles.hero}>
        <div className={styles.heroOverlay} />
        <div className={`w ${styles.heroContent}`}>
          <h1 className={styles.heroH1}>Finding the right childcare should feel easier.</h1>
          <p className={styles.heroDesc}>Discover daycare centers and preschools that fit your family&apos;s needs. CarePoly helps connect parents with childcare providers they can feel confident about.</p>
          <div className={styles.heroBtns}>
            <Link href="/find-childcare" className="btn btn-coral btn-lg">Find childcare</Link>
            <Link href="/partner" className="btn btn-outline-white btn-lg">Partner with CarePoly</Link>
          </div>
        </div>
      </section>

      {/* 2 — Search form bar */}
      <section className={styles.searchBar}>
        <div className="w">
          <p className={styles.searchLabel}>Start with the basics. It takes about two minutes.</p>
          <FinderForm />
        </div>
      </section>

      {/* 3 — How CarePoly works */}
      <section className={styles.howSection}>
        <div className="w">
          <h2 className={styles.sectionH2}>How CarePoly works</h2>
          <div className={styles.stepsGrid}>
            {steps.map(s => (
              <div key={s.num} className={styles.stepItem}>
                <span className={styles.stepCircle}>{s.num}</span>
                <strong className={styles.stepTitle}>{s.title}</strong>
                <p className={styles.stepDesc}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 — Less searching, more time with your family */}
      <section className={styles.familySection}>
        <div className={`w ${styles.familyGrid}`}>
          <div className={styles.familyPhoto}>
            <img src="/images/family.jpg" alt="Children in a daycare classroom" />
          </div>
          <div className={styles.familyContent}>
            <h2 className={styles.sectionH2}>Less searching, more time with your family</h2>
            <div className={styles.featureList}>
              {features.map((f, i) => (
                <div key={i} className={styles.featureItem}>
                  <strong>{f.title}</strong>
                  <p>{f.desc}</p>
                </div>
              ))}
            </div>
            <Link href="/find-childcare" className="btn btn-forest">Find childcare</Link>
          </div>
        </div>
      </section>

      {/* 5 — What you'll see for each provider */}
      <section className={styles.previewSection}>
        <div className="w">
          <div className={styles.previewHeader}>
            <h2 className={styles.sectionH2}>What you&apos;ll see for each provider</h2>
            <p className={styles.previewDisclaimer}>These three listings are made up to show the format. Real partner programs will replace them.</p>
          </div>
          <div className={styles.previewGrid}>
            {mockProviders.slice(0, 3).map((provider, i) => (
              <ProviderPreviewCard key={provider.id} provider={provider} imageUrl={cardImages[i]} />
            ))}
          </div>
        </div>
      </section>

      {/* 6 — More families. More connections. More opportunities. */}
      <section className={styles.providerSection}>
        <div className="w">
          <div className={styles.providerGrid}>
            <div className={styles.providerContent}>
              <h2 className={styles.providerH2}>More families.<br />More connections.<br />More opportunities.</h2>
              <p>CarePoly helps daycares and preschools connect with parents actively looking for childcare.</p>
              <Link href="/partner" className={`btn btn-outline ${styles.providerBtn}`}>Become a CarePoly partner</Link>
            </div>
            <div className={styles.providerBenefits}>
              {benefits.map((b, i) => (
                <div key={i} className={styles.benefitItem}>
                  <strong>{b.title}</strong>
                  <p>{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7 — Somewhere they are known by name */}
      <section className={styles.knownSection}>
        <div className={styles.knownInner}>
          <h2 className={styles.knownH2}>Somewhere they are known by name</h2>
          <p>The early years are full of firsts. First friends, first drawings, first goodbyes at the door. The people who care for your child around them will know and care about these moments. We exist to help you and the providers get to know each other before you choose.</p>
          <Link href="/about" className={styles.knownLink}>About CarePoly</Link>
        </div>
      </section>

      {/* 8 — Testimonial placeholders */}
      <section className={styles.testimonialSection}>
        <div className="w">
          <p className={styles.testimonialDisclaimer}>Sample layout. These are not real reviews, and the section stays hidden until the first ones are live.</p>
          <div className={styles.testimonialGrid}>
            <div className={styles.testimonialCard}>
              <p className={styles.testimonialQuote}>A parent could describe here how their search went, and what made the difference.</p>
              <span className={styles.testimonialAuthor}>Parent name, here</span>
            </div>
            <div className={styles.testimonialCard}>
              <p className={styles.testimonialQuote}>A director could describe here the families they met, and how the introductions worked.</p>
              <span className={styles.testimonialAuthor}>Director name, program</span>
            </div>
          </div>
        </div>
      </section>

      {/* 9 — FAQ */}
      <section className={styles.faqSection}>
        <div className="w">
          <div className={styles.faqGrid}>
            <div className={styles.faqLeft}>
              <h2 className={styles.faqH2}>Questions parents and providers ask</h2>
              <p className={styles.faqSub}>Something else on your mind? Email{' '}<a href="mailto:hello@carepoly.com">hello@carepoly.com</a></p>
            </div>
            <div className={styles.faqBody}>
              <FaqAccordion />
            </div>
          </div>
        </div>
      </section>

      {/* 10 — CTA Banner */}
      <section className={styles.ctaSection}>
        <div className={`w ${styles.ctaInner}`}>
          <h2 className={styles.ctaH2}>Your childcare search starts here.</h2>
          <div className={styles.ctaBtns}>
            <Link href="/find-childcare" className="btn btn-coral btn-lg">Find childcare</Link>
            <Link href="/partner" className="btn btn-outline-white btn-lg">Partner with CarePoly</Link>
          </div>
          <p className={styles.ctaEmail}>Or write to us at{' '}<a href="mailto:hello@carepoly.com">hello@carepoly.com</a></p>
        </div>
      </section>

      <Footer />
    </>
  );
}
