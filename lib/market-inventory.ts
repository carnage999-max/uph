import type { Market } from '@/content/markets';
import { nearbyCities } from '@/content/markets';
import { listPropertiesResult } from '@/lib/properties';
import { getAvailableUnits, isPropertyAvailable } from '@/lib/property-display';
import type { Property } from '@/lib/types';

/**
 * Resolves a market to live inventory. Nothing about availability, rent or unit
 * counts is stored in the market definition — it is all read here, so a page
 * can never advertise a unit the database no longer calls available.
 */

export type MarketInventory = {
  /** Properties physically inside the market. Empty for a `nearby` market. */
  local: Property[];
  /** Real properties in other towns that this market points at. */
  nearby: Property[];
  /** Every property the page will display. */
  all: Property[];
  availableUnitCount: number;
  hasAnythingAvailable: boolean;
  /** False when the database could not be read. Distinct from "no listings". */
  ok: boolean;
};

function normaliseCity(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function matchesCity(property: Property, cities: string[]): boolean {
  const target = normaliseCity(property.city ?? '');
  return cities.some((city) => normaliseCity(city) === target);
}

export async function getMarketInventory(market: Market): Promise<MarketInventory> {
  const { properties, ok } = await listPropertiesResult();

  // The statewide hub shows everything.
  const local =
    market.kind === 'state'
      ? properties
      : properties.filter((property) => matchesCity(property, market.matchCities));

  const nearbyTargets = nearbyCities(market);
  const nearby = nearbyTargets.length
    ? properties.filter((property) => matchesCity(property, nearbyTargets))
    : [];

  const all = [...local, ...nearby.filter((property) => !local.some((p) => p.id === property.id))];

  const availableUnitCount = all.reduce((total, property) => {
    if (property.hasUnits) return total + getAvailableUnits(property).length;
    return total + (property.available ? 1 : 0);
  }, 0);

  return {
    local,
    nearby,
    all,
    availableUnitCount,
    hasAnythingAvailable: all.some(isPropertyAvailable),
    ok,
  };
}

/**
 * Public building status, separated from unit status (spec section 5).
 * A building can be discoverable and useful while no unit is rentable.
 */
export type BuildingState = 'available' | 'waitlist' | 'renovation' | 'construction';

export function getBuildingState(property: Property): BuildingState {
  const status = (property.status ?? '').toLowerCase();
  if (property.underConstruction || status.includes('construction')) return 'construction';
  if (status.includes('renovat')) return 'renovation';
  return isPropertyAvailable(property) ? 'available' : 'waitlist';
}

export const BUILDING_STATE_LABEL: Record<BuildingState, string> = {
  available: 'Available now',
  waitlist: 'Waitlist',
  renovation: 'Under renovation — not ready to move into',
  construction: 'Under construction — not ready to move into',
};
