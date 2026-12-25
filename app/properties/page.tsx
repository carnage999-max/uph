import PropertyCard from '@/components/PropertyCard';
import HeroSlider from '@/components/HeroSlider';
import { styles } from '@/lib/constants';
import { listPropertiesResult } from '@/lib/properties';
import { createMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';

// Listing data is cached for five minutes so the catalog is not a database
// read on every crawl hit. Admin edits appear within that window.
export const revalidate = 300;

export const metadata: Metadata = createMetadata({
  title: 'Properties',
  description: 'Browse available rental homes and apartments across Maine. Pet-friendly properties with flexible credit options and responsive management.',
  url: '/properties',
});

export default async function PropertiesPage(){
  const { properties, ok: listingsOk } = await listPropertiesResult();
  return (
    <div className="space-y-12">
      <HeroSlider images={[]} headline="Our Properties" subtext="Browse available homes, units, and neighborhoods." />
      <div className={`${styles.container} grid gap-6 sm:grid-cols-2 lg:grid-cols-3`}>
        {properties.length === 0 ? (
          <div className={`${styles.card} ${styles.cardPad} text-sm ${styles.muted}`}>
            {listingsOk
              ? 'No properties are published right now. Join the waitlist and we will contact you when something opens.'
              : 'We could not load current listings just now. Please try again shortly, or call 207-947-1999 and we will tell you what is open.'}
          </div>
        ) : (
          properties.map(p => (<PropertyCard key={p.id} p={p} />))
        )}
      </div>
    </div>
  );
}
