'use client';
import { useState } from 'react';
import styles from './FaqAccordion.module.css';

const faqItems = [
  { q: 'Is CarePoly really free for parents?', a: 'Yes. Partner daycares pay us a referral fee when a family we introduced enrolls. Our suggestions are based on what your family needs.' },
  { q: 'Who sees the details I share?', a: 'Only the CarePoly team. Daycares don\u2019t see your request on our site; we introduce you only when you\u2019re ready.' },
  { q: 'Where do you work?', a: 'Across the United States. Tell us your ZIP code and a CarePoly guide looks for licensed programs near you.' },
  { q: 'How fast will I hear back?', a: 'A CarePoly guide reaches out within 2 business hours.' },
  { q: 'Can I request infant care?', a: 'Yes. Tell us your child\u2019s age and we look for licensed programs with infant openings near you.' },
  { q: 'How can my daycare partner with CarePoly?', a: 'Apply on our partner page or write to hello@carepoly.com. There is no upfront cost or listing fee. You pay a referral fee of 4 weeks of tuition only when a CarePoly-referred family enrolls.' },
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
                <line x1="12" y1="5" x2="12" y2="19" />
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
