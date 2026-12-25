import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { MapPin, Clock, Route as RouteIcon, Building2, Car } from 'lucide-react';

import PropertyCard from '@/components/PropertyCard';
import MaineMap from '@/components/MaineMap';
import StructuredData from '@/components/StructuredData';
import LuxuryCTA from '@/components/LuxuryCTA';
import { styles } from '@/lib/constants';
import { createMetadata } from '@/lib/metadata';
import { getMarketBySlug, getPublishedMarkets, getLocationMarkets, marketPath } from '@/content/markets';
import { MARKET_FAQ } from '@/content/policies';
import { getMarketInventory } from '@/lib/market-inventory';
import { toMapMarkers } from '@/lib/map-markers';

// Inventory changes are published within five minutes rather than on every
// request, so market pages are cacheable without going stale.
export const revalidate = 300;

export function generateStaticParams() {
  return getPublishedMarkets().map((market) => ({ market: market.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ market: string }>;
}): Promise<Metadata> {
  const { market: slug } = await params;
  const market = getMarketBySlug(slug);
  if (!market) {
    return createMetadata({ title: 'Market not found', noIndex: true });
  }
  return createMetadata({
    title: market.title,
    description: market.description,
    url: marketPath(market),
  });
}

function SectionHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <h2 className={`${styles.h2} text-2xl`}>{title}</h2>
      <div className="section-divider" aria-hidden="true">
        <span className="section-divider__diamond" />
      </div>
      {description ? <p className={`mt-3 max-w-2xl text-sm ${styles.muted}`}>{description}</p> : null}
    </div>
  );
}

export default async function MarketPage({ params }: { params: Promise<{ market: string }> }) {
  const { market: slug } = await params;
  const market = getMarketBySlug(slug);
  if (!market) return notFound();

  const inventory = await getMarketInventory(market);
  const isNearby = market.kind === 'nearby';
  const markers = toMapMarkers(inventory.all);
  const routes = isNearby
    ? market.nearbyDistances
        .map((fact) => {
          const target = inventory.nearby.find(
            (property) => property.city.trim().toLowerCase() === fact.toCity.trim().toLowerCase(),
          );
          if (!target) return null;
          return { toId: target.slug, miles: fact.miles, driveMinutes: fact.driveMinutes };
        })
        .filter((route): route is NonNullable<typeof route> => route !== null)
    : [];

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    ...(market.slug === 'maine'
      ? []
      : [{ name: 'Maine Apartments', path: '/apartments/maine' }]),
    { name: market.town ?? 'Maine', path: marketPath(market) },
  ];

  const siblings = getLocationMarkets().filter((other) => other.slug !== market.slug);

  return (
    <div className="space-y-16 pb-8">
      <StructuredData type="breadcrumb" items={breadcrumbs} />
      <StructuredData type="faq" items={MARKET_FAQ} />

      <section className={`${styles.container} pt-10`}>
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className={`flex flex-wrap items-center gap-2 text-xs ${styles.muted}`}>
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

        <p className={styles.sectionLabel}>
          {isNearby ? 'Nearby market' : market.kind === 'state' ? 'Statewide' : 'Local market'}
        </p>
        <h1 className={`${styles.h1} mt-3`}>{market.h1}</h1>
        <p className={`mt-5 max-w-3xl text-base leading-relaxed ${styles.muted}`}>{market.intro}</p>

        {isNearby ? (
          <div className="mt-6 max-w-3xl rounded-2xl border border-[rgba(201,162,39,0.25)] bg-[#141414] p-5 text-sm text-[#d0d0d0]">
            <p>
              <strong className="text-[#e8e8e8]">To be clear:</strong> Atlas Properties owns no
              apartments in {market.town}. Everything listed on this page is in another town, with
              the real driving distance shown.
            </p>
          </div>
        ) : null}

        <div className="mt-8">
          <LuxuryCTA
            href={inventory.hasAnythingAvailable ? '/apply' : '/apply'}
            label={inventory.hasAnythingAvailable ? 'Apply for a unit' : 'Join the waitlist'}
          />
        </div>
      </section>

      {/* Verified travel facts. Nearby pages only. */}
      {isNearby && market.nearbyDistances.length > 0 ? (
        <section className={`${styles.container} space-y-6`}>
          <SectionHeading
            title={`Distance from ${market.town}`}
            description="Driving distance and time measured along real roads, from the town centre to the building door."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {market.nearbyDistances.map((fact) => (
              <div key={fact.toLabel} className={`${styles.card} ${styles.cardPad} space-y-3`}>
                <div className="flex items-start gap-2 text-[#e8e8e8]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c9a227]" />
                  <span className="text-sm font-semibold">{fact.toLabel}</span>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-[#d0d0d0]">
                  <span className="inline-flex items-center gap-1.5">
                    <RouteIcon className="h-4 w-4 text-[#c9a227]" />
                    {fact.miles} miles
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#c9a227]" />
                    {fact.driveMinutes} min drive
                  </span>
                </div>
                <p className="text-xs text-[#6b7280]">
                  Source: {fact.source}. Checked {fact.verifiedOn}. Driving distance only — this is
                  not a walking route.
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Map */}
      {markers.length > 0 && market.center ? (
        <section className={`${styles.container} space-y-6`}>
          <SectionHeading
            title={isNearby ? `${market.town} and the nearest Atlas buildings` : 'Where these buildings are'}
          />
          <MaineMap
            markers={markers}
            center={[market.center.lat, market.center.lng]}
            zoom={market.kind === 'state' ? 7 : isNearby ? 10 : 13}
            height={440}
            origin={
              isNearby && market.center
                ? { lat: market.center.lat, lng: market.center.lng, label: `${market.town}, ME` }
                : undefined
            }
            routes={routes}
          />
        </section>
      ) : null}

      {/* Inventory */}
      <section className={`${styles.container} space-y-6`}>
        <SectionHeading
          title={isNearby ? `Closest Atlas apartments to ${market.town}` : 'Buildings and availability'}
          description={
            inventory.all.length > 0
              ? 'Status and rent come from our own management records. A building marked under construction or renovation cannot be moved into yet.'
              : undefined
          }
        />

        {inventory.all.length === 0 ? (
          <div className={`${styles.card} ${styles.cardPad} max-w-2xl space-y-4`}>
            <div className="flex items-center gap-2 text-[#e8e8e8]">
              <Building2 className="h-5 w-5 text-[#c9a227]" />
              <span className="font-semibold">
                {inventory.ok ? 'Nothing listed here right now' : 'Listings are temporarily unavailable'}
              </span>
            </div>
            <p className={`text-sm ${styles.muted}`}>
              {inventory.ok
                ? 'We have no published listings for this area at the moment. Join the waitlist and we will contact you when something opens.'
                : 'We could not load current listings just now. Please try again shortly, or call us and we will tell you what is open.'}
            </p>
            <LuxuryCTA href="/apply" label="Join the waitlist" size="sm" />
          </div>
        ) : (
          <div className={styles.grid3}>
            {inventory.all.map((property) => (
              <PropertyCard key={property.id} p={property} />
            ))}
          </div>
        )}
      </section>

      {/* Driving times renters actually ask about. Measured, not estimated. */}
      {market.drivingTimes.length > 0 ? (
        <section className={`${styles.container} space-y-6`}>
          <SectionHeading
            title="Getting around"
            description="Driving distance and time along real roads, from the town centre."
          />
          <div className="max-w-3xl overflow-hidden rounded-2xl border border-[rgba(201,162,39,0.18)]">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">
                Driving distances and times from {market.town}, Maine
              </caption>
              <thead>
                <tr className="bg-white/5 text-[#e8e8e8]">
                  <th scope="col" className="px-4 py-3 font-semibold">Destination</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Distance</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Drive time</th>
                </tr>
              </thead>
              <tbody>
                {market.drivingTimes.map((fact) => (
                  <tr key={fact.toLabel} className="border-t border-white/8">
                    <th scope="row" className="px-4 py-3 font-medium text-[#d0d0d0]">
                      <span className="inline-flex items-center gap-2">
                        <Car className="h-4 w-4 shrink-0 text-[#c9a227]" aria-hidden="true" />
                        {fact.toLabel}
                      </span>
                    </th>
                    <td className="px-4 py-3 text-[#b0b0b0]">{fact.miles} mi</td>
                    <td className="px-4 py-3 text-[#b0b0b0]">{fact.driveMinutes} min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="max-w-3xl text-xs text-[#6b7280]">
            Measured on {market.drivingTimes[0].source}, checked{' '}
            {market.drivingTimes[0].verifiedOn}. Driving routes only — these are not walking
            distances, and winter conditions are not accounted for.
          </p>
        </section>
      ) : null}

      {/* Verified local context. Every claim carries the source it came from. */}
      {market.localGuide.length > 0 ? (
        <section className={`${styles.container} space-y-6`}>
          <SectionHeading
            title={`About ${market.town}`}
            description="Local facts with the source we checked them against, so you can verify any of it yourself."
          />
          <div className="grid gap-6 sm:grid-cols-2">
            {market.localGuide.map((entry) => (
              <div key={entry.heading} className={`${styles.card} ${styles.cardPad} flex flex-col`}>
                <h3 className={styles.h3}>{entry.heading}</h3>
                <p className={`mt-2 flex-1 text-sm leading-relaxed ${styles.muted}`}>{entry.body}</p>
                <p className="mt-4 border-t border-white/8 pt-3 text-xs text-[#6b7280]">
                  Source:{' '}
                  {entry.sourceUrl ? (
                    <a
                      href={entry.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 transition hover:text-[#e5c878]"
                    >
                      {entry.source}
                    </a>
                  ) : (
                    entry.source
                  )}
                  . Checked {entry.verifiedOn}.
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* FAQ */}
      <section className={`${styles.container} space-y-6`}>
        <SectionHeading title="Common questions" />
        <div className="max-w-3xl space-y-3">
          {MARKET_FAQ.map((item) => (
            <details key={item.question} className={`${styles.card} group px-5 py-4`}>
              <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold text-[#e8e8e8] marker:content-['']">
                {item.question}
                <span
                  aria-hidden="true"
                  className="shrink-0 text-[#c9a227] transition-transform duration-200 group-open:rotate-180"
                >
                  ▾
                </span>
              </summary>
              <p className={`mt-3 text-sm leading-relaxed ${styles.muted}`}>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Crawlable sibling links. Keeps every market reachable from every other. */}
      <section className={`${styles.container} space-y-6`}>
        <SectionHeading title="Other Maine markets" />
        <ul className="flex flex-wrap gap-3">
          <li>
            <Link
              href="/apartments/maine"
              className="inline-block rounded-full border border-[rgba(201,162,39,0.25)] px-4 py-2 text-sm text-[#d0d0d0] transition hover:border-[rgba(201,162,39,0.5)] hover:text-[#e5c878]"
            >
              All Maine apartments
            </Link>
          </li>
          {siblings.map((other) => (
            <li key={other.slug}>
              <Link
                href={marketPath(other)}
                className="inline-block rounded-full border border-[rgba(201,162,39,0.25)] px-4 py-2 text-sm text-[#d0d0d0] transition hover:border-[rgba(201,162,39,0.5)] hover:text-[#e5c878]"
              >
                {other.kind === 'nearby' ? `Near ${other.town}` : other.town}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
