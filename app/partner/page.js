'use client';
import { useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import { US_STATES } from '@/lib/states';
import { DaycareBuilding } from '@/components/Illustrations';
import { useSpamGuard } from '@/components/SpamTrap';
import styles from './page.module.css';

const STEPS = ['basics', 'program', 'details', 'agreement'];

export default function PartnerRegistration() {
  const guard = useSpamGuard();
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    business_name: '', owner_name: '', director_name: '', email: '', phone: '',
    website: '', street_address: '', city: '', state: '', zip_code: '',
    business_type: 'center', license_number: '', licensing_authority: '',
    license_expiration_date: '',
    ages_min_months: '6', ages_max_months: '60',
    enrollment_capacity: '', curriculum: [], languages: ['English'],
    meals_provided: false, outdoor_play: true, transportation: false,
    tuition_toddler_monthly: '', tuition_preschool_monthly: '',
    tuition_infant_monthly: '', description: '',
    operating_hours_open: '07:00', operating_hours_close: '18:00',
    agree_referral: false, agree_terms: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const u = (f, v) => setForm(p => ({ ...p, [f]: v }));
  const toggle = (f, v) => setForm(p => ({
    ...p, [f]: p[f].includes(v) ? p[f].filter(x => x !== v) : [...p[f], v]
  }));

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/providers/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, ...guard.extra() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.errors?.join(' ') || data.error || 'Something went wrong. Please try again.');
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
    } catch {
      setSubmitError('Could not connect to our server. Please try again or contact us at hello@carepoly.com.');
    }
    setSubmitting(false);
  };

  if (submitted) {
    return (
      <>
        <Header />
        <div className="w-narrow" style={{ padding: '60px 0 80px' }}>
          <div className={styles.formCard} style={{ textAlign: 'center' }}>
            <DaycareBuilding className={styles.doneArt} />
            <h1 style={{ fontSize: 32, marginBottom: 16 }}>Welcome to CarePoly!</h1>
            <p style={{ fontSize: 17, color: 'var(--text-body)', maxWidth: 480, margin: '0 auto 24px', lineHeight: 1.6 }}>Your application has been received. A CarePoly team member will review it and reach out within <strong>1-2 business days</strong>.</p>
            <div style={{ background: 'var(--bg)', borderRadius: 20, padding: 24, textAlign: 'left', marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, marginBottom: 12 }}>Next steps</h3>
              <ul style={{ paddingLeft: 20, fontSize: 14, color: 'var(--text-body)', lineHeight: 2 }}>
                <li>We review your application and verify your license</li>
                <li>Once approved, our team can start matching families to your program</li>
                <li>You start receiving matched family inquiries</li>
                <li>You pay only when a referred family enrolls</li>
              </ul>
            </div>
            <Link href="/" className="btn btn-forest">Back to home</Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const G = ({ label, children, hint }) => (
    <div className="form-group">{label && <label className="form-label">{label}</label>}{children}{hint && <span className="form-hint">{hint}</span>}</div>
  );

  return (
    <>
      <Header />

      <PageHero
        eyebrow="For daycares and preschools"
        title="Fill your open spots with families who"
        accent="actually fit."
        description="CarePoly sends you pre-screened local families matched to your program. No listing fees, no upfront costs. You pay only when a referred family enrolls."
        art={<DaycareBuilding />}
      >
        <a href="#apply" className="btn btn-forest">Apply to join</a>
        <a href="#why" className="btn btn-outline">Why partner with us</a>
      </PageHero>

      <section id="why" className={`w ${styles.block}`}>
        <div className={styles.benefits}>
          {[
            ['Pre-screened families', 'Every family we send has been personally spoken with and matched to your age range, schedule, and style.'],
            ['Zero upfront cost', 'No listing fees, no monthly subscriptions. You pay a referral fee only when a family enrolls.'],
            ['Real people, not a directory', "We're not dumping a list. A CarePoly guide coordinates tours and follows up, so your team stays focused on care."],
            ['You stay in control', 'Pause referrals anytime. Update your availability in your dashboard. Accept only the families that fit.'],
          ].map(([title, desc], i) => (
            <div key={title} className={styles.benefit}>
              <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>

        <div className={`${styles.math} on-dark`}>
          <p className={`eyebrow ${styles.gold}`}>The math is simple</p>
          <p className={styles.mathText}>If a toddler spot at $1,800/month stays empty for two months, that&apos;s $3,600 in lost revenue. A CarePoly referral fills it faster, for a fraction of that cost. The referral fee pays for itself in weeks, not months.</p>
        </div>

        <h2 className={styles.h2}>Common questions</h2>
        <div className={styles.faqs}>
          {[
            ['How much does it cost to join?', 'Nothing. Registration is free and there are no listing fees or monthly charges.'],
            ['What is the referral fee?', 'Fee amounts are agreed individually with each provider, typically the equivalent of 4 weeks of tuition, due only after a family enrolls.'],
            ['How are families matched to me?', 'Based on your location, age range, openings, schedule, and program style. We match on fit, never on who pays the highest fee.'],
            ['Can I pause or stop referrals?', 'Yes, anytime. Update your availability in your dashboard and you stop receiving referrals immediately.'],
          ].map(([q, a]) => (
            <div key={q} className={styles.faq}>
              <h3>{q}</h3>
              <p>{a}</p>
            </div>
          ))}
        </div>
      </section>

      <div id="apply" className={`w-narrow ${styles.apply}`}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h2 className={styles.h2} style={{ marginBottom: 12 }}>Apply to join our provider network</h2>
          <p style={{ fontSize: 17, color: 'var(--text-body)' }}>Registration takes about 5 minutes. We&apos;ll review your application within 1-2 business days.</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 28 }}>
          {['Business Info', 'Program Details', 'Tuition & Hours', 'Agreement'].map((l, i) => (
            <button key={l} onClick={() => i < step && setStep(i)} disabled={i > step} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 999, border: 'none', background: i === step ? 'var(--sage)' : 'transparent', color: i === step ? 'var(--forest)' : i < step ? 'var(--green-dark)' : 'var(--text-muted)', fontWeight: i === step ? 700 : 500, fontSize: 14, cursor: i <= step ? 'pointer' : 'default' }}>
              <span style={{ width: 24, height: 24, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, background: i === step ? 'var(--forest)' : i < step ? 'var(--green)' : 'var(--border)', color: i <= step ? '#fff' : 'var(--text-muted)' }}>{i < step ? '✓' : i + 1}</span>
              <span className="hide-mobile">{l}</span>
            </button>
          ))}
        </div>

        <div className={styles.formCard}>

          {step === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2 className={styles.stepTitle}>Tell us about your business</h2>
              <G label="Business name *"><input className="form-input" value={form.business_name} onChange={e => u('business_name', e.target.value)} placeholder="e.g. Little Stars Preschool" /></G>
              <div className={styles.grid2}>
                <G label="Owner name"><input className="form-input" value={form.owner_name} onChange={e => u('owner_name', e.target.value)} /></G>
                <G label="Director name"><input className="form-input" value={form.director_name} onChange={e => u('director_name', e.target.value)} /></G>
              </div>
              <div className={styles.grid2}>
                <G label="Email *"><input className="form-input" type="email" value={form.email} onChange={e => u('email', e.target.value)} /></G>
                <G label="Phone"><input className="form-input" type="tel" value={form.phone} onChange={e => u('phone', e.target.value)} /></G>
              </div>
              <G label="Website"><input className="form-input" value={form.website} onChange={e => u('website', e.target.value)} placeholder="https://" /></G>
              <G label="Street address"><input className="form-input" value={form.street_address} onChange={e => u('street_address', e.target.value)} /></G>
              <div className={styles.grid3}>
                <G label="City"><input className="form-input" value={form.city} onChange={e => u('city', e.target.value)} /></G>
                <G label="State"><select className="form-select" value={form.state} onChange={e => u('state', e.target.value)}><option value="">Select a state</option>{US_STATES.map(s => <option key={s.code} value={s.code}>{s.name}</option>)}</select></G>
                <G label="ZIP *"><input className="form-input" value={form.zip_code} onChange={e => u('zip_code', e.target.value)} maxLength={5} /></G>
              </div>
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2 className={styles.stepTitle}>Program details</h2>
              <G label="Business type"><select className="form-select" value={form.business_type} onChange={e => u('business_type', e.target.value)}>
                <option value="center">Childcare Center</option><option value="home_based">Home-Based / Family Daycare</option><option value="preschool">Preschool</option><option value="montessori">Montessori School</option><option value="religious">Faith-Based Program</option><option value="other">Other</option>
              </select></G>
              <div className={styles.grid3}>
                <G label="License number"><input className="form-input" value={form.license_number} onChange={e => u('license_number', e.target.value)} /></G>
                <G label="Licensing authority"><input className="form-input" value={form.licensing_authority} onChange={e => u('licensing_authority', e.target.value)} placeholder="e.g. your state's licensing agency" /></G>
                <G label="Expiration date"><input className="form-input" type="date" value={form.license_expiration_date} onChange={e => u('license_expiration_date', e.target.value)} /></G>
              </div>
              <div className={styles.grid3}>
                <G label="Youngest age accepted"><select className="form-select" value={form.ages_min_months} onChange={e => u('ages_min_months', e.target.value)}>
                  <option value="0">Newborn</option><option value="6">6 months</option><option value="12">12 months</option><option value="18">18 months</option><option value="24">2 years</option><option value="36">3 years</option><option value="48">4 years</option>
                </select></G>
                <G label="Oldest age accepted"><select className="form-select" value={form.ages_max_months} onChange={e => u('ages_max_months', e.target.value)}>
                  <option value="36">3 years</option><option value="48">4 years</option><option value="60">5 years</option><option value="72">6 years</option><option value="144">12 years</option>
                </select></G>
                <G label="Enrollment capacity"><input className="form-input" type="number" value={form.enrollment_capacity} onChange={e => u('enrollment_capacity', e.target.value)} /></G>
              </div>
              <G label="Curriculum / philosophy (select all that apply)">
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['Montessori', 'Play-Based', 'Reggio Emilia', 'STEM', 'Waldorf', 'Academic', 'Faith-Based'].map(c => (
                    <button key={c} type="button" onClick={() => toggle('curriculum', c)} style={{ padding: '8px 16px', borderRadius: 999, border: `1.5px solid ${form.curriculum.includes(c) ? 'var(--forest)' : 'var(--border)'}`, background: form.curriculum.includes(c) ? 'var(--sage)' : '#fff', color: form.curriculum.includes(c) ? 'var(--forest)' : 'var(--text-body)', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>{c}</button>
                  ))}
                </div>
              </G>
              <G label="Languages spoken">
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['English', 'Spanish', 'French', 'Mandarin', 'Arabic', 'Korean'].map(l => (
                    <button key={l} type="button" onClick={() => toggle('languages', l)} style={{ padding: '8px 16px', borderRadius: 999, border: `1.5px solid ${form.languages.includes(l) ? 'var(--forest)' : 'var(--border)'}`, background: form.languages.includes(l) ? 'var(--sage)' : '#fff', color: form.languages.includes(l) ? 'var(--forest)' : 'var(--text-body)', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>{l}</button>
                  ))}
                </div>
              </G>
              <G label="About your program (for the CarePoly team)"><textarea className="form-textarea" value={form.description} onChange={e => u('description', e.target.value)} placeholder="What makes your program special?" /></G>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2 className={styles.stepTitle}>Tuition &amp; operating hours</h2>
              <p style={{ color: 'var(--text-body)', fontSize: 15 }}>Approximate tuition helps us match families within budget.</p>
              <div className={styles.grid3}>
                <G label="Infant (monthly)"><input className="form-input" type="number" value={form.tuition_infant_monthly} onChange={e => u('tuition_infant_monthly', e.target.value)} placeholder="$" /></G>
                <G label="Toddler (monthly)"><input className="form-input" type="number" value={form.tuition_toddler_monthly} onChange={e => u('tuition_toddler_monthly', e.target.value)} placeholder="$" /></G>
                <G label="Preschool (monthly)"><input className="form-input" type="number" value={form.tuition_preschool_monthly} onChange={e => u('tuition_preschool_monthly', e.target.value)} placeholder="$" /></G>
              </div>
              <div className={styles.grid2}>
                <G label="Opening time"><input className="form-input" type="time" value={form.operating_hours_open} onChange={e => u('operating_hours_open', e.target.value)} /></G>
                <G label="Closing time"><input className="form-input" type="time" value={form.operating_hours_close} onChange={e => u('operating_hours_close', e.target.value)} /></G>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[['meals_provided', 'We provide meals'], ['outdoor_play', 'We have outdoor play areas'], ['transportation', 'We offer transportation']].map(([f, l]) => (
                  <div key={f} className="form-checkbox-group"><input type="checkbox" className="form-checkbox" checked={form[f]} onChange={e => u(f, e.target.checked)} /><label>{l}</label></div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2 className={styles.stepTitle}>Referral agreement</h2>
              <div style={{ background: 'var(--bg)', borderRadius: 20, padding: 24, fontSize: 14, lineHeight: 1.7, color: 'var(--text-body)' }}>
                <strong style={{ color: 'var(--text)', display: 'block', marginBottom: 8 }}>How CarePoly referral fees work:</strong>
                <ul style={{ paddingLeft: 20 }}>
                  <li>There is <strong>no cost to join</strong> CarePoly or list your program.</li>
                  <li>CarePoly sends you <strong>qualified, pre-screened families</strong> who match your program.</li>
                  <li>A referral fee is due only when a CarePoly-referred family <strong>successfully enrolls</strong>.</li>
                  <li>The specific fee amount is agreed upon individually with each partner.</li>
                  <li>CarePoly provides clear invoicing and fair refund terms.</li>
                </ul>
              </div>
              <div className="form-checkbox-group">
                <input type="checkbox" className="form-checkbox" checked={form.agree_referral} onChange={e => u('agree_referral', e.target.checked)} />
                <label>I understand and agree to CarePoly&apos;s referral fee model. I will discuss and agree on the specific fee with a CarePoly representative before receiving referrals.</label>
              </div>
              <div className="form-checkbox-group">
                <input type="checkbox" className="form-checkbox" checked={form.agree_terms} onChange={e => u('agree_terms', e.target.checked)} />
                <label>I confirm that the information provided is accurate and I agree to CarePoly&apos;s Terms of Service and Privacy Policy.</label>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 32, paddingTop: 24, borderTop: '1px solid var(--border)' }}>
            {step > 0 && <button className="btn btn-outline" onClick={() => setStep(step - 1)}>Back</button>}
            <div style={{ flex: 1 }} />
            {step < 3 ? (
              <button className="btn btn-coral" onClick={() => setStep(step + 1)}>Continue</button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                {guard.field}
                {submitError && <p style={{ color: '#DC2626', fontSize: 14, textAlign: 'right' }}>{submitError}</p>}
                <button className="btn btn-coral btn-lg" onClick={handleSubmit} disabled={!form.agree_referral || !form.agree_terms || submitting}>
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
