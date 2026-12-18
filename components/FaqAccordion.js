'use client';
import { useState } from 'react';
import styles from './FaqAccordion.module.css';

const faqItems = [
  { q: 'How does CarePoly work?', a: 'You tell us about your family \u2014 your child\u2019s age, your schedule, location and preferences. A CarePoly guide looks for licensed programs nearby that match, sends you a short list, and schedules tours so you can visit before you decide.' },
  { q: 'Is CarePoly free for parents?', a: 'Yes. CarePoly is completely free for families. We receive a one-time referral fee from the daycare provider only after a successful enrollment.' },
  { q: 'How do I find daycare near me?', a: 'Start by entering your ZIP code and your child\u2019s age in the form above. A CarePoly guide will review your request and come back with programs in your area that have space and fit your needs.' },
  { q: 'Can I request infant care?', a: 'Absolutely. We work with programs that accept children from as young as six weeks. Let us know your child\u2019s age and we\u2019ll find providers with infant openings near you.' },
  { q: 'Does CarePoly work with preschools?', a: 'Yes. Our network includes Montessori programs, play-based preschools, Reggio-inspired centers, and other early childhood programs in Northern Virginia, Maryland and Washington, DC.' },
  { q: 'How can my daycare partner with CarePoly?', a: 'Visit our partner page or reach out at hello@carepoly.com. There is no upfront cost or listing fee. You pay a referral fee of 4 weeks of tuition only when a CarePoly-referred family successfully enrolls.' },
];

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div className={styles.accordion}>
      {faqItems.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div key={i} className={`${styles.item} ${isOpen ? styles.open : ''}`}>
            <button
              className={styles.trigger}
              onClick={() => setOpenIndex(isOpen ? null : i)}
              aria-expanded={isOpen}
            >
              <span>{item.q}</span>
              <svg
                className={styles.icon}
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="12" y1="5" x2="12" y2="19" className={isOpen ? styles.hideLine : ''} />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
            {isOpen && (
              <div className={styles.content}>
                <p>{item.a}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
