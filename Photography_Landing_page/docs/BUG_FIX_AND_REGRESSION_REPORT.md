# BUG FIX AND REGRESSION REPORT — PHASE 11

**Date:** 2026-12-21

| ID | Severity | Location | Issue | Fix Applied | Regression Verification |
|---|---|---|---|---|---|
| `BUG-11-01` | Medium | `frontend/customer/src/dashboard/pages/OrdersPage.jsx` | Dead `MOCK_ORDERS` array remained in source file | Removed `MOCK_ORDERS` constant while keeping `remoteOrders` backend binding intact | `npm run build:all` passed (`customer` `2.49s`, root `3.03s`) |
| `BUG-11-02` | High | `supabase/proposed/010_catalogue_seed_preview.sql` | Seed preview only included 9 event categories & 6 product categories (missing all 48 products & variants) | Generated complete idempotent seed SQL for all 48 products (`sku` `p1`..`p48`) and 8 variants from `products.js` | Verified 89 SQL lines, 48 products, 8 variants; awaiting approval to apply |
| `BUG-11-03` | Medium | `supabase/migrations/20261221090235_security_hardening.sql` | Live Advisor flagged `public.rls_auto_enable` as `anon`-executable `SECURITY DEFINER` | Added guarded `REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated` | `npx supabase db push --dry-run --remote` succeeded; awaiting approval |
| `BUG-11-04` | Medium | `package.json` & `tests/integration/api_security.test.mjs` | `npm test` was a placeholder echo with no automated suite | Added `node:test` integration & security suite covering `410` legacy blocks, `401` auth rejections, `503` deferred webhook, and file validation | `npm test` passed (`3/3` suites, `0` failures) |
