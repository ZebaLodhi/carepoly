'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './FinderForm.module.css';

export default function FinderForm() {
  const router = useRouter();
  const [zip, setZip] = useState('');
  const [age, setAge] = useState('');
  const [schedule, setSchedule] = useState('');
  const [startDate, setStartDate] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (zip) params.set('zip', zip);
    if (age) params.set('age', age);
    if (schedule) params.set('schedule', schedule);
    if (startDate) params.set('start', startDate);
    router.push(`/find-childcare${params.toString() ? '?' + params : ''}`);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="finder-zip">ZIP code</label>
        <input
          id="finder-zip"
          className={styles.input}
          type="text"
          inputMode="numeric"
          pattern="[0-9]{5}"
          maxLength={5}
          placeholder="20147"
          value={zip}
          onChange={e => setZip(e.target.value.replace(/\D/g, ''))}
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="finder-age">Child&apos;s age</label>
        <select
          id="finder-age"
          className={styles.select}
          value={age}
          onChange={e => setAge(e.target.value)}
        >
          <option value="">Select</option>
          <option value="infant">Under 12 months</option>
          <option value="toddler">1–2 years</option>
          <option value="preschool">3–4 years</option>
          <option value="school_age">5+ years</option>
        </select>
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="finder-schedule">Schedule</label>
        <select
          id="finder-schedule"
          className={styles.select}
          value={schedule}
          onChange={e => setSchedule(e.target.value)}
        >
          <option value="">Select</option>
          <option value="full_time">Full-time</option>
          <option value="part_time">Part-time</option>
          <option value="flexible">Flexible</option>
        </select>
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="finder-start">Start date</label>
        <input
          id="finder-start"
          className={styles.input}
          type="date"
          value={startDate}
          onChange={e => setStartDate(e.target.value)}
        />
      </div>
      <button type="submit" className={styles.submit}>Find childcare</button>
    </form>
  );
}
