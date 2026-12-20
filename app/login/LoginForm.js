'use client';
import { useActionState, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signIn, signUp } from './actions';

const tabStyle = active => ({
  flex: 1, padding: '10px 0', borderRadius: 10, border: 'none',
  background: active ? '#fff' : 'transparent', fontWeight: active ? 600 : 500, fontSize: 14,
  cursor: 'pointer', color: 'var(--text)', boxShadow: active ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
});

const roleStyle = active => ({
  flex: 1, padding: '12px 10px', borderRadius: 14, textAlign: 'left',
  border: `1.5px solid ${active ? 'var(--coral)' : 'var(--border)'}`,
  background: active ? 'rgba(196,88,60,0.08)' : '#fff', cursor: 'pointer',
  color: active ? 'var(--coral-text)' : 'var(--text-body)',
});

function Notice({ state }) {
  if (!state) return null;
  if (state.error) {
    return <p role="alert" style={{ background: '#FEE2E2', color: '#991B1B', padding: '10px 14px', borderRadius: 10, fontSize: 14, margin: 0 }}>{state.error}</p>;
  }
  if (state.message) {
    return <p role="status" style={{ background: '#D1FAE5', color: '#065F46', padding: '10px 14px', borderRadius: 10, fontSize: 14, margin: 0 }}>{state.message}</p>;
  }
  return null;
}

export default function LoginForm() {
  const params = useSearchParams();
  const next = params.get('next') || '';
  const [tab, setTab] = useState(params.get('mode') === 'signup' ? 'signup' : 'login');
  const [role, setRole] = useState(params.get('role') === 'provider' ? 'provider' : 'parent');
  const [loginState, loginAction, loginPending] = useActionState(signIn, null);
  const [signupState, signupAction, signupPending] = useActionState(signUp, null);
  const linkError = params.get('error') === 'link'
    ? { error: 'That link is invalid or has expired. Please log in or request a new link.' }
    : null;

  return (
    <div style={{ background: '#fff', borderRadius: 32, padding: 40, border: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'var(--bg)', borderRadius: 12, padding: 4 }} role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'login'} onClick={() => setTab('login')} style={tabStyle(tab === 'login')}>Log In</button>
        <button type="button" role="tab" aria-selected={tab === 'signup'} onClick={() => setTab('signup')} style={tabStyle(tab === 'signup')}>Sign Up</button>
      </div>

      {tab === 'login' ? (
        <form action={loginAction} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <input type="hidden" name="next" value={next} />
          <Notice state={loginState || linkError} />
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email</label>
            <input id="login-email" className="form-input" type="email" name="email" autoComplete="email" required placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <input id="login-password" className="form-input" type="password" name="password" autoComplete="current-password" required placeholder="Enter password" />
          </div>
          <div style={{ textAlign: 'right', marginTop: -8 }}>
            <Link href="/account/forgot-password" style={{ fontSize: 13, color: 'var(--coral-text)' }}>Forgot password?</Link>
          </div>
          <button type="submit" className="btn btn-coral" style={{ width: '100%' }} disabled={loginPending}>
            {loginPending ? 'Logging in…' : 'Log In'}
          </button>
        </form>
      ) : (
        <form action={signupAction} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <input type="hidden" name="next" value={next} />
          <input type="hidden" name="role" value={role} />
          <Notice state={signupState} />
          <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend className="form-label" style={{ marginBottom: 8 }}>I am a…</legend>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" aria-pressed={role === 'parent'} onClick={() => setRole('parent')} style={roleStyle(role === 'parent')}>
                <strong style={{ display: 'block', fontSize: 14 }}>Parent</strong>
                <span style={{ fontSize: 12 }}>Looking for daycare</span>
              </button>
              <button type="button" aria-pressed={role === 'provider'} onClick={() => setRole('provider')} style={roleStyle(role === 'provider')}>
                <strong style={{ display: 'block', fontSize: 14 }}>Daycare</strong>
                <span style={{ fontSize: 12 }}>Manage my listing</span>
              </button>
            </div>
          </fieldset>
          <div className="form-group">
            <label className="form-label" htmlFor="signup-name">Full name</label>
            <input id="signup-name" className="form-input" name="full_name" autoComplete="name" required placeholder="Your name" />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="signup-email">Email</label>
            <input id="signup-email" className="form-input" type="email" name="email" autoComplete="email" required placeholder="you@example.com" />
            {role === 'provider' && (
              <small style={{ color: 'var(--text-muted)', fontSize: 12 }}>Use the same email as your daycare application so we can link your listing.</small>
            )}
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="signup-password">Password</label>
            <input id="signup-password" className="form-input" type="password" name="password" autoComplete="new-password" minLength={8} required placeholder="At least 8 characters" />
          </div>
          <button type="submit" className="btn btn-coral" style={{ width: '100%', marginTop: 8 }} disabled={signupPending}>
            {signupPending ? 'Creating account…' : 'Create Account'}
          </button>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0, textAlign: 'center' }}>
            By creating an account you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.
          </p>
        </form>
      )}
    </div>
  );
}
