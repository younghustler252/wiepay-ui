# WiePay UI Prototype

A standalone customer-facing HTML/CSS/JavaScript prototype for exploring the WiePay shopping experience.

## Current design direction

**Selected prototype typeface: Inter.** The customer prototype uses Inter throughout, with Manrope as a fallback. This is a prototype decision; the official production typography documentation has not yet been updated.

- Bold and editorial typography hierarchy (Option C).
- Approved WiePay palette: royal blue, orange accents, deep navy and soft neutral surfaces.
- Reference-led styling: strongly rounded cards and controls, outlined icon treatments, and a fully pill-shaped floating mobile navigation dock.
- Compact homepage hero and Pay Later promotional banner.

## Current screens

- Customer shopping homepage
- Product discovery/listing with category filters, search, sorting and wishlist interaction
- Product detail with image thumbnails, colour and size selection, quantity controls, wishlist and add-to-bag interaction
- Shopping bag with quantity adjustment, item removal and order summary
- Customer account overview with editable profile details, saved delivery address, security preferences and wallet summary
- Pay Later information and application journey with document-step preview and pending-review state
- Customer order history with active/delivered/cancelled filters
- Order detail and delivery tracking, including delivery acknowledgement and issue-reporting prototype states
- Checkout with contact details, delivery address, online payment / eligibility-gated Pay Later selection, and a non-transactional order review
- Order history with filters, order detail, delivery timeline, and simulated delivery confirmation / issue reporting
- Responsive customer navigation aligned to Home, Categories, Cart, Orders and Account
- Pay Later promotional entry point

## Run locally

Open index.html in a modern browser. No build step or backend is required. Product discovery is available from the homepage's Explore products links.

## Important boundaries

- This repository is a visual and interaction reference only, separate from the production wiepay repository.
- No production PHP, authentication, checkout, BNPL eligibility, payment, or order logic is included.
- Product listings, prices, ratings, seller information and product attributes are illustrative sample content.
- Cart, checkout, order history and delivery interactions are local prototype demonstrations only; no real payment, eligibility check, fulfilment event, dispute submission, or order submission occurs.
- Account profile edits, saved address, notification preference and Pay Later application status are local browser demonstrations only.
- The prototype is not a production-ready commerce application.

## Brand asset

The prototype references the existing WiePay logo from the production repository's phone-login branch.
