# Checkout, orders and business integrations

## Result

The implemented journey is Bag → Checkout → persisted order → private receipt → optional WhatsApp. Checkout is independent of WhatsApp. The approved storefront layouts and shared navigation/footer design have been preserved; business destinations are centralized.

The original `public/images/WhatsAppQRImg.jpeg` now appears in the Contact page's compact “Scan to chat” dialog. Its bytes are served unchanged and the full portrait image keeps its aspect ratio. Touch, close, Escape, backdrop and focus return work. There is a direct official WhatsApp button.

## Changed implementation files

| Area | Files |
| --- | --- |
| Business and environment | `lib/business.ts`, `lib/site-url.ts`, `.env.example`, `.env.local.example`, `.gitignore`, `app/layout.tsx`, `app/robots.ts`, `app/sitemap.ts` |
| Cart and variants | `components/CartProvider.tsx`, `components/CartView.tsx`, `components/ProductDetail.tsx`, `lib/types.ts`, `lib/product-variants.ts`, admin product form and product API routes |
| Checkout and receipt | `components/CheckoutForm.tsx`, `components/OrderReceipt.tsx`, `app/(site)/checkout/page.tsx`, `app/(site)/order-success/[orderNumber]/page.tsx`, `styles/pages/checkout.css` |
| Order backend | `lib/mongodb.ts`, `lib/order-service.ts`, `lib/order-status.ts`, `lib/phone.ts`, `lib/rate-limit.ts`, `lib/receipt-access.ts`, `app/api/orders/route.ts`, `app/api/orders/lookup/route.ts`, `lib/coupons.ts` |
| Admin | `lib/admin-request.ts`, protected admin layout, order list/detail pages, order APIs, `components/admin/OrderStatusSelect.tsx` |
| Contact | `lib/email.ts`, `app/api/contact/route.ts`, `components/ContactForm.tsx`, `components/WhatsAppQR.tsx`, Contact page, Contact CSS |
| Destinations | `components/Footer.tsx` business/social/email links |
| Runtime and verification | `lib/products.ts`, `next.config.ts`, package scripts/dependencies, `scripts/seed.mjs`, `scripts/check-integrations.mjs`, `scripts/check-email.mjs`, `scripts/test-live-contact.mjs`, `scripts/test-commerce.mjs`, `scripts/verify-whatsapp-qr.mjs` |

The working tree also contains earlier design changes. The table describes the integration work, not ownership of every outstanding Git change.

## Database behavior

- Orders are written with pending/unpaid status, normalized Pakistani phone, Lahore address/area, optional notes, selected variant/size, product snapshots, server prices, coupon discount and truthful delivery charge.
- A transaction conditionally decrements product and variant stock, recalculates totals and saves the order atomically.
- Unique order number and sparse unique idempotency-key indexes protect order identity/retries. The same key with changed details is rejected. Failed transactions do not deduct stock.
- A private HTTP-only receipt token protects customer details. Public tracking returns limited status data after matching the phone. Private keys/hashes are omitted from response DTOs.
- Admins can update payment and permitted order statuses. Cancellation restores stock once and cancelled orders cannot be reopened.
- Order creation-time and rate-limit expiry indexes support listing and expiry. Rate limiting handles concurrent bucket insertion.
- The demo catalogue, stock-photo URLs and sample seeding helper have been removed. Only actual MongoDB products appear in the storefront. Old sample cart items are discarded during hydration. No catalogue migration or sample seed was run against Atlas; add actual inventory through admin products.

## Environment values

See `.env.example` for every name with blank credentials. Real values belong in ignored `.env.local`.

| Group | Settings |
| --- | --- |
| Website origin | `SITE_URL`, `NEXT_PUBLIC_SITE_URL`; localhost now, eventual deployment origin later; `VERCEL_URL` is a fallback |
| Database | `MONGODB_URI`, `MONGODB_DB` |
| Admin | `ADMIN_PASSWORD` |
| Delivery | `DELIVERY_CHARGE_PKR`; blank means charges remain to be confirmed |
| Gmail | `EMAIL_PROVIDER=smtp`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM` |
| Alternative provider | `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, allowed `EMAIL_FROM` |
| QR image | `WHATSAPP_QR_PATH=/images/WhatsAppQRImg.jpeg` |
| Optional image hosting | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |

No production domain is hardcoded. Internal routes and API calls remain relative. A domain purchase is not required for Gmail SMTP. No deployment has been performed.

## Verification

- **23 checks pass** against an actual disposable local MongoDB replica set and local SMTP capture server. This covers validation, pricing, discounts, variants, atomic stock, retry/concurrency behavior, unauthorized access, tracking privacy, admin listing/status/payment/cancellation, product-to-cart actions, browser checkout/receipt refresh and failure recovery. Admin coverage now also includes product/coupon CRUD, photo/gallery controls, friendly variant fields, filtering, diagnostics and logout.
- **4 QR viewport checks pass**: 1440×1000, 390×844, 320×740 and 844×390. Original served image bytes match the supplied file. A physical phone-camera scan is not claimed.
- **Contact regression checks pass** on desktop, mobile, small mobile and tablet: readable layout, no horizontal overflow/WebGL, native enquiry controls, conditional order number, mocked error/success handling, receiver hover and homepage-only hanging tagline. No real email is sent by this test.
- **TypeScript and optimized production build pass.** Database catalogue queries occur at request time, avoiding stale sample-product snapshots in a deployment build. Private admin data is excluded from builds.
- **Live Gmail SMTP connection and authentication pass.** One clearly labelled Contact submission from localhost was accepted by Gmail. This is provider acceptance, not a claim that inbox arrival was observed. The live test helper records acceptance locally and avoids sending a duplicate test email on rerun.
- Screenshots: `artifacts/commerce/checkout-*.png`, `success-*.png`, `admin-orders.png`; `artifacts/contact/contact-with-qr-*.png`, `qr-popup-*.png` and Contact regression captures.
- Machine-readable results: `artifacts/commerce/test-results.json`, `artifacts/contact/qr-test-results.json`.
- The completed admin studio and its remaining integration limits are documented in `docs/ADMIN_STUDIO.md`. Admin screenshots and the actual localhost service-check report are in `artifacts/admin/`. The admin palette is now blush/burgundy, with readable forms and explicit database error/retry states. Storefront layouts remain unchanged by this admin update.

## Remaining external configuration

Atlas authentication and database ping now pass after changing networks, activating the new IP entry and saving the updated database password. The real localhost admin connection also reports connected. `MONGODB_DNS_SERVERS` provides an optional process-only workaround for the remaining system SRV DNS failure; private localhost settings use public DNS, while example files leave this setting blank. TLS certificate verification remains enabled and Windows DNS settings were not changed. These live checks did not create orders or products; full checkout transactions were previously verified in the isolated integration suite. The app remains configured for Atlas.

The Gmail App Password is now saved only in ignored `.env.local`. `node scripts/check-email.mjs` verifies connection/authentication without exposing the password or sending email. The subsequent live localhost submission was accepted. Local Contact rate limiting uses process-local counters, independently of Atlas availability; Vercel uses shared database counters. No credentials appear in the example templates.

Cloudinary credentials are now saved in ignored `.env.local`. Account authentication and one real authenticated image upload passed; the returned image was fetched successfully. A private local receipt avoids duplicate verification uploads. Product CRUD tests remain isolated from Atlas.

Before the Git push, the old obfuscated `init` file was removed and `eslint.config.mjs` replaced with the documented Next flat configuration. Next development/build/start call Next directly. Private environment files, caches and screenshot artifacts are excluded from Git.
