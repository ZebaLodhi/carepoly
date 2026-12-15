import { ImageResponse } from 'next/og';

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F7F3EC',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32 }}>
          <svg width="72" height="72" viewBox="0 0 48 48">
            <path d="M24 43C10 39 5 24 8 8c14 3 19 18 16 35z" fill="#81B29A" />
            <path d="M24 43c14-4 19-19 16-35-14 3-19 18-16 35z" fill="#E07A5F" fillOpacity="0.92" />
          </svg>
          <span style={{ fontSize: 64, fontWeight: 700, color: '#1A1A1A' }}>CarePoly</span>
        </div>
        <div
          style={{
            fontSize: 32,
            color: '#555',
            textAlign: 'center',
            maxWidth: 800,
            lineHeight: 1.4,
          }}
        >
          Free childcare referral service for families in
        </div>
        <div
          style={{
            fontSize: 32,
            color: '#C4583C',
            fontWeight: 600,
            textAlign: 'center',
            marginTop: 8,
          }}
        >
          Northern Virginia, Maryland &amp; Washington, DC
        </div>
        <div
          style={{
            display: 'flex',
            gap: 32,
            marginTop: 48,
            fontSize: 22,
            color: '#777',
          }}
        >
          <span>A real person, not a list</span>
          <span>·</span>
          <span>Free for families</span>
          <span>·</span>
          <span>Licensed providers only</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
