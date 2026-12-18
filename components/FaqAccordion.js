'use client';
import { useState } from 'react';
import styles from './FaqAccordion.module.css';

const faqItems = [
  { q: 'Is CarePoly really free for parents?', a: 'Yes. CarePoly is completely free for families. We receive a one-time referral fee from the daycare provider only after a successful enrollment.' },
  { q: 'What areas do you serve?', a: 'We currently serve families and daycare providers in Northern Virginia, Maryland, and Washington, DC.' },
  { q: 'How do you choose which providers to recommend?', a: 'Our recommendations are based on your family\u2019s specific needs \u2014 location, schedule, age group, budget, and program preferences. We never recommend a provider because they pay a higher fee.' },
  { q: 'How much does it cost providers to partner?', a: 'There is no upfront cost or listing fee. Providers pay a referral fee of 4 weeks of tuition only when a CarePoly-referred family successfully enrolls.' },
  { q: 'Are all providers licensed?', a: 'Yes. Every provider in our network holds a current state license or registration. We verify licensing status before making any referral.' },
  { q: 'How long does the process take?', a: 'Most families receive their first matches within a few days. From there, we schedule tours and support you through enrollment at your own pace.' },
  { q: 'Can I speak to a real person?', a: 'Absolutely. Every family is paired with a CarePoly guide \u2014 a real person who answers your questions, schedules tours, and walks with you through the process.' },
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
