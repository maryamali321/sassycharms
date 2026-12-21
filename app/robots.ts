import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site-url';

const SITE_URL = getSiteUrl();

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/studio-access-x7p9', '/api', '/cart', '/checkout', '/order-success'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
