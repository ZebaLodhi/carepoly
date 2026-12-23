'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ChildBackpack } from '@/components/Illustrations';
import { useSpamGuard } from '@/components/SpamTrap';
import styles from './page.module.css';

const STEPS = [
  { id: 'location', label: 'Location' },
  { id: 'children', label: 'Children' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'preferences', label: 'Preferences' },
  { id: 'contact', label: 'Contact' },
  { id: 'review', label: 'Review' },
];

const CURRICULUM_OPTIONS = [
  { value: 'montessori', label: 'Montessori' },
  { value: 'play_based', label: 'Play-Based' },
  { value: 'reggio', label: 'Reggio Emilia' },
  { value: 'stem', label: 'STEM' },
  { value: 'waldorf', label: 'Waldorf' },
  { value: 'religious', label: 'Faith-Based' },
  { value: 'academic', label: 'Academic / Pre-K' },
  { value: 'no_preference', label: 'No preference' },
];

const DAYCARE_TYPES = [
  { value: 'center', label: 'Childcare Center' },
  { value: 'home_based', label: 'Home-Based / Family Daycare' },
  { value: 'preschool', label: 'Preschool' },
  { value: 'montessori', label: 'Montessori School' },
  { value: 'no_preference', label: 'No preference' },
];

const FORM_STORAGE_KEY = 'carepoly_inquiry_draft';

function getStoredForm() {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(FORM_STORAGE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    if (Date.now() - (parsed._savedAt || 0) > 7 * 24 * 60 * 60 * 1000) {
      localStorage.removeItem(FORM_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch { return null; }
}

function FindChildcareInner() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [restored, setRestored] = useState(false);

  const defaultForm = {
    zip_code: '',
    search_radius_miles: '15',
    children: [{ name: '', dob: '', age_description: '' }],
    desired_start_date: '',
    schedule_type: 'full_time',
    preferred_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    preferred_hours_start: '07:00',
    preferred_hours_end: '18:00',
    budget_monthly_max: '',
    preferred_daycare_types: [],
    preferred_curriculum: [],
    language_preferences: [],
    dietary_requirements: '',
    special_accommodations: '',
    additional_notes: '',
    full_name: '',
    email: '',
    phone: '',
    consent_share_contact: false,
    lead_source: '',
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
    provider_interest: '',
  };

  const [form, setForm] = useState(defaultForm);

  useEffect(() => {
    const utmSource = searchParams.get('utm_source') || '';
    const utmMedium = searchParams.get('utm_medium') || '';
    const utmCampaign = searchParams.get('utm_campaign') || '';
    const providerInterest = searchParams.get('provider') || '';
    let leadSource = '';
    if (utmSource) leadSource = utmSource;
    else if (document.referrer) {
      try {
        const ref = new URL(document.referrer).hostname;
        if (ref.includes('google')) leadSource = 'google_organic';
        else if (ref.includes('facebook') || ref.includes('fb.com')) leadSource = 'facebook_organic';
        else if (ref.includes('instagram')) leadSource = 'instagram';
        else if (ref !== window.location.hostname) leadSource = 'referral';
      } catch {}
    }
    if (!leadSource) leadSource = 'direct';

    const stored = getStoredForm();
    if (stored) {
      const { _savedAt, _savedStep, ...formData } = stored;
      setForm(prev => ({ ...prev, ...formData, lead_source: leadSource, utm_source: utmSource, utm_medium: utmMedium, utm_campaign: utmCampaign, provider_interest: providerInterest || formData.provider_interest || '' }));
      setStep(_savedStep || 0);
      setRestored(true);
    } else {
      setForm(prev => ({ ...prev, lead_source: leadSource, utm_source: utmSource, utm_medium: utmMedium, utm_campaign: utmCampaign, provider_interest: providerInterest }));
    }
  }, [searchParams]);

  useEffect(() => {
    if (!submitted && form.zip_code) {
      try {
        localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify({ ...form, _savedAt: Date.now(), _savedStep: step }));
      } catch {}
    }
  }, [form, step, submitted]);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));
  const toggleArray = (field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(v => v !== value)
        : [...prev[field], value],
    }));
  };

  const addChild = () => {
    setForm(prev => ({
      ...prev,
      children: [...prev.children, { name: '', dob: '', age_description: '' }],
    }));
  };

  const updateChild = (index, field, value) => {
    setForm(prev => {
      const children = [...prev.children];
      children[index] = { ...children[index], [field]: value };
      return { ...prev, children };
    });
  };

  const removeChild = (index) => {
    if (form.children.length <= 1) return;
    setForm(prev => ({
      ...prev,
      children: prev.children.filter((_, i) => i !== index),
    }));
  };

  const canNext = () => {
    switch (step) {
      case 0: return form.zip_code.length >= 5;
      case 1: return form.children.some(c => c.dob || c.age_description);
      case 2: return true;
      case 3: return true;
      case 4: return form.full_name && form.email && form.consent_share_contact;
      default: return true;
    }
  };

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const guard = useSpamGuard();
  const [referenceId, setReferenceId] = useState('');

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/inquiries', {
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
      setReferenceId(data.reference_id || '');
      setSubmitted(true);
      try { localStorage.removeItem(FORM_STORAGE_KEY); } catch {}
    } catch {
      setSubmitError('Could not connect to our server. Please try again or contact us at hello@carepoly.com.');
    }
    setSubmitting(false);
  };

  if (submitted) {
    return (
      <>
        <Header />
        <div className={`w-narrow ${styles.successPage}`}>
          <div className={styles.successCard}>
            <ChildBackpack className={styles.successArt} />
            <h1>Your Childcare Request Is In!</h1>
            <p>A CarePoly guide will reach out within <strong>2 business hours</strong> to learn more about your family and start finding the right programs for you.</p>
            {referenceId && <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Reference: {referenceId}</p>}
            <div className={styles.successNext}>
              <h3>What happens next?</h3>
              <div className={styles.successSteps}>
                <div className={styles.successStep}><span className={styles.successStepNum}>1</span><div><strong>Personal call or email</strong><p>We&apos;ll review your preferences and ask a few more questions.</p></div></div>
                <div className={styles.successStep}><span className={styles.successStepNum}>2</span><div><strong>We find your matches</strong><p>We&apos;ll research programs that fit and check their availability.</p></div></div>
                <div className={styles.successStep}><span className={styles.successStepNum}>3</span><div><strong>Tour scheduling</strong><p>We&apos;ll arrange visits at times that work for you.</p></div></div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/" className="btn btn-forest">Back to home</Link>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 16 }}>Know another parent searching for childcare? <a href="/find-childcare" style={{ color: 'var(--coral-text)', fontWeight: 600 }}>Share CarePoly</a></p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className={`w-narrow ${styles.page}`}>
        <div className={styles.pageHeader}>
          <ChildBackpack className={styles.headerArt} />
          <p className="eyebrow">For parents · Free, always</p>
          <h1>Find the right childcare for your <em>family</em></h1>
          <p>Tell us what you need and a CarePoly guide will find programs that fit. Free for families, always.</p>
          {form.provider_interest && (
            <div style={{ background: 'rgba(129,178,154,0.12)', borderRadius: 12, padding: '12px 16px', fontSize: 14, color: 'var(--green-dark)', marginTop: 8 }}>
              You&apos;re inquiring about <strong>{form.provider_interest.replace(/-/g, ' ')}</strong> — we&apos;ll include them in your matches.
            </div>
          )}
          {restored && (
            <div style={{ background: 'rgba(242,193,78,0.12)', borderRadius: 12, padding: '12px 16px', fontSize: 14, color: '#92400E', marginTop: 8 }}>
              Welcome back! We saved your progress from last time.
            </div>
          )}
        </div>

        {/* Progress */}
        <div className={styles.progress}>
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              className={`${styles.progressDot} ${i === step ? styles.progressDotActive : ''} ${i < step ? styles.progressDotDone : ''}`}
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
            >
              <span className={styles.progressNum}>{i < step ? '✓' : i + 1}</span>
              <span className={styles.progressLabel}>{s.label}</span>
            </button>
          ))}
        </div>

        <div className={styles.formCard}>

          {/* Step 0: Location */}
          {step === 0 && (
            <div className={styles.stepContent}>
              <h2>Where are you looking?</h2>
              <p className={styles.stepDesc}>We&apos;ll find programs near you. This takes about 2 minutes.</p>
              <div className="form-group">
                <label className="form-label">ZIP Code *</label>
                <input className="form-input" type="text" maxLength={5} placeholder="e.g. 20147" value={form.zip_code} onChange={e => update('zip_code', e.target.value.replace(/\D/g, ''))} autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Search radius</label>
                <select className="form-select" value={form.search_radius_miles} onChange={e => update('search_radius_miles', e.target.value)}>
                  <option value="5">5 miles</option>
                  <option value="10">10 miles</option>
                  <option value="15">15 miles</option>
                  <option value="20">20 miles</option>
                  <option value="30">30 miles</option>
                </select>
              </div>
            </div>
          )}

          {/* Step 1: Children */}
          {step === 1 && (
            <div className={styles.stepContent}>
              <h2>Tell us about your child</h2>
              <p className={styles.stepDesc}>This helps us find programs with the right age groups and openings.</p>
              {form.children.map((child, i) => (
                <div key={i} className={styles.childCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: 16 }}>Child {i + 1}</h3>
                    {form.children.length > 1 && (
                      <button className="btn btn-ghost btn-sm" onClick={() => removeChild(i)}>Remove</button>
                    )}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Child&apos;s first name (optional)</label>
                    <input className="form-input" type="text" placeholder="e.g. Emma" value={child.name} onChange={e => updateChild(i, 'name', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date of birth</label>
                    <input className="form-input" type="date" value={child.dob} onChange={e => updateChild(i, 'dob', e.target.value)} />
                    <span className="form-hint">Or describe their age below</span>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Or describe age</label>
                    <input className="form-input" type="text" placeholder='e.g. "2 years old" or "6 months"' value={child.age_description} onChange={e => updateChild(i, 'age_description', e.target.value)} />
                  </div>
                </div>
              ))}
              <button className="btn btn-outline" onClick={addChild}>+ Add another child</button>
            </div>
          )}

          {/* Step 2: Schedule */}
          {step === 2 && (
            <div className={styles.stepContent}>
              <h2>What schedule do you need?</h2>
              <div className="form-group">
                <label className="form-label">When would you like to start?</label>
                <input className="form-input" type="date" value={form.desired_start_date} onChange={e => update('desired_start_date', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Schedule type</label>
                <div className={styles.radioGroup}>
                  {[['full_time', 'Full-time (5 days)'], ['part_time', 'Part-time'], ['flexible', 'Flexible']].map(([v, l]) => (
                    <label key={v} className={`${styles.radioCard} ${form.schedule_type === v ? styles.radioCardActive : ''}`}>
                      <input type="radio" name="schedule_type" value={v} checked={form.schedule_type === v} onChange={e => update('schedule_type', e.target.value)} />
                      {l}
                    </label>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Preferred days</label>
                <div className={styles.dayPicker}>
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                    <button key={day} type="button" className={`${styles.dayBtn} ${form.preferred_days.includes(day) ? styles.dayBtnActive : ''}`} onClick={() => toggleArray('preferred_days', day)}>{day}</button>
                  ))}
                </div>
              </div>
              <div className={styles.grid2}>
                <div className="form-group">
                  <label className="form-label">Drop-off time</label>
                  <input className="form-input" type="time" value={form.preferred_hours_start} onChange={e => update('preferred_hours_start', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Pick-up time</label>
                  <input className="form-input" type="time" value={form.preferred_hours_end} onChange={e => update('preferred_hours_end', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Monthly budget (max)</label>
                <input className="form-input" type="number" placeholder="e.g. 1800" value={form.budget_monthly_max} onChange={e => update('budget_monthly_max', e.target.value)} />
                <span className="form-hint">Optional. This helps us find programs within your range.</span>
              </div>
            </div>
          )}

          {/* Step 3: Preferences */}
          {step === 3 && (
            <div className={styles.stepContent}>
              <h2>Your preferences</h2>
              <p className={styles.stepDesc}>All optional — share what matters to you.</p>
              <div className="form-group">
                <label className="form-label">Program type</label>
                <div className={styles.chipGroup}>
                  {DAYCARE_TYPES.map(opt => (
                    <button key={opt.value} type="button" className={`${styles.chip} ${form.preferred_daycare_types.includes(opt.value) ? styles.chipActive : ''}`} onClick={() => toggleArray('preferred_daycare_types', opt.value)}>{opt.label}</button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Educational approach</label>
                <div className={styles.chipGroup}>
                  {CURRICULUM_OPTIONS.map(opt => (
                    <button key={opt.value} type="button" className={`${styles.chip} ${form.preferred_curriculum.includes(opt.value) ? styles.chipActive : ''}`} onClick={() => toggleArray('preferred_curriculum', opt.value)}>{opt.label}</button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Language preferences</label>
                <div className={styles.chipGroup}>
                  {['English', 'Spanish', 'French', 'Mandarin', 'Arabic', 'Korean', 'Other'].map(lang => (
                    <button key={lang} type="button" className={`${styles.chip} ${form.language_preferences.includes(lang) ? styles.chipActive : ''}`} onClick={() => toggleArray('language_preferences', lang)}>{lang}</button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Dietary requirements</label>
                <input className="form-input" type="text" placeholder="e.g. vegetarian, allergies" value={form.dietary_requirements} onChange={e => update('dietary_requirements', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Special accommodations</label>
                <textarea className="form-textarea" placeholder="Anything we should know to find the best fit..." value={form.special_accommodations} onChange={e => update('special_accommodations', e.target.value)} style={{ minHeight: 80 }}></textarea>
              </div>
              <div className="form-group">
                <label className="form-label">Additional notes</label>
                <textarea className="form-textarea" placeholder="Anything else you'd like to tell us..." value={form.additional_notes} onChange={e => update('additional_notes', e.target.value)} style={{ minHeight: 80 }}></textarea>
              </div>
            </div>
          )}

          {/* Step 4: Contact */}
          {step === 4 && (
            <div className={styles.stepContent}>
              <h2>Almost there! How should we reach you?</h2>
              <p className={styles.stepDesc}>A CarePoly guide will contact you within 2 business hours.</p>
              <div className="form-group">
                <label className="form-label">Your full name *</label>
                <input className="form-input" type="text" placeholder="First and last name" value={form.full_name} onChange={e => update('full_name', e.target.value)} autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Email address *</label>
                <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => update('email', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone number</label>
                <input className="form-input" type="tel" placeholder="(703) 555-0100" value={form.phone} onChange={e => update('phone', e.target.value)} />
                <span className="form-hint">Optional but helps us reach you faster.</span>
              </div>
              <div className="form-checkbox-group" style={{ marginTop: 8 }}>
                <input type="checkbox" className="form-checkbox" id="consent" checked={form.consent_share_contact} onChange={e => update('consent_share_contact', e.target.checked)} />
                <label htmlFor="consent">I consent to CarePoly sharing my contact details with matched daycare programs for the purpose of scheduling tours and discussing enrollment. *</label>
              </div>
              <div style={{ marginTop: 8, padding: '12px 16px', background: 'rgba(129,178,154,0.1)', borderRadius: 12, fontSize: 13, color: 'var(--text-body)' }}>
                Your information is shared only with programs you are matched with and only after your consent. CarePoly never sells your data.
              </div>
            </div>
          )}

          {/* Step 5: Review */}
          {step === 5 && (
            <div className={styles.stepContent}>
              <h2>Review your request</h2>
              <p className={styles.stepDesc}>Make sure everything looks right before submitting.</p>
              <div className={styles.reviewSection}>
                <h3>Location</h3>
                <p>ZIP: {form.zip_code} &middot; Radius: {form.search_radius_miles} miles</p>
              </div>
              <div className={styles.reviewSection}>
                <h3>Children</h3>
                {form.children.map((c, i) => (
                  <p key={i}>{c.name || `Child ${i + 1}`}: {c.dob || c.age_description || 'Age not specified'}</p>
                ))}
              </div>
              <div className={styles.reviewSection}>
                <h3>Schedule</h3>
                <p>{form.schedule_type === 'full_time' ? 'Full-time' : form.schedule_type === 'part_time' ? 'Part-time' : 'Flexible'} &middot; {form.preferred_days.join(', ')}</p>
                <p>{form.preferred_hours_start} - {form.preferred_hours_end}</p>
                {form.desired_start_date && <p>Start date: {form.desired_start_date}</p>}
                {form.budget_monthly_max && <p>Budget: up to ${form.budget_monthly_max}/month</p>}
              </div>
              {(form.preferred_daycare_types.length > 0 || form.preferred_curriculum.length > 0) && (
                <div className={styles.reviewSection}>
                  <h3>Preferences</h3>
                  {form.preferred_daycare_types.length > 0 && <p>Type: {form.preferred_daycare_types.join(', ')}</p>}
                  {form.preferred_curriculum.length > 0 && <p>Curriculum: {form.preferred_curriculum.join(', ')}</p>}
                  {form.language_preferences.length > 0 && <p>Languages: {form.language_preferences.join(', ')}</p>}
                </div>
              )}
              <div className={styles.reviewSection}>
                <h3>Contact</h3>
                <p>{form.full_name} &middot; {form.email}</p>
                {form.phone && <p>{form.phone}</p>}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className={styles.formNav}>
            {step > 0 && (
              <button className="btn btn-outline" onClick={() => setStep(step - 1)}>Back</button>
            )}
            <div style={{ flex: 1 }} />
            {step < STEPS.length - 1 ? (
              <button className="btn btn-coral" onClick={() => setStep(step + 1)} disabled={!canNext()}>Continue</button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                {guard.field}
                {submitError && <p style={{ color: '#DC2626', fontSize: 14, textAlign: 'right' }}>{submitError}</p>}
                <button className="btn btn-coral btn-lg" onClick={handleSubmit} disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit My Request'}
                </button>
              </div>
            )}
          </div>

        </div>

        <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-muted)' }}>
          Prefer to talk? Email us at <a href="mailto:hello@carepoly.com" style={{ color: 'var(--coral-text)', fontWeight: 500 }}>hello@carepoly.com</a>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default function FindChildcare() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
      <FindChildcareInner />
    </Suspense>
  );
}
