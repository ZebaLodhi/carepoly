import styles from './PageHero.module.css';

// Top section for inner pages: eyebrow, serif title with an optional italic
// accent, a short description and an optional cartoon drawing on the right.
export default function PageHero({ eyebrow, title, accent, description, art, children, compact = false }) {
  return (
    <section className={`w ${styles.hero} ${compact ? styles.compact : ''} ${art ? styles.withArt : ''}`}>
      <div className={styles.text}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className={styles.title}>
          {title}{accent && <> <em>{accent}</em></>}
        </h1>
        {description && <p className={styles.desc}>{description}</p>}
        {children && <div className={styles.actions}>{children}</div>}
      </div>
      {art && <div className={styles.art}>{art}</div>}
    </section>
  );
}
