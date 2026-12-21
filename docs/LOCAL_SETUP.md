# Local development and integration setup

The storefront is prepared for localhost. No domain has been purchased and no deployment has been performed.

## Environment

Use `.env.local` for real values. `.env.example` documents setting names and contains no credentials. Never commit `.env.local` or share its contents. Restart the development server after changing environment values.

- `SITE_URL` and `NEXT_PUBLIC_SITE_URL`: `http://localhost:3000` during local development. Change these to the eventual HTTPS origin when deploying. Internal navigation and requests use relative paths.
- `MONGODB_URI`: private Atlas connection string. `MONGODB_DB=sassycharms` selects the database without changing the URI.
- `ADMIN_PASSWORD`: local admin login password. A unique value has been generated in `.env.local`; view it locally in your editor. Changing it invalidates existing admin sessions.
- `DELIVERY_CHARGE_PKR`: blank means delivery will be confirmed separately; `0` explicitly means free delivery. The receipt distinguishes merchandise total from the final total.
- `EMAIL_PROVIDER=smtp`: Gmail uses `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, official `SMTP_USER`, and a Gmail App Password in `SMTP_PASSWORD`. Gmail account configuration is independent of the website domain. Do not use the normal Gmail password. `EMAIL_FROM` is configured separately. Alternatively configure Resend with an allowed sender.
- `WHATSAPP_QR_PATH`: the supplied original is `public/images/WhatsAppQRImg.jpeg`; its value is `/images/WhatsAppQRImg.jpeg`. A static import supplies the same image by default so future Vercel functions do not need to inspect a runtime `public` directory. The original file is served without optimization, cropping or regeneration. Replacement files keep their original extension and use the matching setting.

Official business links are centralized in `lib/business.ts`.

## Start and check

```sh
npm install
npm run dev
node scripts/check-integrations.mjs
node scripts/check-email.mjs
node scripts/check-cloudinary.mjs
node scripts/verify-whatsapp-qr.mjs
npm run test:commerce
npm run build
```

The integration test uses an isolated local MongoDB replica set, a local SMTP capture server and a separate Next.js server on port 3102. It does not modify Atlas data or send real messages. Test output and desktop/mobile screenshots are in `artifacts/commerce/`.

The normal development server uses port 3000. `SC_TEST_RUN=1` selects a separate `.next-test` output directory for verification.

## Current integration limits

- Atlas authentication, database ping and the real localhost admin connection now pass after the network/IP/password updates. If the local resolver rejects SRV queries, set optional `MONGODB_DNS_SERVERS` to comma-separated trusted resolver IPs in private `.env.local`. This changes Node-process DNS resolution only, not Windows settings. Leave it blank to use system defaults on future deployments. TLS verification stays enabled. Connection checks did not create orders or products.
- The generated admin password is configured, but actual Atlas-backed admin data requires the connection to succeed.
- Gmail SMTP connection and authentication now pass with the locally saved App Password. One clearly labelled localhost Contact submission was accepted by Gmail. Inbox arrival must be checked in the Gmail account; no duplicate test email is sent automatically.
- The original official WhatsApp QR popup passes desktop, mobile, 320px and landscape checks. Tests verify its image bytes match the supplied file, the aspect ratio is preserved, the direct chat link is correct, and click/touch/Escape/backdrop/focus behavior works. A physical phone-camera scan has not been performed.
- The storefront displays only actual MongoDB catalogue records and their saved photography. Empty or unavailable storage returns no products; demo/sample products and their stock-photo sources have been removed. Add actual products through the admin. Sold-out products remain visible with purchasing disabled.
- Atlas remains the configured application database, as requested. No local database fallback has been enabled. Local development rate limiting uses a process-local counter so Contact email works while Atlas is unavailable; Vercel uses shared Atlas counters.
- The admin studio is available at `/studio-access-x7p9`, with connection checks at `/studio-access-x7p9/connections`. See `docs/ADMIN_STUDIO.md`. Cloudinary account/upload verification is pending because its three saved values are blank in the latest local check.

## Order behavior

Order placement requires a persisted MongoDB transaction. Prices, variants, coupons and stock are checked server-side. Idempotency keys prevent retries and parallel submissions from creating duplicate orders. Stock changes roll back on failure. Orders begin pending and unpaid. WhatsApp remains an optional action after the saved receipt appears.

Receipts require their HTTP-only access cookie. Order tracking returns limited status information after validating the order number and Pakistani mobile number. Admin pages and order APIs require authentication. Cancelling an eligible order restores its stock only once; cancelled orders cannot be reopened.

Indexes are created for unique order numbers, sparse unique idempotency keys, order creation time and rate-limit expiry. Orders store the validated customer details, selected product/variant snapshots, discount, delivery charge, status, payment status, request hash and private receipt token. Private access values are excluded from admin/public response DTOs.

## Future Vercel deployment

Do not deploy yet. When authorized later, set the private environment values in Vercel and configure Atlas access for that environment. Use Node.js runtime for MongoDB/email routes. Set the website origin variables to the deployment origin; no custom domain is needed for a preview. `VERCEL_URL` is an origin fallback. Configure the final domain only when one has been acquired and authorized.

The old obfuscated `init` file was removed and `eslint.config.mjs` replaced with the documented Next flat configuration. Development/build/start call Next directly. Do not restore the removed startup hook.
