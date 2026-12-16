'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './HeroSearch.module.css';

export default function HeroSearch() {
  const [zip, setZip] = useState('');
  const router = useRouter();

  function handleSubmit(e) {
    e.preventDefault();
    if (zip.length === 5) {
      router.push(`/find-childcare?zip=${zip}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.inputWrap}>
        <svg className={styles.icon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/>
          <circle cx="12" cy="10" r="2.5"/>
        </svg>
        <input
          type="text"
          placeholder="Enter your ZIP code"
          value={zip}
          onChange={e => setZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
          className={styles.input}
          maxLength={5}
          inputMode="numeric"
        />
      </div>
      <button type="submit" className={styles.btn} disabled={zip.length < 5}>
        Find Childcare
      </button>
    </form>
  );
}
