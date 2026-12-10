import type { MetadataRoute } from 'next';

const BASE_URL = 'https://peptiq.org';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Keep transactional / account funnels out of the index.
      disallow: [
        '/cart',
        '/checkout',
        '/order/',
        '/login',
        '/register',
        '/forgot-password',
        // Only ever reached from an emailed one-hour token; the page sets its
        // own `noindex` too, which this cannot do (forgot-password is a client
        // component, so it can't export metadata).
        '/reset-password',
      ],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
