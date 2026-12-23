import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import { LostBalloon } from '@/components/Illustrations';

export default function NotFound() {
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="Page not found"
          title="Oops, this page"
          accent="floated away."
          description="The page you are looking for doesn't exist or has moved. Let's get you back on track."
          art={<LostBalloon />}
        >
          <Link href="/" className="btn btn-forest">Go to the homepage</Link>
          <Link href="/find-childcare" className="btn btn-outline">Find childcare</Link>
        </PageHero>
        <div style={{ height: 64 }} />
      </main>
      <Footer />
    </>
  );
}
