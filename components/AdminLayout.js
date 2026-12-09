'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import styles from './AdminLayout.module.css';

const NAV = [
  { href: '/admin', icon: '📊', label: 'Overview' },
  { href: '/admin/parents', icon: '👨‍👧', label: 'Parent CRM' },
  { href: '/admin/providers', icon: '🏫', label: 'Daycare CRM' },
  { href: '/admin/leads', icon: '📋', label: 'Leads' },
  { href: '/admin/tours', icon: '📅', label: 'Tours' },
  { href: '/admin/enrollments', icon: '✅', label: 'Enrollments' },
  { href: '/admin/finances', icon: '💰', label: 'Finances' },
];

export default function AdminLayout({ children, title }) {
  const pathname = usePathname();

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <Link href="/" className={styles.sidebarLogo}>
          <Logo size={28} /><span>Care<span style={{ color: 'var(--coral-text)' }}>Poly</span></span>
        </Link>
        <div className={styles.sidebarLabel}>Admin</div>
        <nav className={styles.sidebarNav}>
          {NAV.map(item => (
            <Link key={item.href} href={item.href} className={`${styles.navItem} ${pathname === item.href ? styles.navItemActive : ''}`}>
              <span className={styles.navIcon}>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          <Link href="/" className={styles.navItem}><span className={styles.navIcon}>🌐</span>View Website</Link>
          <Link href="/login" className={styles.navItem}><span className={styles.navIcon}>🚪</span>Log Out</Link>
        </div>
      </aside>
      <main className={styles.main}>
        <header className={styles.topbar}>
          <h1 className={styles.pageTitle}>{title}</h1>
          <div className="demo-badge">Admin Demo</div>
        </header>
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
