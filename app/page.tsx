import PropertyCard from '@/components/PropertyCard';
import HeroSlider from '@/components/HeroSlider';
import LuxuryCTA from '@/components/LuxuryCTA';
import { styles } from '@/lib/constants';
import {
  Building2,
  MapPin,
  Wrench,
  Heart,
  BadgeCheck,
  MessageCircle,
} from 'lucide-react';
import { listPropertiesResult } from '@/lib/properties';
import MaineMap from '@/components/MaineMap';
import Link from 'next/link';
import { createMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';
import { toMapMarkers } from '@/lib/map-markers';
import { getLocationMarkets, marketPath } from '@/content/markets';
import { CREDIT_POLICY, MANAGEMENT_POLICY, PET_POLICY } from '@/content/policies';

// Published inventory changes reach the page within five minutes instead of
// forcing an uncached database read on every single request.
export const revalidate = 300;

export const metadata: Metadata = createMetadata({
  title: 'Apartments for Rent in Central Maine',
  description:
    'Owner-managed apartments for rent across central Maine \u2014 Howland, Pittsfield, Dexter and Dover-Foxcroft. Current availability, rent and online applications.',
  url: '/',
});

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div>
      <h2 className={`${styles.h2} text-2xl`}>{title}</h2>
      <div className="section-divider" aria-hidden="true">
        <span className="section-divider__diamond" />
      </div>
      {description && (
        <p className={`mt-3 max-w-2xl text-sm ${styles.muted}`}>{description}</p>
      )}
    </div>
  );
}

export default async function HomePage() {
  const { properties, ok: listingsOk } = await listPropertiesResult();
  return (
    <div className="space-y-20 pb-8">
      <HeroSlider
        images={[
          '/images/hero/howland-front.jpeg',
          '/images/hero/pittsfield-front.jpeg',
          '/images/hero/dexter-front.jpeg',
        ]}
        headline="Apartments for Rent in Central Maine"
        subtext="Strength in Every Address. Owner-managed apartments in Howland, Pittsfield, Dexter and Dover-Foxcroft — with current availability and online applications."
      />

      <section className={styles.container}>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            {
              icon: Heart,
              title: PET_POLICY.headline,
              copy: PET_POLICY.short,
            },
            {
              icon: BadgeCheck,
              title: CREDIT_POLICY.headline,
              copy: CREDIT_POLICY.short,
            },
            {
              icon: MessageCircle,
              title: MANAGEMENT_POLICY.headline,
              copy: MANAGEMENT_POLICY.short,
            },
          ].map(({ icon: Icon, title, copy }) => (
            <div
              key={title}
              className={`${styles.card} ${styles.cardPad} h-full text-center`}
            >
              <div className="flex justify-center">
                <span className={styles.iconCircle}>
                  <Icon className="h-6 w-6" />
                </span>
              </div>
              <h3 className={`mt-4 ${styles.h3}`}>{title}</h3>
              <p className={`mt-2 text-sm ${styles.muted}`}>{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${styles.container} space-y-8`}>
        <SectionHeading
          title="Why Choose Us"
          description="We pair modern amenities with attentive service so residents feel at home from day one."
        />
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            {
              icon: Building2,
              title: 'Modern, Managed Apartments',
              copy: 'Renovated interiors and thoughtful upgrades across every building.',
            },
            {
              icon: Wrench,
              title: 'Responsive Maintenance',
              copy: 'Dedicated team keeps everything running smoothly with quick turnarounds.',
            },
            {
              icon: MapPin,
              title: 'Prime Locations Across Maine',
              copy: 'Well-situated communities close to major employers and amenities.',
            },
          ].map(({ icon: Icon, title, copy }) => (
            <div
              key={title}
              className={`${styles.card} ${styles.cardPad} h-full text-center sm:text-left`}
            >
              <div className="flex justify-center sm:justify-start">
                <span className={styles.iconCircle}>
                  <Icon className="h-6 w-6" />
                </span>
              </div>
              <h3 className={`mt-4 ${styles.h3}`}>{title}</h3>
              <p className={`mt-2 text-sm ${styles.muted}`}>{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.container}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading title="Featured Properties" />
          <LuxuryCTA
            href="/properties"
            label="Explore Properties"
            size="sm"
            showOrnaments={false}
            className="shrink-0 sm:mb-1"
          />
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.length === 0 ? (
            <div className={`${styles.card} ${styles.cardPad} text-sm ${styles.muted}`}>
              {listingsOk
                ? 'New listings will appear here soon. Check back shortly.'
                : 'We could not load current listings just now. Please try again shortly, or call 207-947-1999 and we will tell you what is open.'}
            </div>
          ) : (
            properties.map((p) => <PropertyCard key={p.id} p={p} />)
          )}
        </div>
      </section>

      <section className={`${styles.container} space-y-6`}>
        <SectionHeading
          title="Browse by Location"
          description="Every town we rent in, as plain links — no map required."
        />
        <ul className="flex flex-wrap gap-3">
          <li>
            <Link
              href="/apartments/maine"
              className="inline-block rounded-full border border-[rgba(201,162,39,0.25)] px-4 py-2 text-sm text-[#d0d0d0] transition hover:border-[rgba(201,162,39,0.5)] hover:text-[#e5c878]"
            >
              All Maine apartments
            </Link>
          </li>
          {getLocationMarkets().map((market) => (
            <li key={market.slug}>
              <Link
                href={marketPath(market)}
                className="inline-block rounded-full border border-[rgba(201,162,39,0.25)] px-4 py-2 text-sm text-[#d0d0d0] transition hover:border-[rgba(201,162,39,0.5)] hover:text-[#e5c878]"
              >
                {market.kind === 'nearby'
                  ? `Apartments near ${market.town}`
                  : `Apartments in ${market.town}`}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${styles.container}`}>
        <SectionHeading
          title="Our Locations in Maine"
          description="Interactive map — click pins to open the property listing."
        />
        <div className={`${styles.card} mt-6 overflow-hidden p-2 sm:p-3`}>
          <MaineMap markers={toMapMarkers(properties)} />
        </div>
      </section>
    </div>
  );
}
