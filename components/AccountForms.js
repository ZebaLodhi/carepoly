'use client';
import { useActionState } from 'react';
import Link from 'next/link';
import { requestPasswordReset, updatePassword } from '@/app/login/actions';

function Notice({ state }) {
  if (!state) return null;
  const ok = Boolean(state.message);
  return (
    <p role={ok ? 'status' : 'alert'} style={{ background: ok ? '#D1FAE5' : '#FEE2E2', color: ok ? '#065F46' : '#991B1B', padding: '10px 14px', borderRadius: 10, fontSize: 14, margin: 0 }}>
      {state.message || state.error}
    </p>
  );
}

const card = { background: '#fff', borderRadius: 32, padding: 40, border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 16 };

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, null);
  return (
    <form action={action} style={card}>
      <Notice state={state} />
      <div className="form-group">
        <label className="form-label" htmlFor="reset-email">Email</label>
        <input id="reset-email" className="form-input" type="email" name="email" autoComplete="email" required placeholder="you@example.com" />
      </div>
      <button type="submit" className="btn btn-coral" disabled={pending}>{pending ? 'Sending…' : 'Send reset link'}</button>
      <Link href="/login" style={{ textAlign: 'center', fontSize: 13, color: 'var(--coral-text)' }}>Back to log in</Link>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, null);
  return (
    <form action={action} style={card}>
      <Notice state={state} />
      <div className="form-group">
        <label className="form-label" htmlFor="new-password">New password</label>
        <input id="new-password" className="form-input" type="password" name="password" autoComplete="new-password" minLength={8} required />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="confirm-password">Confirm new password</label>
        <input id="confirm-password" className="form-input" type="password" name="confirm" autoComplete="new-password" minLength={8} required />
      </div>
      <button type="submit" className="btn btn-coral" disabled={pending}>{pending ? 'Saving…' : 'Save new password'}</button>
    </form>
  );
}
