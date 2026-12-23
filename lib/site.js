// The site's public address. Set NEXT_PUBLIC_SITE_URL in Vercel once the
// custom domain works (e.g. https://www.carepoly.com); no code change needed.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://carepoly.vercel.app').replace(/\/$/, '');
