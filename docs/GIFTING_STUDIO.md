# Gifting Studio

Implemented on the existing homepage and Explore page. No new public page or deployment was introduced. Gifting Studio follows Waist Chains; the other eight homepage experiences and storefront navigation/footer retain their existing design.

## Preview and availability

- Homepage: `/?category=gifting-studio`
- Explore: `/shop?category=gifting-studio`
- Admin: `/studio-access-x7p9/gifting`

The default is **Coming Soon**, headed **Made just for you.** The preview covers personalized gifts, customized jewellery, jewellery bouquets, gift boxes, hampers and curated gift baskets. Future gift products stay hidden from the Explore grid while locked. Product buttons and cart additions are disabled, and checkout independently checks canonical database availability inside the order transaction. A forged client payload cannot bypass the lock.

The unboxing uses optimized transparent photographs and CSS transforms rather than new WebGL geometry. It opens/closes automatically while visible, responds immediately to its button, pauses offscreen or in a hidden tab, and supports reduced motion. Optional admin-configured video follows the same visibility rules. A direct homepage Gifting preview does not initialize the existing WebGL showroom; selecting another category restores its original scene.

## Admin and storage

The Gifting Studio admin screen manages open/closed artwork, optional video/poster and Coming Soon/Available status. Media uploads use the existing authenticated Cloudinary endpoint, limited to supported file signatures and 4 MB per file. Configuration is stored in MongoDB `category_settings`, document `_id: "gifting-studio"`. Future products use the existing product editor with category `gifting-studio`; product pricing, variants and stock remain in the normal catalogue.

To launch later, connect Atlas/Cloudinary, upload approved media, create the actual products, then explicitly save **Available** in Gifting Studio. No credentials or production domain were added. Internal links and API calls remain relative.

## Explore reference

The attached brief's compact editorial layout is implemented: short hero, one category pill bar, search/filter/sort, favourite controls, compact outlined shopping actions, responsive four/three/two-column cards and a Gifting Studio banner above the existing footer.

The demo catalogue, its stock-photo URLs and sample-only image substitutions have been removed. Explore displays actual MongoDB products with their saved local/Cloudinary photos. Missing product photos show an honest unavailable label rather than a different jewellery item. Approved boutique and packaging artwork remains decorative and separate from the saleable catalogue.

## Artwork

The approved existing closed-box image is reused unchanged. Its open counterpart was generated in built-in imagegen edit mode and optimized to WebP. It is an illustrative Coming Soon packaging preview, separate from actual products. See [artwork provenance and prompt](./ARTWORK_NOTES.md).

## Verification — 21 December 2026

- **28 real localhost integration check groups passed**, including MongoDB transactions, checkout regression checks, persisted gift availability/media, purchase tampering/rollback, admin controls, search/filter/sort/favourites, variant routing, automatic/manual unboxing and offscreen/reduced-motion behavior.
- These database tests used an isolated disposable MongoDB replica set. They did not replace the app's Atlas configuration or write test records to Atlas. Cloudinary upload UI was intercepted; it was not a live upload claim.
- Desktop/tablet/mobile/small-mobile visual checks passed at widths 1440, 900, 390 and 320. Actual rendered screenshots were reviewed; category visibility on mobile, badge positioning, compact buttons and toolbar wrapping were corrected. No horizontal overflow or browser page errors remained in the visual checks.
- Screenshots: `artifacts/gifting/explore-*.png`, `gifting-explore-*.png`, `gifting-home-*.png`, and `artifacts/admin/live-gifting-*.png`.
- Results: `artifacts/commerce/test-results.json`, `artifacts/gifting/integration-verification.json`, `artifacts/gifting/visual-verification.json`.
- Isolated production build and TypeScript checks passed. No deployment was performed.

Latest live integration diagnostics report **Atlas connected**, **Cloudinary connected**, and **Gmail connected**. Real Atlas authentication/ping and the localhost admin connection passed; a real authenticated Cloudinary image upload and retrieval also passed. Live category settings were not changed by the connection verification. Purchasing still defaults to Coming Soon. The app remains configured for Atlas as requested.
