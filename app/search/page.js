'use client';
import { useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { mockProviders, DEMO_BADGE } from '@/lib/mock-data';
import styles from './page.module.css';

const PROGRAM_TYPES = [
  { value: '', label: 'All types' },
  { value: 'center', label: 'Childcare Center' },
  { value: 'montessori', label: 'Montessori' },
  { value: 'home_based', label: 'Home-Based' },
  { value: 'preschool', label: 'Preschool' },
];

const AGE_GROUPS = [
  { value: '', label: 'All ages' },
  { value: 'infant', label: 'Infant (0–12 mo)' },
  { value: 'toddler', label: 'Toddler (1–3 yr)' },
  { value: 'preschool', label: 'Preschool (3–5 yr)' },
  { value: 'school_age', label: 'School Age (5+)' },
];

function totalOpenings(provider) {
  if (!provider.openings) return 0;
  return Object.values(provider.openings).reduce((sum, group) =>
    sum + (group.full_time || 0) + (group.part_time || 0), 0);
}

function formatCurriculum(arr) {
  return (arr || []).map(c => c.replace('_', '-')).join(', ');
}

export default function SearchPage() {
  const [zip, setZip] = useState('');
  const [type, setType] = useState('');
  const [age, setAge] = useState('');
  const [view, setView] = useState('grid');

  const filtered = mockProviders.filter(p => {
    if (zip && !p.zip_code.startsWith(zip)) return false;
    if (type && p.business_type !== type) return false;
    if (age === 'infant' && p.ages_min_months > 12) return false;
    if (age === 'toddler' && (p.ages_min_months > 36 || p.ages_max_months < 12)) return false;
    if (age === 'preschool' && (p.ages_min_months > 60 || p.ages_max_months < 36)) return false;
    if (age === 'school_age' && p.ages_max_months < 60) return false;
    return true;
  });

  return (
    <>
      <Header />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <h1>Find Childcare Near You</h1>
            <p>Browse our partner daycare providers. When you find one you like, we will help you schedule a tour and guide you through enrollment.</p>
            <div className={styles.demoBadge}>
              Sample listings — real providers coming soon.{' '}
              <Link href="/find-childcare" style={{ color: 'var(--coral-text)', fontWeight: 600 }}>Tell us what you need &rarr;</Link>
            </div>
          </div>
        </section>

        <section className={styles.content}>
          <aside className={styles.filters}>
            <h3>Filters</h3>
            <div className={styles.filterGroup}>
              <label>ZIP Code</label>
              <input className="form-input" placeholder="e.g. 20147" value={zip} onChange={e => setZip(e.target.value)} />
            </div>
            <div className={styles.filterGroup}>
              <label>Program Type</label>
              <select className="form-select" value={type} onChange={e => setType(e.target.value)}>
                {PROGRAM_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div className={styles.filterGroup}>
              <label>Age Group</label>
              <select className="form-select" value={age} onChange={e => setAge(e.target.value)}>
                {AGE_GROUPS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
              </select>
            </div>
            <button className="btn btn-outline" style={{ width: '100%', marginTop: 8 }} onClick={() => { setZip(''); setType(''); setAge(''); }}>Clear Filters</button>
            <div className={styles.filterCta}>
              <p>Not sure where to start?</p>
              <Link href="/find-childcare" className="btn btn-coral" style={{ width: '100%' }}>Get Personalized Help</Link>
            </div>
          </aside>

          <div className={styles.results}>
            <div className={styles.resultsHeader}>
              <span className={styles.resultCount}>{filtered.length} provider{filtered.length !== 1 ? 's' : ''} found</span>
              <div className={styles.viewToggle}>
                <button className={`${styles.viewBtn} ${view === 'grid' ? styles.active : ''}`} onClick={() => setView('grid')}>Grid</button>
                <button className={`${styles.viewBtn} ${view === 'list' ? styles.active : ''}`} onClick={() => setView('list')}>List</button>
              </div>
            </div>

            <div className={view === 'grid' ? styles.grid : styles.list}>
              {filtered.map(p => (
                <Link href={`/providers/${p.slug}`} key={p.id} className={styles.card}>
                  <div className={styles.cardImage}>
                    <span className={styles.cardType}>{p.business_type.replace('_', ' ')}</span>
                  </div>
                  <div className={styles.cardBody}>
                    <h3>{p.business_name}</h3>
                    <p className={styles.cardLocation}>{p.city}, {p.state} {p.zip_code}</p>
                    <p className={styles.cardDesc}>{p.description}</p>
                    <div className={styles.cardMeta}>
                      <span>Ages {Math.floor(p.ages_min_months / 12)}–{Math.floor(p.ages_max_months / 12)} yr</span>
                      <span>Contact for availability</span>
                    </div>
                    <div className={styles.cardTags}>
                      {(p.curriculum || []).map(c => <span key={c} className={styles.tag}>{c.replace('_', ' ')}</span>)}
                      {(p.languages || []).map(l => <span key={l} className={styles.tag}>{l}</span>)}
                    </div>
                    {p.verified_by_carepoly && <div className={styles.verified}>CarePoly Verified</div>}
                  </div>
                </Link>
              ))}
            </div>

            {filtered.length === 0 && (
              <div className={styles.empty}>
                <p>No providers match your filters. Try broadening your search or <Link href="/find-childcare">submit an inquiry</Link> and we will find options for you.</p>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
