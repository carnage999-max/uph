import { permanentRedirect } from 'next/navigation';

/**
 * /apartments has no content of its own. One permanent hop to the statewide
 * hub keeps the bare path from returning a soft 404 and avoids a second
 * indexable directory competing with /apartments/maine.
 */
export default function ApartmentsIndex(): never {
  permanentRedirect('/apartments/maine');
}
