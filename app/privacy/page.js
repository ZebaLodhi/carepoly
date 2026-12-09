import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Privacy Policy — CarePoly',
  description: 'How CarePoly collects, uses, and protects your personal information.',
};

export default function PrivacyPolicy() {
  return (
    <>
      <Header />
      <main style={{ maxWidth: 760, margin: '0 auto', padding: '60px 24px 80px' }}>
        <h1 style={{ fontSize: 36, marginBottom: 8 }}>Privacy Policy</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 40 }}>Last updated: December 2026</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, fontSize: 16, lineHeight: 1.75, color: 'var(--text-body)' }}>
          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Information We Collect</h2>
            <p>When you submit an inquiry or register as a provider, we collect the information you provide in those forms — including your name, email address, phone number, ZIP code, and details about your childcare needs or program.</p>
            <p>We may also collect usage data such as pages visited and form interactions to improve our service.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>How We Use Your Information</h2>
            <ul style={{ paddingLeft: 24 }}>
              <li>To match families with suitable childcare providers</li>
              <li>To share your contact details with matched providers (only with your explicit consent)</li>
              <li>To communicate with you about your inquiry or provider application</li>
              <li>To improve our services and user experience</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Information Sharing</h2>
            <p>We share your contact information only with daycare providers you are matched with, and only after you have given consent. We do not sell your personal data to third parties.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Data Security</h2>
            <p>We use industry-standard security measures to protect your personal information. However, no method of transmission over the internet is completely secure.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Your Rights</h2>
            <p>You may request access to, correction of, or deletion of your personal information at any time by contacting us at <a href="mailto:hello@carepoly.com" style={{ color: 'var(--coral-text)' }}>hello@carepoly.com</a>.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Contact</h2>
            <p>If you have questions about this privacy policy, contact us at <a href="mailto:hello@carepoly.com" style={{ color: 'var(--coral-text)' }}>hello@carepoly.com</a>.</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
