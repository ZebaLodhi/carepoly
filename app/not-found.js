import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function NotFound() {
  return (
    <>
      <Header />
      <main style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, padding: '80px 24px', textAlign: 'center' }}>
        <h1 style={{ fontSize: 48, fontWeight: 700 }}>404</h1>
        <p style={{ fontSize: 20, color: 'var(--text-body)', maxWidth: 480 }}>The page you are looking for does not exist or has been moved.</p>
        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <Link href="/" className="btn btn-coral">Go Home</Link>
          <Link href="/find-childcare" className="btn btn-outline">Find Childcare</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
