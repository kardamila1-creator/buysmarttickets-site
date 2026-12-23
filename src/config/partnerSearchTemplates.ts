/**
 * ============================================================================
 * PARTNER SEARCH URL TEMPLATES — SINGLE CONFIG FILE
 * ============================================================================
 * Each entry defines the affiliate search link template for one partner.
 *
 * Placeholders:
 *   - `{query}`      : URL-encoded "<attraction name> <city>"
 *   - `{encodedUrl}` : (wrappers only, e.g. Fever Impact) URL-encoded full
 *                      destination search URL
 *
 * Rules:
 *   - To hide a partner, set `template: 'NONE'`.
 *   - If a template is `'NONE'`, empty, or does not contain `{query}` (i.e. has
 *     no replaceable search words), the partner button is automatically hidden.
 *   - Keep all affiliate tracking parameters exactly as issued by the partner.
 *     Do NOT guess or invent missing IDs or URL formats.
 *
 * Source of current values:
 *   Exact templates and tracking IDs already present in this repository
 *   (`src/config/partnerSettings.ts` and `src/config/affiliatePartners.ts`).
 *   Replace a template with the full URL from your affiliate portal whenever
 *   you generate a new one (for example, add Rayna Tours `ref=...` once issued).
 * ============================================================================
 */

export interface PartnerSearchTemplate {
  /** Stable partner ID matching `tickets.json` / `hiddenPartners`. */
  id: string;
  /** Human-readable name displayed on the search button. */
  name: string;
  /**
   * Search URL template containing `{query}`, or `'NONE'` to hide this partner.
   * For wrapped links (like Fever / Impact), put the destination search URL here
   * and configure `wrapperTemplate`.
   */
  template: string;
  /**
   * Optional affiliate redirect wrapper containing `{encodedUrl}`.
   * Example (Fever Impact): `'https://fever.pxf.io/L0QrPY?u={encodedUrl}'`
   */
  wrapperTemplate?: string;
  /** Optional permanent promo code badge shown only when this partner is visible. */
  promoCode?: string;
  /** Optional note for non-developer owner review. */
  note?: string;
}

/**
 * Public support email used by the "Report a wrong link" mailto link.
 * (Already published in the site footer.)
 */
export const REPORT_WRONG_LINK_EMAIL = 'support@buysmarttickets.com';

/**
 * Maximum age (in days) for a manually set `verifiedOn` date before a direct
 * product link is hidden automatically.
 */
export const DIRECT_LINK_MAX_AGE_DAYS = 90;

/**
 * Exact search link templates per partner.
 * No partner IDs or URL formats have been guessed or invented:
 *   - Rayna Tours has NO `ref` tracking ID configured in the repo, so `ref`
 *     is intentionally omitted; only the existing `promo=LEONIDAS10` is kept.
 *   - Set any partner's `template` to `'NONE'` to hide its button site-wide.
 */
export const PARTNER_SEARCH_TEMPLATES: readonly PartnerSearchTemplate[] = [
  {
    id: 'getyourguide',
    name: 'GetYourGuide',
    template: 'https://www.getyourguide.com/s/?q={query}&partner_id=JZDJSIG',
    note: 'Exact search template & partner_id=JZDJSIG from repo config.',
  },
  {
    id: 'viator',
    name: 'Viator',
    template:
      'https://www.viator.com/searchResults/all?text={query}&pid=P00337266&mcid=42383&medium=link',
    note: 'Exact search template & pid/mcid/medium from repo config.',
  },
  {
    id: 'klook',
    name: 'Klook',
    template: 'https://www.klook.com/search/result/?query={query}&aid=148136',
    note: 'Exact search template & aid=148136 from repo config.',
  },
  {
    id: 'fever',
    name: 'Fever',
    template: 'https://feverup.com/en/search?q={query}',
    wrapperTemplate: 'https://fever.pxf.io/L0QrPY?u={encodedUrl}',
    note: 'Exact Impact wrapper fever.pxf.io/L0QrPY with encoded Fever search destination URL from repo config.',
  },
  {
    id: 'raynatours',
    name: 'Rayna Tours',
    template: 'https://www.raynatours.com/search?q={query}&promo=LEONIDAS10',
    promoCode: 'LEONIDAS10',
    note: 'No Rayna affiliate ref ID exists in this repo — ref is omitted. Only existing promo=LEONIDAS10 is kept.',
  },
];

const QUERY_PLACEHOLDER = '{query}';
const ENCODED_URL_PLACEHOLDER = '{encodedUrl}';

/** Normalize partner aliases (e.g. "rayna" -> "raynatours"). */
export function normalizePartnerTemplateId(partnerId: string): string {
  const normalized = partnerId.trim().toLowerCase();
  return normalized === 'rayna' ? 'raynatours' : normalized;
}

/**
 * Check whether a template is usable (not `'NONE'`, valid URL structure, and
 * contains the replaceable `{query}` placeholder).
 */
export function isPartnerTemplateUsable(entry: PartnerSearchTemplate): boolean {
  const rawTemplate = entry.template?.trim() || '';
  if (!rawTemplate || rawTemplate.toUpperCase() === 'NONE') {
    return false;
  }
  if (!rawTemplate.includes(QUERY_PLACEHOLDER)) {
    return false;
  }
  if (!/^https?:\/\//i.test(rawTemplate)) {
    return false;
  }
  if (entry.wrapperTemplate) {
    const rawWrapper = entry.wrapperTemplate.trim();
    if (!rawWrapper || rawWrapper.toUpperCase() === 'NONE') {
      return false;
    }
    if (!rawWrapper.includes(ENCODED_URL_PLACEHOLDER)) {
      return false;
    }
    if (!/^https?:\/\//i.test(rawWrapper)) {
      return false;
    }
  }
  return true;
}

/**
 * Build the combined search text `"<attraction> <city>"` without duplicating
 * the city name when it already appears inside the attraction title.
 */
export function buildAttractionCitySearchQuery(
  attractionName: string,
  cityName: string
): string {
  const cleanAttraction = attractionName.trim().replace(/\s+/g, ' ');
  const cleanCity = cityName.trim().replace(/\s+/g, ' ');
  if (cleanAttraction && cleanCity) {
    return cleanAttraction.toLowerCase().includes(cleanCity.toLowerCase())
      ? cleanAttraction
      : `${cleanAttraction} ${cleanCity}`;
  }
  return cleanAttraction || cleanCity;
}

/**
 * Resolve the template entry for a single partner ID.
 */
export function getPartnerSearchTemplate(
  partnerId: string
): PartnerSearchTemplate | undefined {
  const key = normalizePartnerTemplateId(partnerId);
  return PARTNER_SEARCH_TEMPLATES.find((entry) => entry.id === key);
}

/**
 * Build a ready-to-click affiliate search URL for a partner, or return `null`
 * if the partner is marked `'NONE'`, lacks `{query}`, or is listed in
 * `hiddenPartners`.
 */
export function buildPartnerSearchButtonUrl(
  partnerId: string,
  attractionName: string,
  cityName: string,
  hiddenPartners?: readonly string[]
): string | null {
  const key = normalizePartnerTemplateId(partnerId);
  if (
    Array.isArray(hiddenPartners) &&
    hiddenPartners.some((p) => normalizePartnerTemplateId(p) === key)
  ) {
    return null;
  }

  const entry = getPartnerSearchTemplate(key);
  if (!entry || !isPartnerTemplateUsable(entry)) {
    return null;
  }

  const searchWords = buildAttractionCitySearchQuery(attractionName, cityName);
  if (!searchWords) {
    return null;
  }

  const encodedQuery = encodeURIComponent(searchWords);
  const destinationUrl = entry.template
    .trim()
    .replaceAll(QUERY_PLACEHOLDER, encodedQuery);

  if (entry.wrapperTemplate) {
    const encodedDestination = encodeURIComponent(destinationUrl);
    return entry.wrapperTemplate
      .trim()
      .replaceAll(ENCODED_URL_PLACEHOLDER, encodedDestination);
  }

  return destinationUrl;
}

export interface VisiblePartnerSearchButton {
  id: string;
  name: string;
  url: string;
  promoCode?: string;
}

/**
 * Return all visible, usable partner search buttons for an attraction,
 * excluding `'NONE'`, templates without `{query}`, and any partner ID inside
 * the item's `hiddenPartners` list.
 */
export function getVisiblePartnerSearchButtons(options: {
  attractionName: string;
  cityName: string;
  hiddenPartners?: readonly string[];
}): VisiblePartnerSearchButton[] {
  const results: VisiblePartnerSearchButton[] = [];
  for (const entry of PARTNER_SEARCH_TEMPLATES) {
    const url = buildPartnerSearchButtonUrl(
      entry.id,
      options.attractionName,
      options.cityName,
      options.hiddenPartners
    );
    if (!url) continue;
    results.push({
      id: entry.id,
      name: entry.name,
      url,
      ...(entry.promoCode ? { promoCode: entry.promoCode } : {}),
    });
  }
  return results;
}

/**
 * Return `true` ONLY when `verifiedOn` is a valid date set manually by the
 * site owner that is less than `maxAgeDays` (default 90) days old.
 */
export function isDirectLinkVerified(
  verifiedOn?: string,
  maxAgeDays: number = DIRECT_LINK_MAX_AGE_DAYS
): boolean {
  if (!verifiedOn || typeof verifiedOn !== 'string') {
    return false;
  }
  const trimmed = verifiedOn.trim();
  // Require ISO-style YYYY-MM-DD (optionally with time).
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/.exec(trimmed);
  if (!match) {
    return false;
  }
  const parsedMs = Date.parse(
    trimmed.length === 10 ? `${trimmed}T00:00:00Z` : trimmed
  );
  if (!Number.isFinite(parsedMs)) {
    return false;
  }
  const nowMs = Date.now();
  const ageMs = nowMs - parsedMs;
  const maxAgeMs = maxAgeDays * 24 * 60 * 60 * 1000;
  // Reject dates strictly in the future (allow 24h timezone slack) or >= 90 days old.
  if (ageMs < -24 * 60 * 60 * 1000) {
    return false;
  }
  return ageMs < maxAgeMs;
}

/**
 * Build a `mailto:` link for reporting a wrong or broken attraction link.
 */
export function buildReportWrongLinkMailto(options: {
  attractionTitle: string;
  cityName?: string;
  attractionId?: string;
  email?: string;
}): string {
  const recipient = (options.email || REPORT_WRONG_LINK_EMAIL).trim();
  const subjectParts = ['Wrong link report:', options.attractionTitle.trim()];
  if (options.cityName?.trim()) {
    subjectParts.push(`(${options.cityName.trim()})`);
  }
  const subject = subjectParts.join(' ');
  const bodyLines = [
    `Hello,`,
    ``,
    `I would like to report a wrong link for:`,
    `Attraction: ${options.attractionTitle.trim()}`,
    ...(options.cityName?.trim() ? [`City: ${options.cityName.trim()}`] : []),
    ...(options.attractionId?.trim() ? [`Item ID: ${options.attractionId.trim()}`] : []),
    ``,
    `Details:`,
    ``,
  ];
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}
