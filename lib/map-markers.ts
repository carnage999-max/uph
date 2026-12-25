import type { MapMarker } from '@/components/MaineMap';
import { BUILDING_STATE_LABEL, getBuildingState } from '@/lib/market-inventory';
import type { Property } from '@/lib/types';

/**
 * Builds map markers from live property records.
 *
 * Replaces the previous data/properties.json source, which had drifted out of
 * step with the database (four entries where the site serves five) and so
 * silently hid a building from the map.
 */
export function toMapMarkers(properties: Property[]): MapMarker[] {
  const markers: MapMarker[] = [];
  const seen = new Map<string, number>();

  for (const property of properties) {
    if (property.latitude == null || property.longitude == null) continue;

    let lat = property.latitude;
    const lng = property.longitude;

    // Two Atlas buildings in Pittsfield sit about 30 m apart and their pins
    // overlap exactly at town zoom. Nudge each repeat north so both stay
    // clickable, rather than hardcoding one property's id.
    const key = `${lat.toFixed(3)}:${lng.toFixed(3)}`;
    const repeats = seen.get(key) ?? 0;
    if (repeats > 0) lat += 0.0004 * repeats;
    seen.set(key, repeats + 1);

    const state = getBuildingState(property);

    markers.push({
      id: property.slug,
      lat,
      lng,
      name: property.name,
      address: `${property.address}, ${property.city}, ${property.state} ${property.zip}`.trim(),
      href: `/properties/${property.slug}`,
      ready: state === 'available' || state === 'waitlist',
      statusLabel: BUILDING_STATE_LABEL[state],
    });
  }

  return markers;
}
