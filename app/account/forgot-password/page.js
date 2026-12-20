import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ForgotPasswordForm } from '@/components/AccountForms';

export const metadata = { title: 'Reset Your Password', robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <>
      <Header />
      <div className="w-narrow" style={{ padding: '60px 0 80px', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>Forgot your password?</h1>
          <p style={{ color: 'var(--text-body)' }}>Enter your email and we&apos;ll send you a link to choose a new one.</p>
        </div>
        <ForgotPasswordForm />
      </div>
      <Footer />
    </>
  );
}
