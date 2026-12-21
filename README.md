# Sassy Charms

Next.js jewellery storefront and password-protected admin studio. The website runs on localhost; no deployment or domain purchase is required.

## Local development

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and add private Atlas, admin, Cloudinary and Gmail SMTP settings.
3. Run `npm run dev` and open `http://localhost:3000`.
4. Open `/studio-access-x7p9` to manage products, inventory, orders, coupons and Gifting Studio media/availability.

Keep credentials in ignored `.env.local`. The examples contain no secrets. Optional `MONGODB_DNS_SERVERS` addresses networks whose DNS rejects Atlas SRV lookups; leave blank to use system defaults. TLS verification stays enabled.

## Catalogue and checkout

Products, prices, stock, gallery images and variants come from MongoDB. Product photography is uploaded through Cloudinary or saved local image URLs. No bundled demo inventory or automatic stock-photo fallback is used. Empty/unavailable storage displays no products. Approved boutique and packaging artwork is separate from product inventory.

Checkout saves Pending/Unpaid orders with server-validated prices, stock, variants and coupons. WhatsApp support is optional. Admin manages order status; automatic order-confirmation email is not currently implemented. Gmail is used for Contact messages. Public tracking checks both order number and phone and omits private order fields.

Gifting Studio initially shows Coming Soon and blocks purchasing in both the UI and server-side order transaction. Images, optional video and future availability are managed under `/studio-access-x7p9/gifting`.

Under Admin → Discount Codes, enable **Show in website bar** to advertise a coupon above the storefront navbar. The latest selected active, unexpired code appears with its discount, minimum spend, expiry and a copy button. Other active/private codes remain unadvertised. Expired, disabled or unavailable promotions hide automatically.

## Checks

- `npm run build` — production build and TypeScript.
- `npm run test:commerce` — isolated temporary MongoDB replica-set and SMTP integration tests; does not seed Atlas.
- `node scripts/check-integrations.mjs` — read-only configured Atlas check.
- `node scripts/check-cloudinary.mjs` and `node scripts/check-email.mjs` — provider authentication checks.

Manual visual helpers under `scripts/` save local screenshots under ignored `artifacts/`. Helpers that require a populated catalogue should be run against a development database with actual products or the isolated integration server.

## Deployment later

The project is prepared for Vercel using Node.js routes. Internal navigation/API URLs are relative. Set `SITE_URL` and `NEXT_PUBLIC_SITE_URL` to the chosen origin only when deployment is authorized; private email configuration is independent of that domain. Configure Atlas access for the deployment environment. Do not commit credentials, database dumps, build output or local screenshots.

More details: [local setup](docs/LOCAL_SETUP.md), [admin studio](docs/ADMIN_STUDIO.md), [Gifting Studio](docs/GIFTING_STUDIO.md), [tracking](docs/TRACKING_PAGE.md).
