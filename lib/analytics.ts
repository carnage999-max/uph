/**
 * GA4 conversion events.
 *
 * Privacy contract (Atlas SEO Engineering Spec, section 12): never send names,
 * email addresses, phone numbers, form values or applicant decisions. Only the
 * page, the market and the property involved. A phone-number click is a click,
 * not a confirmed call, and is named accordingly.
 */

export type AtlasEventName =
  | 'view_property'
  | 'view_unit'
  | 'click_phone'
  | 'inquiry_submit'
  | 'tour_requested'
  | 'application_start'
  | 'application_submit'
  | 'waitlist_join'
  | 'maintenance_submit';

export type AtlasEventParams = {
  /** Property slug. Stable, public, not personal. */
  property_slug?: string;
  /** Market slug, e.g. howland-maine. */
  market_slug?: string;
  /** Town name. */
  market_town?: string;
  /** Public unit label, e.g. "Unit 3". Never a tenant name. */
  unit_label?: string;
  /** Where on the site the action started. */
  page_path?: string;
  /** 'available' | 'waitlist' etc. Never an applicant decision. */
  listing_status?: string;
};

type GtagWindow = Window & {
  gtag?: (command: 'event', eventName: string, params?: Record<string, unknown>) => void;
};

const FORBIDDEN_KEYS = ['name', 'email', 'phone', 'address', 'ssn', 'dob', 'income'];

/**
 * Drops anything that looks personal before it reaches GA. Cheap insurance
 * against a future caller passing a whole form object in.
 */
function scrub(params: AtlasEventParams): Record<string, unknown> {
  const safe: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    const lowered = key.toLowerCase();
    if (FORBIDDEN_KEYS.some((bad) => lowered === bad || lowered.endsWith(`_${bad}`))) continue;
    safe[key] = value;
  }
  return safe;
}

export function track(event: AtlasEventName, params: AtlasEventParams = {}): void {
  if (typeof window === 'undefined') return;
  const gtag = (window as GtagWindow).gtag;
  if (typeof gtag !== 'function') return;
  try {
    gtag('event', event, {
      ...scrub(params),
      page_path: params.page_path ?? window.location.pathname,
    });
  } catch {
    // Analytics must never break a page. Swallow and move on.
  }
}
