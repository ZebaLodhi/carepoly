import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Terms of Service — CarePoly',
  description: 'Terms and conditions for using the CarePoly childcare referral service.',
};

export default function TermsOfService() {
  return (
    <>
      <Header />
      <main style={{ maxWidth: 760, margin: '0 auto', padding: '60px 24px 80px' }}>
        <h1 style={{ fontSize: 36, marginBottom: 8 }}>Terms of Service</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 40 }}>Last updated: December 2026</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, fontSize: 16, lineHeight: 1.75, color: 'var(--text-body)' }}>
          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Service Description</h2>
            <p>CarePoly is a childcare referral and enrollment service. We connect families seeking childcare with licensed daycare providers in Northern Virginia, Maryland, and Washington, DC. Our service is free for families. Daycare providers pay a referral fee upon successful enrollment of a CarePoly-referred family.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>For Parents</h2>
            <ul style={{ paddingLeft: 24 }}>
              <li>CarePoly is a free referral service. You will never be charged by CarePoly.</li>
              <li>We provide recommendations based on your stated needs and provider suitability. We do not guarantee enrollment or availability.</li>
              <li>Provider information is verified where possible, but parents should independently verify licensing and other details.</li>
              <li>CarePoly receives compensation from providers. This is disclosed throughout the site.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>For Providers</h2>
            <ul style={{ paddingLeft: 24 }}>
              <li>There is no cost to register with CarePoly or be listed as a partner.</li>
              <li>Referral fees are due only upon confirmed enrollment of a CarePoly-referred family.</li>
              <li>Fee amounts and structures are agreed individually with each provider before referrals begin.</li>
              <li>Providers must maintain current and accurate licensing and program information.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Accuracy of Information</h2>
            <p>CarePoly clearly labels information as either verified by CarePoly, supplied by providers, or sourced from government records. We make reasonable efforts to ensure accuracy but do not guarantee that all information is current or complete.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Limitation of Liability</h2>
            <p>CarePoly facilitates introductions between families and childcare providers. We are not responsible for the quality of care provided, enrollment decisions, or disputes between parents and providers. To the maximum extent permitted by law, CarePoly shall not be liable for any indirect, incidental, or consequential damages arising from your use of the service.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Age Requirements</h2>
            <p>You must be at least 18 years of age to use CarePoly&apos;s services, submit an inquiry, or register as a provider. By using CarePoly, you represent that you are at least 18 years old.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Governing Law</h2>
            <p>These terms are governed by the laws of the Commonwealth of Virginia, without regard to conflict of law principles. Any legal action arising from these terms or your use of CarePoly shall be brought in the courts located in Virginia.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Dispute Resolution</h2>
            <p>If you have a dispute with CarePoly, we encourage you to contact us first at <a href="mailto:hello@carepoly.com" style={{ color: 'var(--coral-text)' }}>hello@carepoly.com</a> so we can attempt to resolve it informally. If we cannot resolve the dispute within 30 days, either party may pursue formal legal remedies as described above.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Changes to These Terms</h2>
            <p>We may update these terms from time to time. When we do, we will update the &quot;Last updated&quot; date at the top of this page. Continued use of CarePoly after changes constitutes acceptance of the updated terms.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 22, color: 'var(--text)', marginBottom: 12 }}>Contact</h2>
            <p>Questions about these terms can be directed to <a href="mailto:hello@carepoly.com" style={{ color: 'var(--coral-text)' }}>hello@carepoly.com</a>.</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
