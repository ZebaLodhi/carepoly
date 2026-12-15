'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Logo from './Logo';
import styles from './Header.module.css';

export default function Header({ variant = 'marketing' }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/find-childcare', label: 'For Parents' },
    { href: '/partner', label: 'For Providers' },
    { href: '/ecosystem', label: 'How It Works' },
  ];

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
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname === link.href ? styles.navActive : ''}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className={styles.mobileCtas}>
            <Link href="/find-childcare" className="btn btn-coral btn-sm" onClick={() => setMenuOpen(false)}>Find Childcare</Link>
          </div>
        </nav>

        <div className={styles.ctas}>
          <Link href="/find-childcare" className="btn btn-coral btn-sm">Find Childcare</Link>
        </div>
      </div>
    </header>
  );
}
