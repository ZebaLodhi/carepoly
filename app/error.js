'use client';

export default function Error({ error, reset }) {
  return (
    <main style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, padding: '80px 24px', textAlign: 'center' }}>
      <h1 style={{ fontSize: 32, fontWeight: 700 }}>Something went wrong</h1>
      <p style={{ fontSize: 17, color: 'var(--text-body)', maxWidth: 480 }}>We encountered an unexpected error. Please try again.</p>
      <button onClick={() => reset()} className="btn btn-coral" style={{ marginTop: 16 }}>Try Again</button>
    </main>
  );
}
