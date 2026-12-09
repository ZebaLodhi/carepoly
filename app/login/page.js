'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function Login() {
  const router = useRouter();
  const [tab, setTab] = useState('login');
  const [role, setRole] = useState('parent');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (role === 'admin') {
      router.push('/admin');
    } else if (role === 'provider') {
      router.push('/dashboard/provider');
    } else {
      router.push('/dashboard/parent');
    }
  };

  return (
    <>
      <Header />
      <div className="w-narrow" style={{ padding: '60px 0 80px', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>Welcome back</h1>
          <p style={{ color: 'var(--text-body)' }}>Log in to your CarePoly account</p>
        </div>

        <div style={{ background: '#fff', borderRadius: 32, padding: 40, border: '1px solid var(--border)' }}>
          <div className="demo-badge" style={{ marginBottom: 20 }}>Demo mode — any credentials will work</div>

          <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'var(--bg)', borderRadius: 12, padding: 4 }}>
            {[['login', 'Log In'], ['signup', 'Sign Up']].map(([v, l]) => (
              <button key={v} onClick={() => setTab(v)} style={{ flex: 1, padding: '10px 0', borderRadius: 10, border: 'none', background: tab === v ? '#fff' : 'transparent', fontWeight: tab === v ? 600 : 500, fontSize: 14, cursor: 'pointer', color: 'var(--text)', boxShadow: tab === v ? '0 1px 3px rgba(0,0,0,0.08)' : 'none' }}>{l}</button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
            {[['parent', 'Parent'], ['provider', 'Provider'], ['admin', 'Admin']].map(([v, l]) => (
              <button key={v} onClick={() => setRole(v)} style={{ flex: 1, padding: '10px 0', borderRadius: 999, border: `1.5px solid ${role === v ? 'var(--coral)' : 'var(--border)'}`, background: role === v ? 'rgba(196,88,60,0.08)' : '#fff', fontWeight: role === v ? 600 : 500, fontSize: 13, cursor: 'pointer', color: role === v ? 'var(--coral-text)' : 'var(--text-body)' }}>{l}</button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {tab === 'signup' && (
              <div className="form-group">
                <label className="form-label">Full name</label>
                <input className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" />
            </div>
            <button type="submit" className="btn btn-coral" style={{ width: '100%', marginTop: 8 }}>
              {tab === 'login' ? 'Log In' : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
            {tab === 'login' ? (
              <>Don&apos;t have an account? <button onClick={() => setTab('signup')} style={{ color: 'var(--coral-text)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Sign up</button></>
            ) : (
              <>Already have an account? <button onClick={() => setTab('login')} style={{ color: 'var(--coral-text)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Log in</button></>
            )}
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
}
