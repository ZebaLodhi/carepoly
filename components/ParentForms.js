'use client';
import { useActionState, useEffect, useRef } from 'react';
import { sendMessage, updateMyProfile } from '@/app/actions/parent';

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

export function MessageForm({ placeholder = 'Write a message to your CarePoly guide…' }) {
  const [state, action, pending] = useActionState(sendMessage, null);
  const formRef = useRef(null);
  useEffect(() => {
    if (state?.sentAt) formRef.current?.reset();
  }, [state?.sentAt]);
  return (
    <form action={action} ref={formRef}>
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
