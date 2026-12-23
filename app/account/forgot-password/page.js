import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { WelcomeDoor } from '@/components/Illustrations';
import styles from '../account.module.css';
import { ForgotPasswordForm } from '@/components/AccountForms';

export const metadata = { title: 'Reset Your Password', robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <>
      <Header />
      <main className={`w ${styles.wrap}`}>
        <div className={styles.side}>
          <WelcomeDoor className={styles.art} />
          <p className="eyebrow">Your CarePoly account</p>
          <h1 className={styles.title}>Forgot your <em>password?</em></h1>
          <p className={styles.desc}>Enter your email and we&apos;ll send you a link to choose a new one.</p>
        </div>
        <div className={`${styles.card} ${styles.panel}`}>
          <ForgotPasswordForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
