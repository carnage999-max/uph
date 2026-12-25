/**
 * Geographic market definitions for /apartments/<slug>.
 *
 * This file is the editorial source of truth for which market pages exist and
 * what they are allowed to claim. Inventory itself is never hardcoded here — it
 * is read live from the database and matched to a market by city name.
 *
 * Rules enforced by this model (Atlas SEO Engineering Spec, sections 3 and 5):
 *  - A market page is published only when `published` is true.
 *  - A `nearby` market is a town where Atlas owns NOTHING. Its H1 must read
 *    "Apartments Near <Town>, Maine" and every distance shown must come from
 *    `nearbyDistances`, which carries its own source and verification date.
 *  - `localGuide` ships empty. Add entries only with verified local facts.
 *    Empty sections are not rendered rather than filled with generic copy.
 */

export type MarketKind = 'state' | 'town' | 'nearby';

export type DistanceFact = {
  /** City of the Atlas property this distance is measured to. */
  toCity: string;
  /** Human label for the destination, e.g. "6 Main St, Howland". */
  toLabel: string;
  miles: number;
  driveMinutes: number;
  /** Where the figure came from. Shown to the user. */
  source: string;
  /** ISO date the figure was last checked. Shown to the user. */
  verifiedOn: string;
};

export type Market = {
  slug: string;
  kind: MarketKind;
  published: boolean;
  /** Town name, or null for the statewide hub. */
  town: string | null;
  state: 'ME';
  h1: string;
  title: string;
  description: string;
  /** Lead paragraph. Must not state prices or counts — those render from inventory. */
  intro: string;
  /**
   * Database `city` values whose properties belong to this market.
   * Empty for `nearby` markets: Atlas owns nothing there.
   */
  matchCities: string[];
  /** Verified travel facts. Only used by `nearby` markets. */
  nearbyDistances: DistanceFact[];
  /** Map centre. */
  center: { lat: number; lng: number } | null;
  /** Verified local context. Ships empty; see file header. */
  localGuide: Array<{ heading: string; body: string }>;
};

const OSRM_SOURCE = 'OpenStreetMap driving route (OSRM), town centre to property';

export const MARKETS: Market[] = [
  {
    slug: 'maine',
    kind: 'state',
    published: true,
    town: null,
    state: 'ME',
    h1: 'Apartments for Rent in Maine',
    title: 'Apartments for Rent in Maine',
    description:
      'Current Atlas Properties apartment availability across central Maine, with rent, bedroom counts and status for every building we manage.',
    intro:
      'Atlas Properties owns and manages apartment buildings across central Maine. Everything below is our own inventory — no listing aggregation, no referral fees. Status and rent come straight from our management records.',
    matchCities: [],
    nearbyDistances: [],
    center: { lat: 45.0, lng: -69.0 },
    localGuide: [],
  },
  {
    slug: 'howland-maine',
    kind: 'town',
    published: true,
    town: 'Howland',
    state: 'ME',
    h1: 'Apartments for Rent in Howland, ME',
    title: 'Apartments for Rent in Howland, ME',
    description:
      'Atlas Properties apartments in Howland, Maine. View current availability, rent and application options for 6 Main Street.',
    intro:
      'Atlas Properties manages apartments on Main Street in Howland, Penobscot County. Check the listing below for current availability, rent and how to apply or join the waitlist.',
    matchCities: ['Howland'],
    nearbyDistances: [],
    center: { lat: 45.241585, lng: -68.657025 },
    localGuide: [],
  },
  {
    slug: 'pittsfield-maine',
    kind: 'town',
    published: true,
    town: 'Pittsfield',
    state: 'ME',
    h1: 'Apartments for Rent in Pittsfield, ME',
    title: 'Apartments for Rent in Pittsfield, ME',
    description:
      'Atlas Properties apartments in Pittsfield, Maine. Current status, rent and waitlist options for our Somerset Avenue and Main Street buildings.',
    intro:
      'Atlas Properties owns two buildings in Pittsfield, Somerset County. The status of each is shown below — buildings under construction or renovation are marked as such and are not available to move into yet.',
    matchCities: ['Pittsfield'],
    nearbyDistances: [],
    center: { lat: 44.7826, lng: -69.3839 },
    localGuide: [],
  },
  {
    slug: 'dexter-maine',
    kind: 'town',
    published: true,
    town: 'Dexter',
    state: 'ME',
    h1: 'Apartments for Rent in Dexter, ME',
    title: 'Apartments for Rent in Dexter, ME',
    description:
      'Atlas Properties apartments in Dexter, Maine. Current availability, rent and waitlist options for 49 Mill Street.',
    intro:
      'Atlas Properties manages apartments on Mill Street in Dexter, Penobscot County. If nothing is open right now you can join the waitlist and we will contact you when a unit is ready.',
    matchCities: ['Dexter'],
    nearbyDistances: [],
    center: { lat: 45.0234, lng: -69.2916 },
    localGuide: [],
  },
  {
    slug: 'dover-foxcroft-maine',
    kind: 'town',
    published: true,
    town: 'Dover-Foxcroft',
    state: 'ME',
    h1: 'Apartments for Rent in Dover-Foxcroft, ME',
    title: 'Apartments for Rent in Dover-Foxcroft, ME',
    description:
      'Atlas Properties apartments in Dover-Foxcroft, Maine. Renovation status, rent and waitlist options for 17 Summer Street.',
    intro:
      'Atlas Properties owns 17 Summer Street in Dover-Foxcroft, Piscataquis County. Current status is shown below. Where a building is being renovated, units are not ready to move into and the waitlist is the way to register interest.',
    matchCities: ['Dover-Foxcroft', 'Dover Foxcroft'],
    nearbyDistances: [],
    center: { lat: 45.1865074, lng: -69.229795 },
    localGuide: [],
  },
  {
    slug: 'lincoln-maine',
    kind: 'nearby',
    published: true,
    town: 'Lincoln',
    state: 'ME',
    h1: 'Apartments Near Lincoln, Maine',
    title: 'Apartments Near Lincoln, Maine',
    description:
      'Atlas Properties does not own apartments in Lincoln, Maine. Our nearest building is 6 Main Street in Howland, a 21-minute drive. See availability and distance.',
    intro:
      'Atlas Properties does not own or manage any apartments in Lincoln. The nearest building we manage is on Main Street in Howland. The drive is short enough that it is worth considering if you work or have family in Lincoln, so the distance, the drive time and the current Howland availability are all below.',
    matchCities: [],
    nearbyDistances: [
      {
        toCity: 'Howland',
        toLabel: '6 Main St, Howland, ME',
        miles: 13.1,
        driveMinutes: 21,
        source: OSRM_SOURCE,
        verifiedOn: '2026-12-25',
      },
    ],
    center: { lat: 45.3622432, lng: -68.504716 },
    localGuide: [],
  },
];

export function getPublishedMarkets(): Market[] {
  return MARKETS.filter((market) => market.published);
}

export function getMarketBySlug(slug: string): Market | null {
  return MARKETS.find((market) => market.slug === slug && market.published) ?? null;
}

/** Town and nearby markets, excluding the statewide hub. Used for link lists. */
export function getLocationMarkets(): Market[] {
  return getPublishedMarkets().filter((market) => market.kind !== 'state');
}

export function marketPath(market: Pick<Market, 'slug'>): string {
  return `/apartments/${market.slug}`;
}

/** Cities a nearby market points at, for pulling real inventory to show. */
export function nearbyCities(market: Market): string[] {
  return market.nearbyDistances.map((fact) => fact.toCity);
}
