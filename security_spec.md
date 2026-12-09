# BuySmartTickets.com Firestore Security Specification

## 1. Data Invariants
1. **Owner Exclusivity**: Only the verified site owner (`request.auth != null && request.auth.token.email_verified == true && request.auth.token.email == 'kardamila1@gmail.com'`) can read `funnel_events`, manage `confirmed_conversions`, read/write `partner_notes`, read/write `owner_settings/go_live`, or modify `public_config/routing`.
2. **Append-Only Visitor Telemetry**: Public visitors may only `create` documents in `funnel_events/{eventId}` matching strict schema allowlists (`hasAll` + `hasOnly`), bounded numeric ranges, regex IDs (`^[a-zA-Z0-9_-]+$`), enum allowlists, zero PII fields, and server-verified `createdAt == request.time`. Visitors cannot `get`, `list`, `update`, or `delete` any event.
3. **Conversion Attribution Integrity**: `confirmed_conversions/{conversionId}` enforces `recordedByUid == request.auth.uid`, immutable `createdAt` & `recordedByUid`, `updatedAt == request.time`, bounded `orderAmountEur` / `commissionEarnedEur`, and strict `hasAll` + `hasOnly` / `affectedKeys().hasOnly()`.
4. **Public Routing Config Isolation**: `/public_config/routing` supports single-doc `get` only (`allow list: if false`) with bounded maps/arrays (`size() <= 60`), zero PII, and zero internal owner notes (`signupStatus`, `notes` stay strictly inside owner-only `/partner_notes/{partnerId}`).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated visitor attempting `list` or `get` on `/funnel_events`.
2. Non-owner authenticated Google user attempting `list` on `/funnel_events`, `/confirmed_conversions`, or `/partner_notes`.
3. Spoofed owner token with `email == 'kardamila1@gmail.com'` but `email_verified == false`.
4. Visitor sending a shadow/ghost field (e.g. `isAdmin: true`, `email: "test@example.com"`) in `/funnel_events` create.
5. Visitor attempting `update` or `delete` on an existing `/funnel_events/{eventId}` doc.
6. Visitor injecting a 2KB string or invalid characters into `{eventId}` or `sessionId`.
7. Visitor supplying a spoofed historical `createdAt` timestamp instead of server `request.time`.
8. Visitor injecting negative or absurd `estimatedOrderEur` (`-50` or `99999999`) or `guests` (`0` or `500`).
9. Visitor attempting to create or modify `/public_config/routing` or `/owner_settings/go_live`.
10. Unverified or non-owner user spoofing `recordedByUid` on `/confirmed_conversions`.
11. Owner update attempt mutating immutable `createdAt` or `recordedByUid` on `/confirmed_conversions`, or mutating `partnerId` in `/partner_notes/{partnerId}`.
12. Invalid types or oversized lists (`disabledPartnerIds.size() > 60`) in `/public_config/routing`.
