import Link from 'next/link';
import Logo from './Logo';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="w">
        <div className={styles.top}>
          <div className={styles.brand}>
            <div className={styles.brandLogo}><Logo size={30} /><span>CarePoly</span></div>
            <p>Helping families find daycares and preschools they love, and helping programs welcome families who fit. Northern Virginia, Maryland and Washington, DC.</p>
          </div>
          <div className={styles.col}>
            <strong>CarePoly</strong>
            <Link href="/">Home</Link>
            <Link href="/search">Search Daycares</Link>
            <Link href="/ecosystem">How It Works</Link>
            <Link href="/about">About</Link>
          </div>
          <div className={styles.col}>
            <strong>For Parents</strong>
            <Link href="/find-childcare">Find Childcare</Link>
            <Link href="/login">My Dashboard</Link>
          </div>
          <div className={styles.col}>
            <strong>For Providers</strong>
            <Link href="/partner">Partner With Us</Link>
            <Link href="/search">Browse Providers</Link>
          </div>
          <div className={styles.col}>
            <strong>Contact</strong>
            <a href="mailto:hello@carepoly.com">hello@carepoly.com</a>
            <span>Northern VA, MD &amp; DC</span>
          </div>
        </div>
        <div className={styles.bottom}>
          <span>&copy; 2026 CarePoly LLC</span>
          <span className={styles.legal}>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Service</Link>
          </span>
          <span className={styles.disclosure}>
            CarePoly receives compensation from participating daycare providers upon successful enrollment.
          </span>
        </div>
      </div>
    </footer>
  );
}
