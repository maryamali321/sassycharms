# Tracking page and navigation

`/track` now uses the existing Contact/Cart blush gradient, burgundy buttons, brand fonts and existing branded shopping-bag artwork. It has a responsive editorial introduction, readable lookup form, WhatsApp help and current-status card with progress steps. Pending, Confirmed, Delivered and Cancelled are explicit states; existing Preparing/Shipped statuses and the legacy Packed alias remain supported. Cancelled orders display a clear cancellation message without a misleading completed timeline.

The existing order-number and checkout-phone verification API is preserved. Tracking never exposes a customer's address, receipt token or other private order fields. Error states clear stale results; duplicate submissions are disabled while loading and requests are aborted on unmount. Reduced-motion preferences are respected when scrolling to a result.

All storefront navbar variants include Track order: shared inner pages, Explore/product pages, and the homepage showroom. Mobile uses an accessible parcel icon to preserve readable navigation text. Tablet spacing adapts to fit; the homepage hanging tagline remains available on larger desktop screens and is never introduced on other pages. Footer and product-grid implementations are unchanged.

## Verification

- TypeScript and production build pass.
- Responsive browser checks pass at 1440, 900, 390 and 320px. Screenshots were visually reviewed, and a tablet header overflow was corrected.
- Browser checks cover all six current statuses, cancellation presentation, not-found behavior and header variants. The implementation also maps the legacy Packed value to Preparing. UI status responses in `scripts/verify-tracking-ui.mjs` are intercepted, not claimed as live Atlas results.
- Screenshots/results: `artifacts/tracking/track-*.png`, `confirmed-*.png`, `cancelled-*.png`, `verification.json`.
- A real Atlas status-update check was attempted with `scripts/verify-tracking-atlas.mjs`, but TLS failed before any labelled test fixture was inserted. This is a recurrence after earlier successful Atlas pings. Live status-update verification is therefore pending stable connectivity. The helper creates only temporary stock-free test fixtures and deletes their exact IDs in cleanup when it can connect; it sends no emails or WhatsApp messages.

Admin list and detail selectors show Pending, Confirmed, Delivered and Cancelled together, with the optional Preparing and On its way steps below. Delivered can be selected directly from Pending, Confirmed or Preparing, as well as Shipped (legacy Packed maps to Preparing). The admin PATCH API saves the status in the same MongoDB order that the customer lookup reads; customers see the latest saved status when they track their order again. Delivered and Cancelled orders remain final and cannot be reopened. Payment status stays separate, delivery does not restore stock, and cancellation still restores stock only once. No automatic confirmation email was added by this task.

The isolated commerce suite also verifies the real admin list/detail selection, MongoDB persistence, customer tracking before and after delivery, desktop/mobile screenshots, direct completion paths and terminal-state guards. These checks use a disposable test database and do not modify real customer orders.
