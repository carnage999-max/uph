import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/metadata';

/**
 * robots.txt
 *
 * Note: robots.txt is not an access control. Admin routes are protected by
 * authentication; they are listed here only to keep them out of the crawl
 * budget. /api/og stays crawlable because social and search previews fetch it.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api/admin/',
          '/api/apply',
          '/api/contact',
          '/api/maintenance',
          '/api/external/',
          '/api/debug',
        ],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
