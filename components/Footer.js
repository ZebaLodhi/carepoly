import Link from 'next/link';
import Logo from './Logo';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="w">
        <div className={styles.top}>
          <div className={styles.brand}>
            <div className={styles.brandLogo}><Logo size={30} light /><span>Care<span className={styles.logoAccent}>Poly</span></span></div>
            <p>Helping families find daycares and preschools they love, and helping programs welcome families who fit. Northern Virginia, Maryland and Washington, DC.</p>
            <a href="mailto:hello@carepoly.com" className={styles.email}>hello@carepoly.com</a>
          </div>
          <div className={styles.col}>
            <strong>For parents</strong>
            <Link href="/find-childcare">Find childcare</Link>
            <Link href="/ecosystem">How it works</Link>
            <Link href="/search">Browse providers</Link>
            <Link href="/login">My dashboard</Link>
          </div>
          <div className={styles.col}>
            <strong>For providers</strong>
            <Link href="/partner">Partner with CarePoly</Link>
            <Link href="/partner#why">Why partner</Link>
            <Link href="/search">Browse providers</Link>
          </div>
          <div className={styles.col}>
            <strong>CarePoly</strong>
            <Link href="/about">About CarePoly</Link>
            <Link href="/ecosystem">The full process</Link>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms of service</Link>
          </div>
        </div>
        <div className={styles.bottom}>
          <span>&copy; 2026 CarePoly LLC</span>
          <span className={styles.legal}>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </span>
          <span className={styles.disclosure}>
            CarePoly receives compensation from participating daycare providers upon successful enrollment.
          </span>
        </div>
      </div>
    </footer>
  );
}
