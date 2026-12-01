# CellzTech — December 2026 holiday website

The existing CellzTech React/Vite site, updated with the approved December theme, multicolor C7 Christmas lights and an accessible arrival popup. Customer Ultra Mobile prices and eligibility remain unchanged.

## What changed

- December headings, Christmas greetings and social metadata in English, Polish, Spanish and Ukrainian.
- Gentle C7 lights with a static reduced-motion alternative.
- A welcome dialog on public landing pages, with repair-coupon and Ultra number-transfer enquiry choices.
- The **What is Ultra Mobile?** link opens the existing `/ultra-mobile` page.
- Repair signup remains email-only, with separate optional marketing consent.
- Ultra enquiries use the existing `/api/sim-request` workflow and ask for name, phone and email. They do not activate a plan, transfer a number, collect a payment or subscribe the visitor to marketing.
- The popup remembers dismissal for seven days, preserves existing coupon codes and does not automatically interrupt repair booking, SIM enquiries or staff pages.
- The coupon signup calendar covers December 1–31 in Chicago. Existing unused coupons, one-coupon-per-email behavior and unsubscribe preferences remain intact.

## Local development

```bash
npm ci
npm test
npm run build
npm run dev
```

Vite alone does not run the production `/api` functions. Real signup requires the existing Vercel server configuration and the correct CellzTech database. Local fixtures used for visual QA are excluded from this repository.

## Required live rollout

1. In the existing **CellzTech** Supabase project, inspect the installed coupon schema and retain the current function definitions. Do not use the separate CellzTV project.
2. Apply `supabase/december_coupon.sql`. It updates two existing functions in one transaction and leaves subscriber rows, coupon codes, redemptions and consent history intact. It refuses to run without the existing v2 coupon installation.
3. Confirm the final SQL result reports `ready: true`, `campaignId: repair-email-2026-12`, and `signupEnd: 2027-01-01T00:00:00-06:00`.
4. Deploy this tested source through the existing `cellztech-website` Vercel project. Keep its current environment variables and custom domain.
5. Check `/api/promo?action=status` on the deployed site. During December it must report `ok: true`, `ready: true`, and `active: true`.
6. Verify the immediate popup, dismissal, the Ultra page link and an authorized test submission. Confirm coupon storage and email acceptance separately. A passing local fixture does not prove delivery to a real inbox.

The new API intentionally keeps repair signup unavailable until the database proves it supports the December campaign. Existing September and November codes remain supported alongside new `DEC10` codes.

## Rollback

The existing production Git commit before this update is `f3cf49ecdcd204523875014bb32484376226ad25`. Re-deploying it restores the prior site. It does not reopen the expired November signup window. If the database functions need reverting, use the retained pre-update definitions in the verified CellzTech database; do not restore or replace subscriber data.
