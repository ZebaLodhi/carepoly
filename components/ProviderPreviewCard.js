import styles from './ProviderPreviewCard.module.css';

function ageLabel(minMonths, maxMonths) {
  const minYears = Math.floor(minMonths / 12);
  const maxYears = Math.floor(maxMonths / 12);
  if (minMonths < 12) return `${minMonths} months – ${maxYears} years`;
  return `${minYears} – ${maxYears} years`;
}

function typeLabel(type) {
  const map = { montessori: 'Montessori', center: 'Learning center', home_based: 'Home-based', preschool: 'Preschool' };
  return map[type] || type;
}

export default function ProviderPreviewCard({ provider, imageUrl }) {
  return (
    <div className={styles.card}>
      <div className={styles.imageWrap}>
        <img src={imageUrl} alt="" className={styles.image} />
        <span className={styles.sampleBadge}>Sample listing</span>
      </div>
      <div className={styles.body}>
        <h3 className={styles.name}>{provider.business_name}</h3>
        <p className={styles.location}>{provider.city}, {provider.state} {provider.zip_code}</p>
        <div className={styles.details}>
          <span>{ageLabel(provider.ages_min_months, provider.ages_max_months)}</span>
          <span>{typeLabel(provider.business_type)}</span>
        </div>
        <p className={styles.availability}>Contact for availability</p>
      </div>
    </div>
  );
}
