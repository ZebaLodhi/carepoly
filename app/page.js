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

const previewProviders = mockProviders.slice(0, 3);
const previewImages = [
  'https://images.unsplash.com/photo-1587654780014-64c95e18fa4d?w=600&h=400&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&h=400&fit=crop&crop=faces&q=80',
  'https://images.unsplash.com/photo-1544776193-352d25ca82cd?w=600&h=400&fit=crop&crop=faces&q=80',
];

export default function Home() {
  return (
    <>
      <Header />

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroBg}>
          <img src="https://images.unsplash.com/photo-1587654780014-64c95e18fa4d?w=1600&h=900&fit=crop&crop=faces&q=80" alt="" aria-hidden="true" />
        </div>
        <div className={styles.heroOverlay} />
        <div className={`w ${styles.heroInner}`}>
          <h1 className={styles.heroH1}>Finding the right childcare should feel easier.</h1>
          <p className={styles.heroDesc}>Tell us about your family and we do the searching, the scheduling and the follow-up. Northern Virginia, Maryland and Washington, DC.</p>
          <div className={styles.heroBtns}>
            <Link href="/find-childcare" className="btn btn-forest btn-lg">Find childcare</Link>
            <Link href="/partner" className="btn btn-outline-white btn-lg">Partner with CarePoly</Link>
          </div>
        </div>
      </section>

      {/* Finder Form */}
      <section className={styles.finderSection}>
        <div className="w">
          <p className={styles.finderLabel}>Start with the basics. It takes about two minutes.</p>
          <FinderForm />
        </div>
      </section>

      {/* How It Works */}
      <section className={styles.howSection}>
        <div className="w">
          <h2 className={styles.sectionH2}>How CarePoly works</h2>
          <div className={styles.howGrid}>
            {[
              ['1', 'Tell us what you need', 'Your child\u2019s age, your schedule, where you live and what matters to you.'],
              ['2', 'Share your location', 'We look for licensed programs nearby with space that matches your needs.'],
              ['3', 'See options that fit', 'We send you a short list of programs, with the details that matter.'],
              ['4', 'Meet the providers', 'We schedule tours and walk with you until you find the right place.'],
            ].map(([n, title, desc]) => (
              <div key={n} className={styles.howCard}>
                <span className={styles.stepCircle}>{n}</span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Parents — Emotional */}
      <section className={styles.parentSection}>
        <div className="w">
          <div className={styles.parentGrid}>
            <div className={styles.parentImage}>
              <img src="https://images.unsplash.com/photo-1476703993599-0035a21b17a9?w=800&h=1000&fit=crop&crop=faces&q=80" alt="" />
            </div>
            <div className={styles.parentContent}>
              <h2>Less searching, more time with your family</h2>
              <div className={styles.parentFeatures}>
                {[
                  ['One request, several options', 'You fill out one form. We come back with programs that match what you told us.'],
                  ['Matched to your family', 'Location, schedule, age group, budget and program style \u2014 we filter, you choose.'],
                  ['Easier to compare', 'Each option includes the details you need side by side, not scattered across websites.'],
                  ['A person to ask', 'Your CarePoly guide answers questions, schedules tours and follows up after visits.'],
                ].map(([title, desc]) => (
                  <div key={title} className={styles.parentFeature}>
                    <strong>{title}</strong>
                    <p>{desc}</p>
                  </div>
                ))}
              </div>
              <Link href="/find-childcare" className="btn btn-forest">Find childcare</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Provider Preview Cards */}
      <section className={styles.previewSection}>
        <div className="w">
          <div className={styles.previewHeader}>
            <h2>What you&apos;ll see for each provider</h2>
            <p className={styles.sampleNote}>These three listings are made up to show the format. Real partner programs will replace them.</p>
          </div>
          <div className={styles.previewGrid}>
            {previewProviders.map((p, i) => (
              <ProviderPreviewCard key={p.id} provider={p} imageUrl={previewImages[i]} />
            ))}
          </div>
        </div>
      </section>

      {/* For Providers */}
      <section className={styles.providerSection}>
        <div className="w">
          <div className={styles.providerGrid}>
            <div className={styles.providerContent}>
              <h2>More families. More connections. More opportunities.</h2>
              <p>CarePoly sends you parents who already know what they are looking for. No cold leads, no listing fees. You pay only when a referred family enrolls.</p>
              <Link href="/partner" className="btn btn-outline" style={{ alignSelf: 'flex-start' }}>Become a CarePoly partner</Link>
            </div>
            <div className={styles.providerBenefits}>
              {[
                ['Parent referrals', 'We send families who match your program \u2014 age group, schedule, location and budget.'],
                ['More visibility', 'Parents who might never find you on their own learn about your program through CarePoly.'],
                ['Qualified inquiries', 'Every parent we refer has spoken with a CarePoly guide and confirmed their interest.'],
                ['A fair partnership', 'No upfront cost. No listing fees. You pay only after a successful enrollment.'],
              ].map(([title, desc]) => (
                <div key={title} className={styles.benefitItem}>
                  <strong>{title}</strong>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Emotional About */}
      <section className={styles.emotionalSection}>
        <div className="w">
          <div className={styles.emotionalInner}>
            <h2>Somewhere they are known by name</h2>
            <p>Childcare is personal. It is the first place outside home where your child builds friendships, learns routines and discovers who they are. That is why we take the search seriously, so you can spend less time looking and more time being present.</p>
            <Link href="/about" className={styles.textLink}>About CarePoly &rarr;</Link>
          </div>
        </div>
      </section>

      {/* Testimonial Placeholders */}
      <section className={styles.testimonialSection}>
        <div className="w">
          <p className={styles.testimonialNote}>Sample layout. These are not real reviews, and the section stays hidden until the first ones are live.</p>
          <div className={styles.testimonialGrid}>
            <div className={styles.testimonialCard}>
              <p className={styles.testimonialQuote}>&ldquo;Parent testimonial will appear here once we receive verified reviews from families.&rdquo;</p>
              <span className={styles.testimonialAttr}>&mdash; Parent name, City</span>
            </div>
            <div className={styles.testimonialCard}>
              <p className={styles.testimonialQuote}>&ldquo;Provider testimonial will appear here once we receive verified reviews from partner programs.&rdquo;</p>
              <span className={styles.testimonialAttr}>&mdash; Provider name, City</span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className={styles.faqSection}>
        <div className="w">
          <div className={styles.faqHeader}>
            <h2>Questions parents and providers ask</h2>
            <p>Something else on your mind? Email <a href="mailto:hello@carepoly.com">hello@carepoly.com</a></p>
          </div>
          <div className={styles.faqBody}>
            <FaqAccordion />
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="w" style={{ paddingTop: 40, paddingBottom: 80 }}>
        <div className={styles.ctaBanner}>
          <h2>Your childcare search starts here.</h2>
          <p>Parents, start your free search. Program owners, let&apos;s talk about filling your open spots.</p>
          <div className={styles.ctaBtns}>
            <Link href="/find-childcare" className="btn btn-forest btn-lg">Find childcare</Link>
            <Link href="/partner" className="btn btn-outline-white btn-lg">Partner with CarePoly</Link>
          </div>
          <a href="mailto:hello@carepoly.com" className={styles.ctaEmail}>Or write to us at hello@carepoly.com</a>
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

      <Footer />
    </>
  );
}
