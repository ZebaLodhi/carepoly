import { Suspense } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import LoginForm from './LoginForm';

export const metadata = {
  title: 'Log In or Sign Up',
  description: 'Log in to your CarePoly account, or create one to save daycares, request tours and track your search.',
};

export default function LoginPage() {
  return (
    <>
      <Header />
      <div className="w-narrow" style={{ padding: '60px 0 80px', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>Welcome to CarePoly</h1>
          <p style={{ color: 'var(--text-body)' }}>Log in or create a free account</p>
        </div>
        <Suspense fallback={<div style={{ minHeight: 420 }} />}>
          <LoginForm />
        </Suspense>
      </div>
      <Footer />
    </>
  );
}
