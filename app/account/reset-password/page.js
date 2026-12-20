import { Suspense } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ResetPasswordForm } from '@/components/AccountForms';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Choose a New Password', robots: { index: false } };

async function Gate() {
  await requireUser(null, '/account/reset-password');
  return <ResetPasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <>
      <Header />
      <div className="w-narrow" style={{ padding: '60px 0 80px', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>Choose a new password</h1>
        </div>
        <Suspense fallback={<div style={{ minHeight: 280 }} />}>
          <Gate />
        </Suspense>
      </div>
      <Footer />
    </>
  );
}
