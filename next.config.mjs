/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Daycares are no longer listed publicly; send old links to the request form.
  async redirects() {
    return [
      { source: '/search', destination: '/find-childcare', permanent: false },
      { source: '/providers/:slug', destination: '/find-childcare', permanent: false },
    ];
  },
  experimental: {
    serverActions: {
      // Daycare photo uploads: up to 4 MB per photo plus form overhead.
      // Keep below Vercel's 4.5 MB request limit for functions.
      bodySizeLimit: '4.4mb',
    },
  },
};

export default nextConfig;
