'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import { signOut } from '@/app/login/actions';
import styles from './AdminLayout.module.css';

const NAV = [
  { href: '/admin/queue', icon: '📥', label: 'Queue' },
  { href: '/admin', icon: '📊', label: 'Overview' },
  { href: '/admin/parents', icon: '👨‍👧', label: 'Parent CRM' },
  { href: '/admin/providers', icon: '🏫', label: 'Daycare CRM' },
  { href: '/admin/leads', icon: '📋', label: 'Leads' },
  { href: '/admin/tours', icon: '📅', label: 'Tours' },
  { href: '/admin/enrollments', icon: '✅', label: 'Enrollments' },
  { href: '/admin/finances', icon: '💰', label: 'Finances' },
];

export default function AdminLayout({ children, title, badge = 'Sample data' }) {
  const pathname = usePathname();
  const [mobileNav, setMobileNav] = useState(false);

  return (
    <div className={styles.layout}>
      <aside className={`${styles.sidebar} ${mobileNav ? styles.sidebarOpen : ''}`}>
        <Link href="/" className={styles.sidebarLogo}>
          <Logo size={28} /><span>Care<span style={{ color: '#E07A5F' }}>Poly</span></span>
        </Link>
        <div className={styles.sidebarLabel}>Admin</div>
        <nav className={styles.sidebarNav}>
          {NAV.map(item => (
            <Link key={item.href} href={item.href} className={`${styles.navItem} ${pathname === item.href ? styles.navItemActive : ''}`} onClick={() => setMobileNav(false)}>
              <span className={styles.navIcon}>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          <Link href="/" className={styles.navItem} onClick={() => setMobileNav(false)}><span className={styles.navIcon}>🌐</span>View Website</Link>
          <form action={signOut}>
            <button type="submit" className={styles.navItem} style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer', font: 'inherit', textAlign: 'left' }}><span className={styles.navIcon}>🚪</span>Log Out</button>
          </form>
        </div>
      </aside>
      {mobileNav && <div className={styles.overlay} onClick={() => setMobileNav(false)} />}
      <main className={styles.main}>
        <header className={styles.topbar}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className={styles.menuBtn} onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
            <h1 className={styles.pageTitle}>{title}</h1>
          </div>
          {badge && <div className="demo-badge">{badge}</div>}
        </header>
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
