import Header from '@/components/Header';
import Footer from '@/components/Footer';
import styles from '@/components/LegalPage.module.css';

export const metadata = {
  alternates: { canonical: '/privacy' },
  title: 'Privacy Policy',
  description: 'How CarePoly collects, uses, and protects your personal information.',
};

export default function PrivacyPolicy() {
  return (
    <>
      <Header />
      <main className={`w ${styles.page}`}>
        <header className={styles.head}>
          <p className="eyebrow">Privacy</p>
          <h1>Privacy Policy</h1>
          <p className={styles.updated}>Last updated: December 2026</p>
        </header>

        <div className={styles.body}>
          <section>
            <h2>Information We Collect</h2>
            <p>When you submit an inquiry or register as a provider, we collect the information you provide in those forms — including your name, email address, phone number, ZIP code, and details about your childcare needs or program.</p>
            <p>We may also collect usage data such as pages visited and form interactions to improve our service.</p>
          </section>

          <section>
            <h2>How We Use Your Information</h2>
            <ul>
              <li>To match families with suitable childcare providers</li>
              <li>To share your contact details with matched providers (only with your explicit consent)</li>
              <li>To communicate with you about your inquiry or provider application</li>
              <li>To improve our services and user experience</li>
            </ul>
          </section>

          <section>
            <h2>Information Sharing</h2>
            <p>We share your contact information only with daycare providers you are matched with, and only after you have given consent. We do not sell your personal data to third parties.</p>
          </section>

          <section>
            <h2>Data Security</h2>
            <p>We use industry-standard security measures to protect your personal information. However, no method of transmission over the internet is completely secure.</p>
          </section>

          <section>
            <h2>Cookies and Analytics</h2>
            <p>We may use cookies and similar technologies to remember your preferences and understand how visitors use our site. We may use third-party analytics services (such as Google Analytics) that collect anonymized usage data to help us improve the service. You can control cookies through your browser settings.</p>
          </section>

          <section>
            <h2>Children&apos;s Privacy</h2>
            <p>CarePoly collects information about children only as provided by their parents or guardians through our inquiry form (such as age, name, and care needs). We do not knowingly collect personal information directly from children under 13. All information about children is used solely to match families with appropriate childcare providers. If you believe we have inadvertently collected information from a child, please contact us immediately.</p>
          </section>

          <section>
            <h2>Data Retention</h2>
            <p>We retain your personal information for as long as necessary to provide our services and fulfill the purposes described in this policy. If you request deletion of your data, we will remove it within 30 days, except where we are required by law to retain it.</p>
          </section>

          <section>
            <h2>Your Rights</h2>
            <p>You may request access to, correction of, or deletion of your personal information at any time by contacting us at <a href="mailto:hello@carepoly.com">hello@carepoly.com</a>. Depending on the state where you live, you may have additional privacy rights under state law.</p>
          </section>

          <section>
            <h2>Contact</h2>
            <p>If you have questions about this privacy policy, contact us at <a href="mailto:hello@carepoly.com">hello@carepoly.com</a>.</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
