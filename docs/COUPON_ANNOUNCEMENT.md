# Website coupon bar

Admin → Discount Codes → Edit → **Active** and **Show in website bar** → Save Changes.

The selected eligible coupon appears above the storefront navbar, including the homepage, with its actual database discount, minimum spend and expiry in Pakistan time. Clicking the code copies it; customers apply it through the existing cart discount field. The bar does not silently change cart totals.

`showInBanner` is opt-in and false for existing codes until explicitly selected. When more than one code is selected, the most recently updated eligible code appears. Inactive, expired and unselected codes are excluded by `/api/coupons/announcement`; the response exposes only the public promotion terms. Database failures hide the bar instead of inventing a discount.

The client refreshes on tab focus/visibility and once per minute while visible, and hides the promotion at its expiry. The measured bar height offsets every header and the fixed homepage scene; a wrapping mobile bar does not cover navigation or the Shop title. There is no scrolling marquee or animation loop.

Verification: 30 isolated commerce/studio-access-x7p9 integration checks passed, including public/private promotion selection, active/expiry rules, admin editing, copy behavior and desktop/mobile announcement layout. Separate actual-offer layout checks passed at 1440, 390 and 320px. Artifacts are stored locally under ignored `artifacts/coupon-announcement/`. These tests created no Atlas coupons. The existing active live coupon was explicitly selected for the banner without changing its value, minimum or expiry.
