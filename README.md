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


## Admin experience prototype

A third, independent platform-operations workspace is available under `admin/`. It is built on the approved customer-prototype baseline and has its own admin entry point, navigation and local demo session. The vendor workspace remains on its own approved branch and is not merged into this admin experience.

- Dedicated admin sign-in and platform overview.
- Vendor onboarding and account-standing review.
- Customer account oversight with masked contact details and restricted document boundaries.
- Customer order inspection with separate vendor delivery groups under one customer order.
- Salary-based Pay Later application review states: pending, more information, approved and not approved.
- Settlement oversight for protection period, eligible, dispute hold, reconciliation hold and settled states. The admin prototype does not provide a manual settlement release or financial adjustment action.
- Dispute case tracking with affected delivery-group holds.
- Sample reporting views and platform configuration for 48-hour standard / 72-hour high-value customer confirmation windows and the default 7-day settlement protection period.
- Access model reference for platform admin, operations reviewer, credit reviewer, finance reviewer and support roles, including tenant-level data-access requirements.

The admin prototype uses illustrative records stored in this browser only. Vendor approvals, customer restrictions, Pay Later decisions, dispute updates and configuration changes do not affect production. Sensitive identity/income files are not rendered in general admin views. Production authentication remains centralised, and RBAC plus tenant isolation must be enforced by backend/data-access controls rather than the interface alone.

Open `admin/login.html` to inspect the admin experience. The sign-in page starts with sample credentials filled in. Any non-empty username and password will open the local preview. The prototype assumes email/SMS provider interfaces for the pilot but does not require a live provider connection for this UI preview.


### Admin operations expansion

The admin prototype also includes action-oriented workflows:

- **Settlement release:** eligible vendor delivery-group settlements can enter a simulated release-request state after a second confirmation. Active disputes and reconciliation holds remain blocked. A release request stays pending until a payment-provider confirmation; it is not automatically marked settled.
- **Returns and refunds:** item-level return cases can be approved or declined, tracked through customer dispatch and vendor receipt, then moved to refund initiation. The prototype has a separate simulated provider-confirmation step before showing refunded.
- **Product catalogue and inventory:** review vendor listings, approve or reject submissions, pause or resume visibility, and make one-unit sample stock adjustments.
- **Admin activity log:** records actions taken in the local preview with the actor, timestamp, target record and detail.

These controls are browser-local simulations. They do not move money, submit real refunds, alter production inventory or notify vendors/customers. Return policy windows, eligibility and any partial-return/partial-refund rules remain subject to separately approved product and financial policy; the prototype does not invent them. A return or refund does not silently amend a settlement. Each action is recorded in a local demo audit log; production requires server-side authorisation, immutable audit records, provider callbacks and concurrency-safe financial/inventory operations.

- Settlement requests have distinct `eligible`, `release_initiated`, `release_failed` and `settled` states. A failed request can be reviewed and retried. An exact delivery-group dispute hold can return to eligibility review only after the dispute is resolved; reconciliation holds remain separate and are not cleared by this action.
- The activity log records vendor decisions, customer account actions, Pay Later review decisions, dispute updates, payout events, return/refund transitions and product/inventory actions.


### Support, repayment, transaction and notification operations

The admin prototype includes four further operational areas:

- **Customer support:** ticket ownership, internal notes, waiting states, escalation, resolution and reopening. Internal notes and status changes are local only; no customer or vendor message is sent.
- **Repayment monitoring:** separate per-purchase repayment entries showing amount due, amount paid, outstanding balance, due date and states such as upcoming, due, paid, partial, failed, overdue, early, refunded and restricted. A sample collection attempt can be initiated for an outstanding due/partial/failed/overdue entry; only a simulated provider success changes the sample repayment balance.
- **Payment transactions:** checkout, repayment-collection and refund transaction records with provider references, attempt counts, retries and simulated provider outcomes. Transaction status does not silently alter a settlement or another financial record. Repayment-collection transactions update their linked sample repayment only when a provider outcome is explicitly simulated.
- **Notifications:** email/SMS delivery records with masked recipients, event reference, provider reference, attempts and queued/sent/delivered/failed/retrying states. Failed or queued items can be retried in the preview, followed by a simulated delivery result. Nothing is actually sent.

All additional records and actions are browser-local sample data. They do not debit a customer, perform a salary deduction, collect or refund money, activate credit eligibility, transfer vendor funds, or deliver any communication. Production must connect each workflow to its owning backend domain and provider interface, preserve state transitions and idempotency, enforce role/tenant scope, and write server-side audit records.
