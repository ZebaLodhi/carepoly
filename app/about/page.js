import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'About CarePoly',
  description: 'CarePoly is a childcare referral service connecting families with quality daycares and preschools in Northern Virginia, Maryland, and Washington, DC.',
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main style={{ maxWidth: 760, margin: '0 auto', padding: '60px 24px 80px' }}>
        <span style={{ color: 'var(--coral-text)', fontSize: 15, fontWeight: 600 }}>About CarePoly</span>
        <h1 style={{ fontSize: 'clamp(32px, 4vw, 44px)', marginBottom: 16, marginTop: 8 }}>A childcare referral service built on <em style={{ color: 'var(--coral-text)' }}>honesty and care.</em></h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, fontSize: 17, lineHeight: 1.75, color: 'var(--text-body)' }}>
          <section>
            <p>CarePoly is a childcare referral and enrollment service serving families and daycare providers in Northern Virginia, Maryland, and Washington, DC.</p>
            <p>We connect parents looking for quality childcare with licensed programs that have space — guided by real people, not algorithms. We are not a directory. We personally review every inquiry, verify provider licensing, and guide families from their first question through enrollment day.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 24, color: 'var(--text)', marginBottom: 12 }}>What we believe</h2>
            <ul style={{ paddingLeft: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li>Every family deserves a real person to help them find childcare, not just a list of search results.</li>
              <li>Recommendations should be based on what fits, never on who pays the highest fee.</li>
              <li>Providers deserve qualified families, not cold leads.</li>
              <li>Transparency about how we earn revenue builds the trust our service depends on.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: 24, color: 'var(--text)', marginBottom: 12 }}>How we earn revenue</h2>
            <p>CarePoly is <strong>free for families</strong>. We receive a one-time referral fee from daycare providers when a CarePoly-referred family successfully enrolls. Fee structures are agreed in advance with each provider. Parents never pay CarePoly.</p>
            <p>Our recommendations are always based on each family&apos;s needs and each provider&apos;s strengths — never on fee amounts. We disclose this relationship throughout our website.</p>
          </section>

          <section>
            <h2 style={{ fontSize: 24, color: 'var(--text)', marginBottom: 12 }}>Where we serve</h2>
            <p>We currently serve families and providers in:</p>
            <ul style={{ paddingLeft: 24 }}>
              <li>Northern Virginia (Fairfax, Loudoun, Arlington, Prince William, and surrounding areas)</li>
              <li>Maryland (Montgomery, Prince George&apos;s, Howard, and surrounding areas)</li>
              <li>Washington, DC</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: 24, color: 'var(--text)', marginBottom: 12 }}>Contact us</h2>
            <p>Have a question or want to learn more? We&apos;d love to hear from you.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--green-dark)" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 4-10 8L2 4"/></svg>
                <a href="mailto:hello@carepoly.com" style={{ color: 'var(--coral-text)', fontWeight: 500 }}>hello@carepoly.com</a>
              </div>
            </div>
          </section>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
            <Link href="/find-childcare" className="btn btn-coral">Find Childcare</Link>
            <Link href="/partner" className="btn btn-outline">Partner With Us</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
