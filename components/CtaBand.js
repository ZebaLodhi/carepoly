import { SunPlane } from './Illustrations';
import styles from './CtaBand.module.css';

// Peach closing band with the sun-and-paper-plane drawing. Buttons go in children.
export default function CtaBand({ title, children }) {
  return (
    <section className={`w ${styles.wrap}`}>
      <div className={styles.band}>
        <SunPlane className={styles.art} />
        <h2 className={styles.title}>{title}</h2>
        <div className={styles.actions}>{children}</div>
      </div>
    </section>
  );
}
