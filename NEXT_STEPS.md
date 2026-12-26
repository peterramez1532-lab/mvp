# eddly Marketplace — Next Steps

## Phase 2 implemented in this repository
- [x] Creator role activation through authenticated RPC while retaining Buyer.
- [x] Creator dashboard and product status counts.
- [x] Create product, upload private digital asset, save as draft or submit for review.
- [x] Edit draft/rejected product metadata and resubmit.
- [x] Admin review page with approve/reject reason and audit metadata.
- [x] Published-only Explore and product details backed by Supabase.
- [x] Private `product-files` bucket and Storage policies.

## Required before live launch
- [ ] Configure Supabase project and environment variables.
- [ ] Execute migrations 001 and 002 in order.
- [ ] Test auth, RLS, Storage and moderation with separate buyer/creator/admin accounts.
- [ ] Run `npm install`, `npm run lint`, and `npm run build` in an environment with package registry access.
- [ ] Configure Auth Site URL / Redirect URLs and production domain.
- [ ] Add malware/content scanning and archive-bomb protections.
- [ ] Add automated integration tests for RLS and file access.
- [ ] Add legal pages, content ownership review and takedown/reporting procedures.

## Suggested Phase 3
- Orders, checkout, payment provider integration and verified webhooks.
- Private download authorization after successful payment.
- Refunds, commissions, seller settlements and auditable double-entry ledger.
- Course modules, video delivery and learner progress.
- AI credits and usage accounting.
- Email notifications for submission, approval and rejection.
