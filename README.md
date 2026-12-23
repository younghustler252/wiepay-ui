# WiePay UI Prototype

A standalone customer-facing HTML/CSS/JavaScript prototype for exploring the WiePay shopping experience.

## Current design direction

**Selected prototype typeface: Inter.** The customer prototype uses Inter throughout, with Manrope as a fallback. This is a prototype decision; the official production typography documentation has not yet been updated.

- Bold and editorial typography hierarchy (Option C).
- Approved WiePay palette: royal blue, orange accents, deep navy and soft neutral surfaces.
- Reference-led styling: strongly rounded cards and controls, outlined icon treatments, and a fully pill-shaped floating mobile navigation dock.
- Compact homepage hero and Pay Later promotional banner.

## Shared design system

A shared `premium-system.css` layer is loaded after the page-specific stylesheets on every customer screen. It establishes consistent Inter typography, readable text sizing, spacing, card and form treatments, and responsive rules across the homepage, catalogue, product detail, bag, checkout, orders, account and Pay Later screens. Existing page-specific styles remain in place beneath this shared layer.

## Reusable customer shell

`shared-shell.js` and `shared-shell.css` provide the shared customer header, desktop navigation and floating mobile dock for the shopping, catalogue, product, cart, orders and account experiences. The Category tab points to the homepage category section; the cart badge is updated by homepage, product-detail and cart interactions. Signed-out visits to checkout, orders, order details, account and Pay Later are routed through the demo sign-in screen. Checkout and authentication keep focused layouts rather than showing the full shopping dock.

## Brand and icon system

All customer screens use the repository-local `wiepay-logo.png` asset for consistent branding. Interface symbols have been replaced with Lucide icons using a consistent stroke weight, including navigation, search, account, cart, wishlist, delivery and status affordances. The Pay Later card artwork also uses the WiePay logo. Lucide is loaded from a pinned CDN release; dynamic wishlist and empty-bag states render the same icon set.

## Current screens

- Customer shopping homepage
- Product discovery/listing with category filters, search, sorting and wishlist interaction
- Product detail with image thumbnails, colour and size selection, quantity controls, wishlist and add-to-bag interaction
- Shopping bag with quantity adjustment, item removal and order summary
- Customer account overview with editable profile details, saved delivery address, security preferences and wallet summary
- Customer authentication journey with a full-screen, photo-led welcome step (Next / Skip), then sign-in, registration, simulated email verification, password recovery and sign-out
- Pay Later information and application journey with document-step preview, pending review, simulated approval/rejection and an illustrative active account
- Customer order history seeded with examples across payment pending, confirmed, processing, shipped, delivered, cancelled, disputed, return-requested, returned and refunded states; order detail, tracking, acknowledgement and issue-reporting
- Checkout with contact details, delivery address, online payment / eligibility-gated Pay Later selection, and a non-transactional order review
- Responsive customer navigation aligned to Home, Categories, Cart, Orders and Account
- Pay Later promotional entry point

## Run locally

Open `index.html` in a modern browser. No build step or backend is required. Product discovery is available from the homepage's Explore products links. Open `auth.html` to inspect the photo-led welcome step and sign-in flow.

## Demo access and preview states

- Demo sign-in: `ada@example.com` / `WiePay123!`
- Registration verification code: `123456`
- Order history seeds examples across the lifecycle the first time it is opened in a browser profile.
- Order detail controls simulate payment, fulfilment, delivery, return and refund changes.
- Pay Later review controls simulate pending, approval, rejection and reapplication states.

## Important boundaries

- This repository is a visual and interaction reference only, separate from the production wiepay repository.
- No production PHP, authentication, checkout, BNPL eligibility, payment, or order logic is included. Authentication and all account/credit states are simulated locally.
- Product listings, prices, ratings, seller information and product attributes are illustrative sample content.
- Cart, checkout, order history and delivery interactions are local prototype demonstrations only; no real payment, eligibility check, fulfilment event, dispute submission, or order submission occurs.
- Account profile edits, saved address, notification preference and Pay Later application status are local browser demonstrations only.
- The prototype is not a production-ready commerce application.

## Brand asset

The prototype references the existing WiePay logo from the production repository's phone-login branch.
