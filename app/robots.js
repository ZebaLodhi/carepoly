export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/dashboard/', '/api/', '/login'],
      },
    ],
    sitemap: 'https://carepoly.vercel.app/sitemap.xml',
  };
}
