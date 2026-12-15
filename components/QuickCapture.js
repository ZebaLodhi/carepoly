'use client';

import { useState } from 'react';
import styles from './QuickCapture.module.css';

export default function QuickCapture() {
  const [email, setEmail] = useState('');
  const [zip, setZip] = useState('');
  const [status, setStatus] = useState('idle');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !zip) return;
    setStatus('sending');
    try {
      const res = await fetch('/api/quick-capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, zip }),
      });
      if (res.ok) {
        setStatus('sent');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <section className={styles.wrapper}>
        <div className="w">
          <div className={styles.card}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--green-dark)" strokeWidth="2"><path d="M5 12l5 5L20 7"/></svg>
            <p className={styles.thanks}>Thanks! We&apos;ll reach out when we find openings near you.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.wrapper}>
      <div className="w">
        <div className={styles.card}>
          <div className={styles.text}>
            <strong>Not ready for the full form?</strong>
            <p>Drop your email and ZIP — we&apos;ll let you know when we find openings in your area.</p>
          </div>
          <form onSubmit={handleSubmit} className={styles.form}>
            <input
              type="email"
              placeholder="Your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className={styles.input}
            />
            <input
              type="text"
              placeholder="ZIP code"
              value={zip}
              onChange={e => setZip(e.target.value)}
              required
              pattern="[0-9]{5}"
              maxLength={5}
              className={`${styles.input} ${styles.inputZip}`}
            />
            <button type="submit" className={`btn btn-coral ${styles.btn}`} disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending...' : 'Notify Me'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
