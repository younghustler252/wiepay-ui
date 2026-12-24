# WiePay UI Prototype

A standalone customer-facing HTML/CSS/JavaScript prototype for exploring the WiePay shopping experience.

## Current design direction

**Selected prototype typeface: Inter.** The customer prototype uses Inter throughout, with Manrope as a fallback. This is a prototype decision; the official production typography documentation has not yet been updated.

- Bold and editorial typography hierarchy (Option C).
- Approved prototype colour direction: deep navy is the primary action and text colour; emerald is the secondary/positive colour; warm orange is reserved for promotional accents; royal blue remains a supporting WiePay brand colour. Soft grey page surfaces and white cards keep the interface calm.
- Reference-led styling: strongly rounded cards and controls, outlined icon treatments, and a fully pill-shaped floating mobile navigation dock.
- Compact homepage hero and Pay Later promotional banner.

## Shared design system

A shared `premium-system.css` layer establishes consistent Inter typography, readable text sizing, spacing, card and form treatments. The new `colour-system.css` is loaded last on every customer screen so the navy/emerald/orange colour roles stay consistent across the homepage, catalogue, product detail, bag, checkout, orders, account, saved items, Help & Support, Pay Later and authentication. Page structure and Option C typography remain unchanged.

## Colour roles

- Navy `#19263F`: primary buttons, key headings, high-priority actions and dominant interface elements.
- Emerald `#23966E`: secondary emphasis, active/progress states and positive outcomes.
- Warm orange `#E99545`: small promotional details, savings and selected brand highlights only.
- Royal blue `#173A8A`: supporting brand colour and selected links, no longer the default action colour.
- Soft grey `#F7F8FA` and white: page canvas and content surfaces.

This is the approved customer-prototype visual baseline on `experiment/navy-emerald-colour-system`. It remains separate from production, and the original Option C branch is unchanged.

## Reusable customer shell

`shared-shell.js` and `shared-shell.css` provide the shared customer header, desktop navigation and floating mobile dock for the shopping, catalogue, product, cart, orders and account experiences. The Category tab points to the homepage category section; the header includes Saved, Account and Cart shortcuts, with cart and saved-item badges updated by product and cart interactions. Saved products persist in the browser and can be managed from the Saved items screen. Signed-out visits to checkout, orders, order details, account and Pay Later are routed through the demo sign-in screen. Checkout and authentication keep focused layouts rather than showing the full shopping dock.

## Brand and icon system

All customer screens use the repository-local `wiepay-logo.png` asset for consistent branding. Interface symbols have been replaced with Lucide icons using a consistent stroke weight, including navigation, search, account, cart, wishlist, delivery and status affordances. The Pay Later card artwork also uses the WiePay logo. Lucide is loaded from a pinned CDN release; dynamic wishlist and empty-bag states render the same icon set.

## Current screens

- Customer shopping homepage
- Product discovery/listing with category filters, search, sorting and wishlist interaction; homepage featured/price/rating sorting
- Product detail with image thumbnails, colour and size selection, quantity controls, wishlist, add-to-bag interaction and working Description / Reviews / Delivery tabs
- Shopping bag with quantity adjustment, item removal and order summary
- Saved-items page with persistent wishlist actions, saved-item count, remove and add-to-bag controls
- Help & Support centre with searchable FAQs and a local sample support-request form
- Customer account overview with editable profile details, delivery address, persistent notification preference, sign-out and wallet summary; new customers see a profile-completion checklist before Pay Later application
- Customer authentication journey with a full-screen, photo-led welcome step (Next / Skip), then sign-in, registration, simulated email verification, password recovery and sign-out
- Pay Later application and account journey with a profile-completion gate, local document preview, pending review, simulated approval/rejection/reapplication, available-credit summary, purchase ledger, per-purchase salary-based repayment preview, successful/failed/partial/early/overdue/refunded repayment states, available-credit checks and a restricted-account preview; an approved, unrestricted demo account unlocks Pay Later at checkout
- Customer order history seeded with examples across payment pending, confirmed, processing, shipped, delivered, cancelled, disputed, return-requested, returned and refunded states; includes one checkout split into separate vendor delivery groups with independent dispatch, delivery, issue, return and refund previews under one customer order
- Checkout with contact details, delivery address, online payment / eligibility-gated Pay Later selection, multi-store delivery explanation and a non-transactional order review
- Responsive customer navigation aligned to Home, Categories, Cart, Orders and Account
- Pay Later promotional entry point

## Run locally

Open `index.html` in a modern browser. No build step or backend is required. Product discovery is available from the homepage's Explore products links. Open `auth.html` to inspect the photo-led welcome step and sign-in flow, or `saved.html` and `support.html` to inspect those customer screens.

## Demo access and preview states

- Demo sign-in: `ada@example.com` / `WiePay123!`
- Registration verification code: `123456`
- Password reset from Account uses the same local demo recovery flow.
- Saved items and support requests are stored in this browser only.
- Order history seeds examples across the lifecycle the first time it is opened in a browser profile.
- Order detail controls simulate payment, fulfilment, delivery, return and refund changes.
- Saved items persist under the local browser wishlist store and can be added to the shopping bag.
- Simulated Pay Later approval unlocks the Pay Later payment option at checkout; approved purchases are reflected in the local credit ledger and sample repayment schedule. A restricted preview account is blocked from choosing Pay Later at checkout.
- Account profile/address edits and notification preference persist locally; customers can sign out from Account.
- Pay Later review controls simulate pending, approval, rejection and reapplication. The account page can load sample Pay Later purchases and preview a single repayment obligation per purchase, successful, failed, partial, early, overdue and refund outcomes, available-credit limits, plus a temporarily restricted account. These controls never process a real repayment.

## Important boundaries

- This repository is a visual and interaction reference only, separate from the production wiepay repository.
- No production PHP, authentication, checkout, BNPL eligibility, payment, or order logic is included. Authentication and all account/credit states are simulated locally.
- Product listings, prices, ratings, seller information and product attributes are illustrative sample content.
- Cart, checkout, order history and delivery interactions are local prototype demonstrations only; no real payment, eligibility check, fulfilment event, dispute submission, repayment, or order submission occurs. Multi-vendor delivery groups and their statuses are illustrative customer-facing examples.
- Account profile edits, profile completion, saved address, notification preference, sign-out, Pay Later application, sample credit ledger and repayment scenarios are local browser demonstrations only. Sample repayment amounts and display dates are UI data only; they do not amend the approved salary-based WiePay terms. Saved items and support requests are also local-only.
- The prototype is not a production-ready commerce application.

## Brand asset

The prototype references the existing WiePay logo from the production repository's phone-login branch.

## Vendor experience prototype

A separate vendor workspace is available under `vendor/`. It reuses the approved Inter / navy / emerald direction but has its own vendor-specific sign-in entry screen, navigation and information architecture. In production, authentication remains centralised and role/tenant aware; the local sign-in here is only a prototype simulation. It is not routed through the customer shell.

- Vendor sign-in and sample vendor onboarding/review states.
- Vendor dashboard with new orders, active fulfilment, catalogue and settlement overview.
- Vendor order queue and order detail scoped to the vendor's own items and delivery group.
- Vendor-managed fulfilment: accept, prepare, mark ready, dispatch and submit delivery evidence (recipient name, photo and sample recorded time).
- Product catalogue management and inventory/stock updates.
- Settlement visibility for protection period, eligible, dispute hold, reconciliation hold and settled states.
- Store profile and dispatch settings.
- Vendor-specific Help Centre covering orders, vendor-managed delivery evidence, dispute holds and settlement eligibility.

The vendor delivery preview follows the agreed pilot operating model: each store dispatches from its own location using its own rider, driver or logistics provider. The vendor submits the simple delivery evidence; evidence alone does not trigger customer delivery completion or settlement. No GPS or rider registration is included.

Settlement views show order values and statuses only. The prototype does not calculate platform fees or net payouts. It reflects the approved default 7-day dispute-protection period after the valid delivery/customer-notification flow, subject to authorised admin configuration. Disputed or mismatched records remain on hold; no automatic financial adjustment or vendor-triggered settlement release is offered.

Open `vendor/login.html` to inspect the vendor experience. Demo access: `vendor@example.com` / `WiePayVendor123!`. All states and records are local browser samples, not live vendor accounts, orders, payments or evidence submissions.


### Quick demo access

The vendor sign-in fields start prefilled with sample values. Any non-empty username and password open the local vendor preview; the onboarding form also starts with illustrative business details selected and filled in. This convenience applies only to the prototype and does not change production authentication or vendor verification.
