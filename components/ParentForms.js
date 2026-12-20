'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { requestTour, sendMessage, submitReview, updateMyProfile } from '@/app/actions/parent';

export function Notice({ state }) {
  if (!state || (!state.error && !state.message)) return null;
  const ok = Boolean(state.message);
  return (
    <p role={ok ? 'status' : 'alert'} style={{ background: ok ? '#D1FAE5' : '#FEE2E2', color: ok ? '#065F46' : '#991B1B', padding: '10px 14px', borderRadius: 10, fontSize: 14, margin: '0 0 12px' }}>
      {state.message || state.error}
    </p>
  );
}

const field = { display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12 };

export function TourRequestForm({ providerId }) {
  const [state, action, pending] = useActionState(requestTour, null);
  if (state?.message) return <Notice state={state} />;
  return (
    <form action={action}>
      <input type="hidden" name="provider_id" value={providerId} />
      <Notice state={state} />
      <div style={field}>
        <label className="form-label" htmlFor="tour-age">Child&apos;s age (months)</label>
        <input id="tour-age" className="form-input" type="number" name="child_age_months" min={0} max={216} placeholder="e.g. 18" />
      </div>
      <div style={field}>
        <label className="form-label" htmlFor="tour-times">Good days / times for you</label>
        <input id="tour-times" className="form-input" name="preferred_times" maxLength={500} placeholder="e.g. Weekday mornings, or Tue/Thu after 4pm" />
      </div>
      <div style={field}>
        <label className="form-label" htmlFor="tour-notes">Anything we should know? (optional)</label>
        <textarea id="tour-notes" className="form-input" name="notes" rows={3} maxLength={1000} />
      </div>
      <button type="submit" className="btn btn-coral" style={{ width: '100%' }} disabled={pending}>
        {pending ? 'Sending…' : 'Request a tour'}
      </button>
    </form>
  );
}

export function ReviewForm({ providerId }) {
  const [state, action, pending] = useActionState(submitReview, null);
  const [rating, setRating] = useState(0);
  if (state?.message) return <Notice state={state} />;
  return (
    <form action={action}>
      <input type="hidden" name="provider_id" value={providerId} />
      <input type="hidden" name="rating" value={rating || ''} />
      <Notice state={state} />
      <fieldset style={{ border: 'none', padding: 0, margin: '0 0 12px' }}>
        <legend className="form-label">Your rating</legend>
        <div style={{ display: 'flex', gap: 4 }}>
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={rating === n}
              style={{ fontSize: 26, lineHeight: 1, background: 'none', border: 'none', cursor: 'pointer', color: n <= rating ? '#E0A400' : '#D1D5DB', padding: 2 }}>
              ★
            </button>
          ))}
        </div>
      </fieldset>
      <div style={field}>
        <label className="form-label" htmlFor="review-title">Title (optional)</label>
        <input id="review-title" className="form-input" name="title" maxLength={120} />
      </div>
      <div style={field}>
        <label className="form-label" htmlFor="review-body">Your experience</label>
        <textarea id="review-body" className="form-input" name="body" rows={4} minLength={10} maxLength={4000} required />
      </div>
      <button type="submit" className="btn btn-outline" disabled={pending}>{pending ? 'Submitting…' : 'Submit review'}</button>
    </form>
  );
}

export function MessageForm({ providerId = '', placeholder = 'Write a message to your CarePoly guide…' }) {
  const [state, action, pending] = useActionState(sendMessage, null);
  const formRef = useRef(null);
  useEffect(() => {
    if (state?.sentAt) formRef.current?.reset();
  }, [state?.sentAt]);
  return (
    <form action={action} ref={formRef}>
      <input type="hidden" name="provider_id" value={providerId} />
      <Notice state={state} />
      <textarea className="form-input" name="body" rows={3} maxLength={4000} required placeholder={placeholder} aria-label="Message" style={{ width: '100%', marginBottom: 8 }} />
      <button type="submit" className="btn btn-coral" disabled={pending}>{pending ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}

export function MyDetailsForm({ fullName, phone }) {
  const [state, action, pending] = useActionState(updateMyProfile, null);
  return (
    <form action={action}>
      <Notice state={state} />
      <div style={field}>
        <label className="form-label" htmlFor="me-name">Full name</label>
        <input id="me-name" className="form-input" name="full_name" defaultValue={fullName} required maxLength={200} />
      </div>
      <div style={field}>
        <label className="form-label" htmlFor="me-phone">Phone (optional)</label>
        <input id="me-phone" className="form-input" name="phone" type="tel" defaultValue={phone} maxLength={30} />
      </div>
      <button type="submit" className="btn btn-outline" disabled={pending}>{pending ? 'Saving…' : 'Save details'}</button>
    </form>
  );
}
