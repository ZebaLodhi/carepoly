import { Suspense } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import {
  AGE_GROUPS, PROGRAM_TYPES, ageRangeLabel, getPublicProviders, getRatingSummaries,
  lowestTuition, programTypeLabel, searchProviders, totalOpenings,
} from '@/lib/providers';
import styles from './page.module.css';

const PLACEHOLDER_PHOTOS = ['/images/card-1.jpg', '/images/card-2.jpg', '/images/card-3.jpg'];

function one(value) {
  return (Array.isArray(value) ? value[0] : value || '').toString().slice(0, 20);
}

export default function SearchPage({ searchParams }) {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <h1>Browse Daycares Near You</h1>
            <p>Compare licensed daycares and preschools in Northern Virginia, Maryland and DC. Found one you like? Save it, request a tour, and your CarePoly guide will set it up.</p>
          </div>
        </section>
        <Suspense fallback={<section className={styles.content}><p className={styles.resultCount}>Loading daycares…</p></section>}>
          <Results searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function Results({ searchParams }) {
  const params = await searchParams;
  const filters = {
    zip: one(params.zip).replace(/\D/g, '').slice(0, 5),
    type: PROGRAM_TYPES.some(t => t.value === one(params.type)) ? one(params.type) : '',
    age: AGE_GROUPS.some(a => a.value === one(params.age)) ? one(params.age) : '',
    budget: one(params.budget).replace(/\D/g, '').slice(0, 5),
    openings: one(params.openings) === 'yes' ? 'yes' : '',
  };

  const [{ providers, isSample }, ratings] = await Promise.all([getPublicProviders(), getRatingSummaries()]);
  const results = searchProviders(providers, filters);

  return (
    <section className={styles.content}>
      <aside className={styles.filters}>
        <h3>Filters</h3>
        <form method="get" action="/search">
          <div className={styles.filterGroup}>
            <label htmlFor="f-zip">ZIP code</label>
            <input id="f-zip" name="zip" className="form-input" inputMode="numeric" placeholder="e.g. 20147" defaultValue={filters.zip} />
          </div>
          <div className={styles.filterGroup}>
            <label htmlFor="f-age">Child&apos;s age</label>
            <select id="f-age" name="age" className="form-select" defaultValue={filters.age}>
              <option value="">All ages</option>
              {AGE_GROUPS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </div>
          <div className={styles.filterGroup}>
            <label htmlFor="f-type">Program type</label>
            <select id="f-type" name="type" className="form-select" defaultValue={filters.type}>
              <option value="">All types</option>
              {PROGRAM_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div className={styles.filterGroup}>
            <label htmlFor="f-budget">Max monthly tuition ($)</label>
            <input id="f-budget" name="budget" className="form-input" inputMode="numeric" placeholder="e.g. 2000" defaultValue={filters.budget} />
          </div>
          <div className={styles.filterGroup}>
            <label className={styles.checkLabel}>
              <input type="checkbox" name="openings" value="yes" defaultChecked={filters.openings === 'yes'} />
              Has openings now
            </label>
          </div>
          <button type="submit" className="btn btn-coral" style={{ width: '100%' }}>Search</button>
          <Link href="/search" className="btn btn-outline" style={{ width: '100%', marginTop: 8 }}>Clear filters</Link>
        </form>
        <div className={styles.filterCta}>
          <p>Not sure where to start?</p>
          <Link href="/find-childcare" className="btn btn-coral" style={{ width: '100%' }}>Get personalized help</Link>
        </div>
      </aside>

      <div className={styles.results}>
        {isSample && <div className={styles.demoBadge}>Sample listings shown — the database is not connected in this environment.</div>}
        <div className={styles.resultsHeader}>
          <span className={styles.resultCount}>{results.length} daycare{results.length !== 1 ? 's' : ''} found</span>
        </div>

        <div className={styles.grid}>
          {results.map((p, i) => {
            const open = totalOpenings(p);
            const price = lowestTuition(p, filters.age);
            const rating = ratings[p.id];
            const photo = p.photos?.[0] || PLACEHOLDER_PHOTOS[i % PLACEHOLDER_PHOTOS.length];
            return (
              <Link href={`/providers/${p.slug}`} key={p.id} className={styles.card}>
                <div className={styles.cardImage}>
                  <img src={photo} alt="" className={styles.cardPhoto} loading="lazy" />
                  <span className={styles.cardType}>{programTypeLabel(p.business_type)}</span>
                </div>
                <div className={styles.cardBody}>
                  <h3>{p.business_name}</h3>
                  <p className={styles.cardLocation}>{[p.city, p.state].filter(Boolean).join(', ')} {p.zip_code}</p>
                  <div className={styles.badgeRow}>
                    {open > 0 && <span className={styles.openBadge}>{open} opening{open !== 1 ? 's' : ''}</span>}
                    {open === 0 && p.waitlist_available && <span className={styles.waitBadge}>Waitlist</span>}
                    {rating && <span className={styles.rating}>★ {rating.average} ({rating.count})</span>}
                  </div>
                  {p.description && <p className={styles.cardDesc}>{p.description}</p>}
                  <div className={styles.cardMeta}>
                    <span>Ages {ageRangeLabel(p.ages_min_months, p.ages_max_months)}</span>
                    <span className={styles.price}>{price ? `From $${price.toLocaleString()}/mo` : 'Tuition on request'}</span>
                  </div>
                  {p.verified_by_carepoly && <div className={styles.verified}>CarePoly Verified</div>}
                </div>
              </Link>
            );
          })}
        </div>

        {results.length === 0 && (
          <div className={styles.empty}>
            <p>No daycares match these filters yet. Try widening your search, or <Link href="/find-childcare">tell us what you need</Link> and a CarePoly guide will find options for you.</p>
          </div>
        )}
      </div>
    </section>
  );
}
