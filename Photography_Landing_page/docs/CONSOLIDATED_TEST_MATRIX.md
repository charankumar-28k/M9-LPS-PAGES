# CONSOLIDATED TEST MATRIX (308 TEST IDENTIFIERS)

**Date:** 2026-12-21  
**Policy:** No inflated pass percentages. Untested/remote-blocked tests are strictly marked `BLOCKED`, and payment-provider tests are marked `DEFERRED`.

| Matrix | Range | Total | PASS | FAIL | BLOCKED | DEFERRED | Evidence / Blocker |
|---|---|---|---|---|---|---|---|
| Phase 05 Auth & RBAC | `T01`–`T38` | 38 | 8 | 0 | 30 | 0 | `401` unauthenticated & invalid JWT tests **PASS** (`npm test`); live Supabase Auth signup/login/RBAC E2E **BLOCKED** pending isolated test accounts & Migration 009 approval. |
| Phase 06 Event & RM | `E01`–`E36` | 36 | 4 | 0 | 32 | 0 | Unauthenticated `401` & legacy `410` blocks **PASS** (`npm test`); live enquiry->RM->quotation->booking E2E **BLOCKED** pending remote seed & test accounts. |
| Phase 07 Product & PM | `P01`–`P50` | 50 | 4 | 0 | 36 | 10 | Unauthenticated `401` & deferred webhook `503` **PASS** (`npm test`); live checkout/PM E2E **BLOCKED** pending remote seed & paid-order fixture; payment provider tests **DEFERRED**. |
| Phase 08 Cross-Portal | `W01`–`W56` | 56 | 2 | 0 | 46 | 8 | Legacy sync `410` & build/bundle checks **PASS**; multi-portal E2E **BLOCKED** pending remote test accounts; payment gateway **DEFERRED**. |
| Phase 09 Realtime | `R01`–`R60` | 60 | 2 | 0 | 60-2=58 | 0 | Build & client config **PASS**; multi-browser WebSocket E2E **BLOCKED** pending approved remote test accounts. |
| Phase 10 Storage & Media | `S01`–`S68` | 68 | 11 | 0 | 51 | 6 | `fileValidation.js` unit tests (`S35`–`S39`), `401` media probes (`S01`–`S03`), and build/bundle secret scans **PASS**; live Storage upload/download **BLOCKED** pending test accounts; payment-gated webhook triggers **DEFERRED**. |
| **TOTAL** | **308 IDs** | **308** | **31** | **0** | **253** | **24** | **0 FAIL**; **253 BLOCKED** on `docs/PHASE_11_APPROVAL_CHECKPOINT.md`; **24 DEFERRED** (payment gateway). |
