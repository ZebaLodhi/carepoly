'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import { signOut } from '@/app/login/actions';
import styles from './AdminLayout.module.css';

// Small hand-drawn style line icons (stroke uses the current text colour).
const ICONS = {
  queue: <><path d="M4 13l2.5-7h11L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" /><path d="M4 13h4.5l1 2.5h5l1-2.5H20" /></>,
  overview: <><path d="M4 19h16" /><path d="M7 16v-5M12 16V6M17 16v-8" /></>,
  parents: <><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.6-3.4 2.8-5.5 5.5-5.5s4.9 2.1 5.5 5.5" /><circle cx="17" cy="10.5" r="2.2" /><path d="M15.5 19c.3-2.4 1.6-3.9 3.3-4.3" /></>,
  daycares: <><path d="M4 11l8-6.5 8 6.5" /><path d="M6 9.5V19h12V9.5" /><path d="M10 19v-4.5h4V19" /></>,
  site: <><circle cx="12" cy="12" r="8" /><path d="M4 12h16M12 4c2.4 2.3 3.5 5 3.5 8s-1.1 5.7-3.5 8c-2.4-2.3-3.5-5-3.5-8s1.1-5.7 3.5-8z" /></>,
  logout: <><path d="M14 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4" /><path d="M10 8l-4 4 4 4M6 12h9" /></>,
};
function Icon({ name }) {
  return (
    <svg className={styles.navIcon} viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const NAV = [
  { href: '/admin/queue', icon: 'queue', label: 'Queue' },
  { href: '/admin', icon: 'overview', label: 'Overview' },
  { href: '/admin/parents', icon: 'parents', label: 'Parent CRM' },
  { href: '/admin/providers', icon: 'daycares', label: 'Daycare CRM' },
];

export default function AdminLayout({ children, title, badge = '' }) {
  const pathname = usePathname();
  const [mobileNav, setMobileNav] = useState(false);
  const isActive = href => pathname === href || (href === '/admin/providers' && pathname?.startsWith('/admin/daycares'));

  return (
    <div className={styles.layout}>
      <aside className={`${styles.sidebar} ${mobileNav ? styles.sidebarOpen : ''}`}>
        <Link href="/" className={styles.sidebarLogo}>
          <Logo size={32} light />
          <span className={styles.logoText}>CarePoly</span>
        </Link>
        <div className={styles.sidebarLabel}>Team admin</div>
        <nav className={styles.sidebarNav}>
          {NAV.map(item => (
            <Link key={item.href} href={item.href} className={`${styles.navItem} ${isActive(item.href) ? styles.navItemActive : ''}`} aria-current={isActive(item.href) ? 'page' : undefined} onClick={() => setMobileNav(false)}>
              <Icon name={item.icon} />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          <Link href="/" className={styles.navItem} onClick={() => setMobileNav(false)}><Icon name="site" />View website</Link>
          <form action={signOut}>
            <button type="submit" className={`${styles.navItem} ${styles.navButton}`}><Icon name="logout" />Log out</button>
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
