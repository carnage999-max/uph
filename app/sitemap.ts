import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/metadata';
import { listPropertiesResult } from '@/lib/properties';
import { getPublishedMarkets, marketPath } from '@/content/markets';

/**
 * sitemap.xml
 *
 * Contains canonical, indexable, 200-returning URLs only: no admin routes, no
 * redirects, no noindex pages, no query-string variants.
 *
 * `lastModified` tracks real content change (property `updatedAt`), not the
 * deployment time, so repeated deploys do not churn the whole file.
 */
/**
 * Rendered per request rather than at build time. Two reasons:
 *  - a database blip during a deploy can no longer bake an empty sitemap, nor
 *    fail the whole build;
 *  - if the database is down when a crawler asks, the throw below returns 5xx,
 *    which tells Google to keep the sitemap it already has and come back.
 * Crawlers fetch this a handful of times a day, so the query cost is trivial.
 */
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteConfig.url;
  const { properties, ok } = await listPropertiesResult();

  // A sitemap missing every listing is worse than a stale one: it tells Search
  // Console the catalog shrank to nothing. Fail loudly instead of publishing it.
  if (!ok){
    throw new Error('sitemap: database unavailable, refusing to publish a sitemap without listings');
  }

  const newestPropertyChange = properties.reduce<Date | undefined>((latest, property) => {
    if (!property.updatedAt) return latest;
    const updated = new Date(property.updatedAt);
    if (Number.isNaN(updated.getTime())) return latest;
    return !latest || updated > latest ? updated : latest;
  }, undefined);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${origin}/`, changeFrequency: 'daily', priority: 1, lastModified: newestPropertyChange },
    { url: `${origin}/properties`, changeFrequency: 'daily', priority: 0.9, lastModified: newestPropertyChange },
    { url: `${origin}/apply`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${origin}/about`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${origin}/contact`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${origin}/maintenance`, changeFrequency: 'yearly', priority: 0.4 },
  ];

  const marketRoutes: MetadataRoute.Sitemap = getPublishedMarkets().map((market) => ({
    url: `${origin}${marketPath(market)}`,
    changeFrequency: 'daily',
    priority: market.kind === 'state' ? 0.9 : 0.7,
    lastModified: newestPropertyChange,
  }));

  const propertyRoutes: MetadataRoute.Sitemap = properties.map((property) => ({
    url: `${origin}/properties/${property.slug}`,
    changeFrequency: 'daily',
    priority: 0.8,
    lastModified: property.updatedAt ? new Date(property.updatedAt) : undefined,
  }));

  return [...staticRoutes, ...marketRoutes, ...propertyRoutes];
}
