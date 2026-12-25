import { notFound } from 'next/navigation';
import { getPropertyBySlug, listPropertiesResult } from '@/lib/properties';
import PropertyDetailClient from './PropertyDetailClient';
import StructuredData from '@/components/StructuredData';
import { createMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';
import { getPropertyRentLabel } from '@/lib/property-display';
import { getPublishedMarkets, marketPath } from '@/content/markets';
import Link from 'next/link';

export const revalidate = 300;

/**
 * Prerender every known listing. If the database is unreachable at build time
 * this returns nothing and the pages fall back to on-demand rendering, so a
 * build never fails over it.
 */
export async function generateStaticParams(){
  const { properties, ok } = await listPropertiesResult();
  if (!ok) return [];
  return properties.map((property)=> ({ slug: property.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  
  if (!property) {
    return createMetadata({
      title: 'Property Not Found',
      noIndex: true,
    });
  }

  const rentLabel = getPropertyRentLabel(property);
  const rentRange = rentLabel === 'Contact for pricing' ? '' : rentLabel;

  const description = `${property.name} in ${property.city}, Maine. ${property.description.slice(0, 150)}... ${rentRange}`;

  // Generate dynamic OG image URL with property details
  const ogImageUrl = `/api/og?title=${encodeURIComponent(property.name)}&location=${encodeURIComponent(`${property.city}, Maine`)}&rent=${encodeURIComponent(rentRange)}&image=${encodeURIComponent(property.heroImageUrl)}`;

  return createMetadata({
    title: property.name,
    description,
    image: ogImageUrl,
    url: `/properties/${property.slug}`,
  });
}

export default async function PropertyDetailPage({ params }: { params: Promise<{ slug: string }> }){
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) return notFound();

  // Link the listing back up to its town hub so no property page is an orphan
  // and the hub > town > property hierarchy is crawlable in both directions.
  const market = getPublishedMarkets().find(
    (candidate) =>
      candidate.kind === 'town' &&
      candidate.matchCities.some(
        (city) => city.trim().toLowerCase() === (property.city ?? '').trim().toLowerCase(),
      ),
  );

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Maine Apartments', path: '/apartments/maine' },
    ...(market ? [{ name: market.town as string, path: marketPath(market) }] : []),
    { name: property.name, path: `/properties/${property.slug}` },
  ];

  return (
    <>
      <StructuredData type="property" property={property} />
      <StructuredData type="breadcrumb" items={breadcrumbs} />
      <nav aria-label="Breadcrumb" className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <ol className="flex flex-wrap items-center gap-2 text-xs text-[#9ca3af]">
          {breadcrumbs.map((crumb, index) => (
            <li key={crumb.path} className="flex items-center gap-2">
              {index > 0 ? <span aria-hidden="true">/</span> : null}
              {index === breadcrumbs.length - 1 ? (
                <span aria-current="page" className="text-[#c9a227]">{crumb.name}</span>
              ) : (
                <Link href={crumb.path} className="hover:text-[#e5c878]">{crumb.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <PropertyDetailClient property={property} />
    </>
  );
}
