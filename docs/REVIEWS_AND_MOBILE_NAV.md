# Product reviews and mobile navigation

Every existing product detail page now includes Customer reviews below the product details. An empty product asks for its first review and shows no invented rating or testimonial. The form accepts a name, 1–5 stars and a review. Submissions are stored in MongoDB's `reviews` collection as `pending`; successful submission explains that approval is required.

In **Admin → Reviews**, open Pending and choose Approve to publish a review on its own product page. Approved and Hidden tabs allow hiding or deleting submissions. Public feeds expose only the public name, rating, review, date and review ID; averages and totals include approved reviews only. The latest 20 approved reviews are displayed, and the admin shows up to 100 latest submissions per status. Reloading the product page fetches current review data without a rebuild.

The API validates product IDs, existing products, rating, text limits and request origin. A honeypot and shared production rate limiting reduce automated submissions. An indexed fingerprint prevents identical retries from creating duplicates. Moderation requires the existing admin session and same-origin checks. No purchase-verification badge is claimed.

Below 768px, the top header shows the existing logo/brand and cart. Fixed bottom navigation provides Home, Shop, Wishlist, Track and More; More contains About, Contact and WhatsApp. Wishlist opens the existing saved-products drawer through `/shop?saved=1`, using the existing localStorage favourites. The More dialog uses native focus trapping, Escape, backdrop dismissal and focus restoration. It closes on route changes or resizing to desktop. Safe-area spacing clears the device home indicator, product purchase bar and homepage category controls.

The mobile footer uses expandable Explore, Here to help and Say hello groups. All original desktop footer content and desktop navigation remain in place; mobile changes are scoped to the mobile media query. The hanging tagline stays homepage-only.

`scripts/verify-reviews-mobile-flow.mjs`, called by the isolated commerce suite, tests submission, moderation, public visibility, duplicate protection, validation, and responsive navigation/footer behavior. Its fixtures live only in the disposable integration database, never in Atlas. Screenshots are saved in `artifacts/reviews-mobile/`.
