'use client';
import { Suspense, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Logo from './Logo';
import styles from './Header.module.css';

// The current URL is only known at request time on dynamic pages, so the
// header first renders without it and fills it in once it streams in.
export default function Header() {
  return (
    <Suspense fallback={<HeaderView pathname="" />}>
      <HeaderWithPath />
    </Suspense>
  );
}

function HeaderWithPath() {
  return <HeaderView pathname={usePathname()} />;
}

function HeaderView({ pathname }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [account, setAccount] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/me', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : { user: null }))
      .then(d => { if (!cancelled) setAccount(d.user); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [pathname]);

  const accountLink = account
    ? { href: account.dashboard, label: 'My account' }
    : { href: '/login', label: 'Log in' };

  const navLinks = [
    { href: '/find-childcare', label: 'Find childcare' },
    { href: '/ecosystem', label: 'How it works' },
    { href: '/partner', label: 'For daycares' },
    { href: '/about', label: 'About us' },
    { href: '/search', label: 'Browse daycares' },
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
            <Link href={accountLink.href} className={styles.mobilePartnerLink} onClick={() => setMenuOpen(false)}>{accountLink.label}</Link>
            <Link href="/partner" className={styles.mobilePartnerLink} onClick={() => setMenuOpen(false)}>Partner with CarePoly</Link>
            <Link href="/find-childcare" className="btn btn-forest btn-sm" onClick={() => setMenuOpen(false)}>Find childcare</Link>
          </div>
        </nav>

        <div className={styles.ctas}>
          <Link href={accountLink.href} className={styles.partnerLink}>{accountLink.label}</Link>
          <Link href="/find-childcare" className={`btn ${styles.ctaBtn}`}>Find childcare</Link>
        </div>
      </div>
    </header>
  );
}
