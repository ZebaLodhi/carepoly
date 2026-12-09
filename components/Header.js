'use client';
import { useState } from 'react';
import Link from 'next/link';
import Logo from './Logo';
import styles from './Header.module.css';

export default function Header({ variant = 'marketing' }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={styles.header}>
      <div className={`w ${styles.inner}`}>
        <Link href="/" className={styles.logo}>
          <Logo />
          <span className={styles.logoText}>Care<span className={styles.logoAccent}>Poly</span></span>
        </Link>

        <button
          className={styles.menuBtn}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`}>
          <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link href="/find-childcare" onClick={() => setMenuOpen(false)}>For Parents</Link>
          <Link href="/partner" onClick={() => setMenuOpen(false)}>For Daycares</Link>
          <Link href="/search" onClick={() => setMenuOpen(false)}>Search</Link>
          <Link href="/ecosystem" onClick={() => setMenuOpen(false)}>How It Works</Link>
        </nav>

        <div className={styles.ctas}>
          <Link href="/login" className="btn btn-outline btn-sm">Log In</Link>
          <Link href="/find-childcare" className="btn btn-coral btn-sm">Find Childcare</Link>
        </div>
      </div>
    </header>
  );
}
