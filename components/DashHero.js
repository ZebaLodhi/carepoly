import { SunPlane } from './Illustrations';
import styles from './DashHero.module.css';

// Coloured welcome band for dashboards, in the style of the website's page
// tops: eyebrow, serif title (optional italic accent), text, actions, drawing.
export default function DashHero({ tone = 'peach', eyebrow, title, accent, children, actions, art }) {
  return (
    <section className={`${styles.band} ${styles[tone] || ''}`}>
      <div className={styles.text}>
        {eyebrow && <p className={`eyebrow ${styles.eyebrow}`}>{eyebrow}</p>}
        <h1 className={styles.title}>{title}{accent && <> <em>{accent}</em></>}</h1>
        {children && <div className={styles.body}>{children}</div>}
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      {art && <div className={styles.art}>{art}</div>}
    </section>
  );
}

// Small closing band: "Questions? ..." with the sun-and-plane drawing.
export function HelpBand({ title, text, children }) {
  return (
    <section className={styles.help}>
      <SunPlane className={styles.helpArt} />
      <div className={styles.helpText}>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      <div className={styles.helpActions}>{children}</div>
    </section>
  );
}
