import type { Property } from '@/lib/types';
import { siteConfig } from '@/lib/metadata';
import { getPropertyRentRange, isPropertyAvailable } from '@/lib/property-display';

interface OrganizationSchemaProps {
  type: 'organization';
}

interface PropertySchemaProps {
  type: 'property';
  property: Property;
}

interface BreadcrumbSchemaProps {
  type: 'breadcrumb';
  items: Array<{ name: string; path: string }>;
}

interface FaqSchemaProps {
  type: 'faq';
  items: Array<{ question: string; answer: string }>;
}

type StructuredDataProps =
  | OrganizationSchemaProps
  | PropertySchemaProps
  | BreadcrumbSchemaProps
  | FaqSchemaProps;

/**
 * JSON-LD is injected as raw HTML, so `<` must never survive into the script
 * body: a `</script>` inside any database string would otherwise close the tag.
 */
function serialize(schema: Record<string, unknown>): string {
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}

function buildOrganization(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    // Atlas Properties owns and manages its own buildings rather than acting
    // as an agent for third-party sellers, so Organization is the accurate
    // type. RealEstateAgent would overstate the business.
    '@type': 'Organization',
    '@id': `${siteConfig.url}/#organization`,
    name: 'Atlas Properties',
    legalName: 'Atlas Properties',
    description: siteConfig.description,
    url: siteConfig.url,
    logo: {
      '@type': 'ImageObject',
      url: `${siteConfig.url}/logo/atlas.png`,
    },
    areaServed: {
      '@type': 'State',
      name: 'Maine',
    },
    // Mailing address only. This is a PO box, not a walk-in office, and is
    // marked as such so it is never read as a visitable location.
    address: {
      '@type': 'PostalAddress',
      postOfficeBoxNumber: 'PO Box 52',
      addressLocality: 'Detroit',
      addressRegion: 'ME',
      postalCode: '04929',
      addressCountry: 'US',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+1-207-947-1999',
      contactType: 'customer service',
      email: 'info@atlasproperties.net',
      areaServed: 'US-ME',
      availableLanguage: 'English',
    },
    // sameAs is intentionally omitted until verified profile URLs exist.
    // A generic https://www.instagram.com link is worse than no link.
  };
}

function buildProperty(property: Property): Record<string, unknown> {
  const { min: rentMin, max: rentMax } = getPropertyRentRange(property);
  const available = isPropertyAvailable(property);
  const url = `${siteConfig.url}/properties/${property.slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': property.hasUnits ? 'ApartmentComplex' : 'Apartment',
    '@id': `${url}#listing`,
    name: property.name,
    description: property.description,
    url,
    address: {
      '@type': 'PostalAddress',
      streetAddress: property.address,
      addressLocality: property.city,
      addressRegion: property.state,
      postalCode: property.zip,
      addressCountry: 'US',
    },
    ...(property.latitude != null && property.longitude != null
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: property.latitude,
            longitude: property.longitude,
          },
        }
      : {}),
    ...(property.heroImageUrl ? { image: property.heroImageUrl } : {}),
    ...(property.gallery.length
      ? { photo: property.gallery.map((url) => ({ '@type': 'ImageObject', url })) }
      : {}),
    // An Offer is emitted only when a unit is genuinely rentable AND a price is
    // known. A waitlist, a renovation or an unknown rent produces no Offer —
    // a phantom offer is a structured-data violation, not a marketing choice.
    ...(available && rentMin != null
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            price: rentMin,
            availability: 'https://schema.org/InStock',
            businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut',
            url,
            ...(rentMax != null && rentMax !== rentMin
              ? {
                  priceSpecification: {
                    '@type': 'UnitPriceSpecification',
                    minPrice: rentMin,
                    maxPrice: rentMax,
                    priceCurrency: 'USD',
                    unitCode: 'MON',
                  },
                }
              : {}),
          },
        }
      : {}),
    ...(property.amenities.length
      ? {
          amenityFeature: property.amenities.map((amenity) => ({
            '@type': 'LocationFeatureSpecification',
            name: amenity,
            value: true,
          })),
        }
      : {}),
    ...(property.hasUnits
      ? { numberOfAccommodationUnits: property.units.filter((unit) => !unit.isHidden).length }
      : {}),
    landlord: { '@id': `${siteConfig.url}/#organization` },
  };
}

function buildBreadcrumb(items: Array<{ name: string; path: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteConfig.url}${item.path}`,
    })),
  };
}

function buildFaq(items: Array<{ question: string; answer: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export default function StructuredData(props: StructuredDataProps) {
  let schema: Record<string, unknown>;

  if (props.type === 'organization') {
    schema = buildOrganization();
  } else if (props.type === 'property') {
    schema = buildProperty(props.property);
  } else if (props.type === 'breadcrumb') {
    schema = buildBreadcrumb(props.items);
  } else {
    schema = buildFaq(props.items);
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialize(schema) }}
    />
  );
}
