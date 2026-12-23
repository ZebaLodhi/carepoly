import { Suspense } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { WelcomeDoor } from '@/components/Illustrations';
import LoginForm from './LoginForm';
import styles from '../account/account.module.css';

export const metadata = {
  title: 'Log In or Sign Up',
  description: 'Log in to your CarePoly account to follow your childcare request, or to manage your daycare\u2019s details and openings.',
};

export default function LoginPage() {
  return (
    <>
      <Header />
      <main className={`w ${styles.wrap}`}>
        <div className={styles.side}>
          <WelcomeDoor className={styles.art} />
          <p className="eyebrow">Your CarePoly account</p>
          <h1 className={styles.title}>Welcome <em>back.</em></h1>
          <p className={styles.desc}>Log in to follow your childcare request or update your daycare&apos;s openings. New here? Create a free account in the Sign up tab.</p>
        </div>
        <div className={styles.card}>
          <Suspense fallback={<div style={{ minHeight: 420 }} />}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
