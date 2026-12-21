# Sassy Charms store studio

Open `http://localhost:3000/studio-access-x7p9`. Log in using `ADMIN_PASSWORD` from your private `.env.local`. The password is never displayed in the dashboard or API responses.

## Available screens

| Screen | What works |
| --- | --- |
| Dashboard | Real product, pending-order, active-discount and low-stock counts; latest five orders; quick actions |
| Products | Search, low/out-of-stock filters, create/edit/delete, main image and gallery controls, per-option prices/sizes/stock, automatic stock totals |
| Orders | Search by order ID/customer/phone, status filter, permitted status/payment updates, full order details and customer WhatsApp link |
| Discount codes | Create/edit/delete, percentage/fixed discounts, optional minimum and expiry, active switch |
| Connections | Authenticated Atlas ping, Cloudinary account check and SMTP authentication check; official business links |
| Gifting Studio | Coming Soon/Available status, open/closed artwork, optional unboxing video/poster and future products through the existing product editor |

The studio uses the storefront's blush, dusty rose and burgundy palette with readable forms, a responsive sidebar and touch targets. Storefront layouts, navigation and footer were not redesigned for this admin update.

Database outages produce a clear message instead of fake zero counts. Data pages provide a working retry action and a link to Connections. Saved records are never replaced with sample admin records. The app remains configured for Atlas, as requested.

## Product photos

Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `.env.local`, save the file and reload the development server if needed. Never enter credentials in an example file or share them in chat.

The main image is the first photo. Use the star control to promote a gallery photo. Removing a photo from the product form does not delete unrelated Cloudinary assets. Uploads are authenticated and accept JPG, PNG, WebP or AVIF up to 4 MB each, with a maximum of 10 photos per product in the editor. The server checks file size, supported type and file signature before uploading.

Sizes/colours use normal fields rather than JSON. A blank option price inherits the main product price. Changing an option's name or size preserves its ID. Total stock is calculated from option stock when options exist. For products without options, set total stock directly.

## Discounts and orders

Percentage discounts cannot exceed 100. Expiry dates are valid until the end of the selected day in Pakistan. Clearing optional expiry/minimum values now removes those restrictions. Duplicate codes and invalid discounts are rejected.

Order status controls show the current status and permitted next statuses. Delivered/cancelled orders are terminal. Cancellation still restores stock once. Payment state remains a separate control. If delivery is unknown, the order list clearly states that delivery is to be confirmed.

## Verified results

- **28 integration checks pass** against a disposable MongoDB replica set and local SMTP capture server. They cover commerce plus admin authentication, service diagnostics, upload rejection, product CRUD/gallery/options/filters, coupon CRUD/validation/expiry, order updates, Gifting Studio and logout.
- Admin screenshots cover 1440px, 768px, 390px and 320px widths, including login, dashboard, product editor, discounts, orders, order details and Connections. Final screenshots wait for sidebar transitions to finish and confirm no page-level horizontal overflow.
- TypeScript and optimized production build pass.
- Actual localhost login and Connections were checked with the saved application configuration. Atlas, Gmail SMTP and Cloudinary are all connected. Healthy dashboard and Gifting Studio screenshots were captured. Database error recovery was also verified earlier during the outage.
- A real authenticated Cloudinary upload succeeded and its returned image URL was fetched successfully. A private local receipt prevents duplicate verification uploads. Product CRUD tests remain isolated from Atlas; their separate upload UI tests intercept the Cloudinary response.

Results and screenshots: `artifacts/admin/`, `artifacts/commerce/test-results.json`.

## Remaining before live Atlas operation

1. Verify a clearly labelled development order and admin visibility against Atlas. Authentication, database ping and the real localhost admin connection now pass; the live connection checks did not create orders.
2. Add/review the saleable catalogue and inventory in Atlas once it connects. No sample seed was run against Atlas.

No additional public page was introduced or requested by this admin update. No deployment, domain purchase or payment gateway change was performed.

Useful checks:

```sh
node scripts/check-cloudinary.mjs
node scripts/check-email.mjs
node scripts/check-integrations.mjs
node scripts/verify-admin-localhost.mjs
npm run test:commerce
npm run build
```

`verify-admin-localhost.mjs` checks configured services without changing Atlas records. If Cloudinary is connected, it uploads one existing product image through the real authenticated route and records success under ignored `.cache/` to avoid duplicate verification assets. It never deletes existing images.
