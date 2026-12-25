/**
 * Site-wide rental policy copy.
 *
 * Kept as data, not copy baked into pages, so one edit updates the homepage,
 * every market page and the FAQ blocks at once.
 *
 * Fair-housing note for whoever edits this file: describe the criteria an
 * application is judged on. Never state or imply that any applicant will be
 * approved, and never reference a protected class (race, colour, religion,
 * sex, familial status, national origin, disability, and under Maine law also
 * sexual orientation, gender identity, ancestry and receipt of public
 * assistance). "Bad credit OK" and "guaranteed approval" are both out.
 */

export const PET_POLICY = {
  /** Site-wide, confirmed by ownership 2026-12-25. */
  siteWide: true,
  feeUsd: 200,
  feeKind: 'one-time' as const,
  headline: 'Pet friendly',
  short: '$200 one-time pet fee, site-wide',
  long:
    'Pets are welcome at every Atlas Properties building. There is a one-time $200 pet fee, charged once per household rather than monthly. Pets are approved as part of the application.',
};

export const CREDIT_POLICY = {
  headline: 'Whole-application review',
  short: 'We read the whole application, not just a score',
  /**
   * Replaces the former "Bad Credit OK" claim. Describes criteria only.
   */
  long:
    'A credit score on its own does not decide an application here. We review income, rental history, references and the application as a whole, and we apply the same criteria to everyone. A past credit problem does not rule you out, and no result is guaranteed in advance.',
};

export const MANAGEMENT_POLICY = {
  headline: 'Responsive ownership',
  short: 'Owner-managed, direct contact',
  long:
    'Atlas Properties owns the buildings it manages. Maintenance requests and questions go to the owners directly rather than through a third-party management company.',
};

/** Rendered on every page footer. Required practice for housing providers. */
export const EQUAL_HOUSING_STATEMENT =
  'Atlas Properties is an equal housing opportunity provider. We do not discriminate on the basis of race, colour, religion, sex, familial status, national origin, disability, sexual orientation, gender identity, ancestry or receipt of public assistance.';

/**
 * FAQ shown on market pages. Answers must describe only what the site and the
 * business actually do. Anything not verified belongs out of this list.
 */
export const MARKET_FAQ: Array<{ question: string; answer: string }> = [
  {
    question: 'Are pets allowed?',
    answer: PET_POLICY.long,
  },
  {
    question: 'What happens if my credit is not perfect?',
    answer: CREDIT_POLICY.long,
  },
  {
    question: 'Nothing is available right now. What can I do?',
    answer:
      'Join the waitlist through the apply form and tell us which building and size you need. We contact waitlist applicants when a unit is ready, in the order we received them.',
  },
  {
    question: 'How do I apply?',
    answer:
      'Submit the online application. We review it and contact you within one to two business days. Applying does not commit you to a lease.',
  },
  {
    question: 'How do I report a maintenance problem?',
    answer:
      'Current residents submit maintenance requests through the maintenance form on this site. It reaches ownership directly.',
  },
];
