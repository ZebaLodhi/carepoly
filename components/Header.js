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
    { href: '/find-childcare', label: 'Find childcare' },
    { href: '/ecosystem', label: 'How it works' },
    { href: '/partner', label: 'For daycares' },
    { href: '/about', label: 'About us' },
    { href: '/search', label: 'Resources' },
    { href: '/about#contact', label: 'Contact' },
  ];

  return (
    <header className={styles.header}>
      <div className={`w ${styles.inner}`}>
        <Link href="/" className={styles.logo}>
          <Logo light />
          <span className={styles.logoText}>Care<span className={styles.logoAccent}>Poly</span></span>
        </Link>

        <button
          className={styles.menuBtn}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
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
            <Link href="/partner" className={styles.mobilePartnerLink} onClick={() => setMenuOpen(false)}>Partner with CarePoly</Link>
            <Link href="/find-childcare" className="btn btn-forest btn-sm" onClick={() => setMenuOpen(false)}>Find childcare</Link>
          </div>
        </nav>

        <div className={styles.ctas}>
          <Link href="/partner" className={styles.partnerLink}>Partner with CarePoly</Link>
          <Link href="/find-childcare" className={`btn ${styles.ctaBtn}`}>Find childcare</Link>
        </div>
      </div>
    </header>
  );
}
