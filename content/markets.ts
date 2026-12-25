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

export type TravelFact = {
  /** Human label for the destination, e.g. "6 Main St, Howland". */
  toLabel: string;
  miles: number;
  driveMinutes: number;
  /** Where the figure came from. Shown to the user. */
  source: string;
  /** ISO date the figure was last checked. Shown to the user. */
  verifiedOn: string;
};

export type DistanceFact = TravelFact & {
  /** City of the Atlas property this distance is measured to. */
  toCity: string;
};

/**
 * One verified statement about a town.
 *
 * Every entry carries the source it came from and the date it was checked.
 * If a claim cannot be attributed, it does not go in this file.
 */
export type LocalGuideEntry = {
  heading: string;
  body: string;
  source: string;
  sourceUrl?: string;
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
  /** Verified local context. Every entry is sourced; see file header. */
  localGuide: LocalGuideEntry[];
  /**
   * Driving times from this town to the places renters actually ask about:
   * work, a hospital, the interstate. Measured, not estimated.
   */
  drivingTimes: TravelFact[];
};

const OSRM_SOURCE = 'OpenStreetMap driving route (OSRM), town centre to property';
const OSRM_TOWN = 'OpenStreetMap driving route (OSRM)';
const CHECKED = '2026-12-25';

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
    drivingTimes: [],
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
    localGuide: [
      {
        heading: 'Where the town sits',
        body:
          'Howland is in Penobscot County, at the point where the Piscataquis River joins the Penobscot. The Howland Dam stands at that confluence; a fish bypass was built around it in 2015 to reopen the river to sea-run fish.',
        source: 'Natural Resources Council of Maine, Penobscot River Restoration',
        sourceUrl: 'https://www.nrcm.org/news/penobscot-river-restoration-celebrates-final-milestone/',
        verifiedOn: CHECKED,
      },
      {
        heading: 'Schools',
        body:
          'Howland is served by SAD 31, which it shares with Enfield, Edinburg, Maxfield and Passadumkeag. Penobscot Valley High School, the district\u2019s only 9\u201312 school, is in Howland itself, so secondary students do not leave town for school.',
        source: 'Maine Department of Education; Penobscot Valley High School',
        sourceUrl: 'https://en.wikipedia.org/wiki/Penobscot_Valley_High_School',
        verifiedOn: CHECKED,
      },
    ],
    drivingTimes: [
      { toLabel: 'Bangor', miles: 33.8, driveMinutes: 39, source: OSRM_TOWN, verifiedOn: CHECKED },
      { toLabel: 'Lincoln', miles: 13.1, driveMinutes: 20, source: OSRM_TOWN, verifiedOn: CHECKED },
    ],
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
    localGuide: [
      {
        heading: 'Work in town',
        body:
          'Cianbro, the construction firm, is headquartered on Main Street and is Pittsfield\u2019s largest employer. Northern Light Sebasticook Valley Hospital and Maine Central Institute are the other two large employers in town, so a sizeable share of jobs here are within the town rather than a commute away.',
        source: 'Town of Pittsfield; Cianbro',
        sourceUrl: 'https://www.cianbro.com/',
        verifiedOn: CHECKED,
      },
      {
        heading: 'Schools',
        body:
          'Pittsfield contracts its high school education to Maine Central Institute, an independent town academy on Main Street that takes public students from Pittsfield, Detroit and Burnham alongside its private and boarding students.',
        source: 'Town of Pittsfield; Maine Central Institute',
        verifiedOn: CHECKED,
      },
      {
        heading: 'Healthcare',
        body:
          'Northern Light Sebasticook Valley Hospital is in Pittsfield itself, which is unusual for a town this size in central Maine \u2014 most of our other markets drive to one.',
        source: 'Northern Light Health',
        sourceUrl: 'https://northernlighthealth.org/',
        verifiedOn: CHECKED,
      },
    ],
    drivingTimes: [
      { toLabel: 'Waterville', miles: 22.4, driveMinutes: 28, source: OSRM_TOWN, verifiedOn: CHECKED },
      { toLabel: 'Bangor', miles: 37.4, driveMinutes: 44, source: OSRM_TOWN, verifiedOn: CHECKED },
    ],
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
    localGuide: [
      {
        heading: 'Lake Wassookeag',
        body:
          'Dexter sits beside Lake Wassookeag, roughly 1,400 acres, just east of the town centre. It is the town\u2019s main recreation spot and is open for swimming, boating and fishing.',
        source: 'Town of Dexter',
        sourceUrl: 'https://www.dextermaine.org/',
        verifiedOn: CHECKED,
      },
      {
        heading: 'Schools',
        body:
          'Dexter Regional High School is at 12 Abbott Hill Road, in town. Elementary and middle schooling is handled locally as well, so the school run stays inside Dexter.',
        source: 'Dexter Regional High School, AOS 94',
        sourceUrl: 'https://www.aos94.org/',
        verifiedOn: CHECKED,
      },
      {
        heading: 'Healthcare',
        body:
          'There is no hospital in Dexter. The nearest is Northern Light Mayo Hospital in Dover-Foxcroft, about a 24-minute drive, with Northern Light Sebasticook Valley Hospital in Pittsfield roughly 33 minutes away.',
        source: 'Northern Light Health; drive times measured on OpenStreetMap (OSRM)',
        verifiedOn: CHECKED,
      },
    ],
    drivingTimes: [
      { toLabel: 'Newport (I-95 access)', miles: 14.6, driveMinutes: 22, source: OSRM_TOWN, verifiedOn: CHECKED },
      { toLabel: 'Dover-Foxcroft (Mayo Hospital)', miles: 13.3, driveMinutes: 24, source: OSRM_TOWN, verifiedOn: CHECKED },
      { toLabel: 'Bangor', miles: 44.3, driveMinutes: 57, source: OSRM_TOWN, verifiedOn: CHECKED },
    ],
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
    localGuide: [
      {
        heading: 'The county seat',
        body:
          'Dover-Foxcroft is the seat of Piscataquis County, so the county offices and courthouse are here. The town was formed in 1922 when Dover and Foxcroft, facing each other across the Piscataquis River, merged into one.',
        source: 'Town of Dover-Foxcroft community profile',
        sourceUrl: 'https://www.dover-foxcroft.org/237/Community-Profile',
        verifiedOn: CHECKED,
      },
      {
        heading: 'Healthcare',
        body:
          'Northern Light Mayo Hospital, previously Mayo Regional Hospital, is in town and is one of the largest employers in the county.',
        source: 'Town of Dover-Foxcroft; Piscataquis Chamber of Commerce',
        sourceUrl: 'https://www.piscataquischamber.com/town-of-piscataquis/',
        verifiedOn: CHECKED,
      },
      {
        heading: 'Schools',
        body:
          'RSU 68 runs the public schools for pre-kindergarten through grade 8. High school students attend Foxcroft Academy, an independent academy in town that takes the district\u2019s students under contract.',
        source: 'Town of Dover-Foxcroft; RSU 68',
        sourceUrl: 'https://www.dover-foxcroft.org/237/Community-Profile',
        verifiedOn: CHECKED,
      },
    ],
    drivingTimes: [
      { toLabel: 'Bangor', miles: 36.8, driveMinutes: 61, source: OSRM_TOWN, verifiedOn: CHECKED },
      { toLabel: 'Dexter', miles: 13.3, driveMinutes: 24, source: OSRM_TOWN, verifiedOn: CHECKED },
    ],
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
    localGuide: [
      {
        heading: 'Why Howland is the one we list',
        body:
          'Howland is 21 minutes from Lincoln. Our other buildings are not realistic alternatives from here: Dexter is about 60 miles and Pittsfield about 84, both well over an hour and a half. We would rather say so than pad this page.',
        source: 'Drive times measured on OpenStreetMap (OSRM)',
        verifiedOn: CHECKED,
      },
    ],
    drivingTimes: [],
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
