import { Suspense } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { WelcomeDoor } from '@/components/Illustrations';
import styles from '../account.module.css';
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
      <main className={`w ${styles.wrap}`}>
        <div className={styles.side}>
          <WelcomeDoor className={styles.art} />
          <p className="eyebrow">Your CarePoly account</p>
          <h1 className={styles.title}>Choose a new <em>password.</em></h1>
          <p className={styles.desc}>Pick a password with at least 8 characters.</p>
        </div>
        <div className={`${styles.card} ${styles.panel}`}>
          <Suspense fallback={<div style={{ minHeight: 280 }} />}>
          <Gate />
        </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
