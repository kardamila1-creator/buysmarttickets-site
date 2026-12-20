/**
 * ============================================================================
 * BUYSMARTTICKETS.COM — CENTRAL PARTNER ID SETTINGS (SINGLE SOURCE OF TRUTH)
 * ============================================================================
 * Paste each approved Partner / Affiliate ID ONCE below (or set the matching
 * VITE_* environment variable in `.env` / hosting panel, or save it live in
 * the Owner Dashboard -> Setup).
 *
 * Priority order (highest wins):
 *   1. Live Owner Dashboard override (Firestore `public_config/routing`)
 *   2. Environment variable (`VITE_GETYOURGUIDE_PARTNER_ID`, etc.)
 *   3. Value configured below in `PARTNER_SETTINGS`
 *
 * NOTE: Rayna Tours permanent promo code (`LEONIDAS10`) is preserved
 * automatically in `src/config/affiliatePartners.ts` and `RaynaPromoPill.tsx`.
 * ============================================================================
 */

export interface CentralPartnerSetting {
  /** Human-readable partner name */
  label: string;
  /** Affiliate query parameter name expected by the partner URL */
  trackingParam: string;
  /** Optional Vite environment variable override name */
  envKey: string;
  /** Enter your approved Partner / Affiliate ID once here */
  trackingId: string;
  /** Extra static query params required by this partner (e.g. Viator mcid/medium) */
  extraTrackingParams?: Record<string, string>;
}

export const PARTNER_SETTINGS: Record<string, CentralPartnerSetting> = {
  getyourguide: {
    label: 'GetYourGuide',
    trackingParam: 'partner_id',
    envKey: 'VITE_GETYOURGUIDE_PARTNER_ID',
    trackingId: 'JZDJSIG',
  },
  tiqets: {
    label: 'Tiqets',
    trackingParam: 'partner',
    envKey: 'VITE_TIQETS_PARTNER_ID',
    trackingId: '',
  },
  klook: {
    label: 'Klook',
    trackingParam: 'aid',
    envKey: 'VITE_KLOOK_AFFILIATE_ID',
    trackingId: '148136',
  },
  raynatours: {
    label: 'Rayna Tours',
    trackingParam: 'ref',
    envKey: 'VITE_RAYNA_AFFILIATE_ID',
    trackingId: '',
  },
  viator: {
    label: 'Viator (Tripadvisor)',
    trackingParam: 'pid',
    envKey: 'VITE_VIATOR_PID',
    trackingId: 'P00337266',
    extraTrackingParams: {
      mcid: '42383',
      medium: 'link',
    },
  },
};

export const CORE_PARTNER_IDS = [
  'getyourguide',
  'tiqets',
  'klook',
  'raynatours',
] as const;

export function getCentralPartnerSetting(
  partnerId: string
): CentralPartnerSetting | undefined {
  const normalized = partnerId.trim().toLowerCase();
  const key = normalized === 'rayna' ? 'raynatours' : normalized;
  return Object.prototype.hasOwnProperty.call(PARTNER_SETTINGS, key)
    ? PARTNER_SETTINGS[key]
    : undefined;
}
