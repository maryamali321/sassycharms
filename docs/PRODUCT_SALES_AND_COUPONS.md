# Product sales and coupon eligibility

## Product pricing

Open Admin → Products → Edit. **Price (Rs.)** is the selling price customers pay. Enable **On sale**, then enter a higher **Original price (Rs.)** to show a crossed-out price and automatic percentage-off badge. Other products remain at their own normal selling prices. Turning On sale off removes the original-price comparison; Price (Rs.) remains the amount charged, so change that field too if restoring a previous price. No existing product prices are changed automatically by this update.

Option prices continue to override the main selling price. A selected option displays a sale only when its actual price is below the product's original price; the displayed percentage uses the selected option's price. Misleading original prices at or below the main selling price are rejected by the admin API. Manual New/Hot badges remain available; sale badges are automatic.

**Allow coupons** defaults on for existing products. Turning it off excludes that product and all its options from every coupon. The product detail page explains when coupons are disabled.

## Coupon controls

Admin → Coupons → Add/Edit now supports:

- All products, selected categories, or selected products.
- Specific excluded products, which override the selected scope.
- Excluding products already on sale, or allowing coupons on sale prices.
- Existing active, expiry, amount/percentage, minimum-spend and website-bar controls.

Products with coupons disabled are always excluded. Both percentage discounts and fixed amounts apply only to the eligible subtotal. Fixed discounts are capped to that amount. Minimum spend also counts eligible items only. Delivery charges are never part of the eligible amount. For example, if a Rs. 10,000 bag contains Rs. 2,000 of eligible products, a 10% coupon takes Rs. 200 off.

Existing coupons default to their previous all-products behavior, with sale products allowed, except where the owner explicitly disables coupons on a product. No real coupon values, scopes or availability are changed by deploying the feature. The website bar describes restricted scope without exposing internal product ID lists. Cart rows identify eligible/excluded items after applying a coupon.

## Calculation and validation

The coupon preview receives product IDs, selected option IDs and quantities. It loads current catalogue prices, categories and eligibility from MongoDB and ignores client-supplied totals, price or eligibility flags. Duplicate lines are merged and quantities/options/stock are validated. Server prices update stale cart prices when checking a code. A quantity or content change clears an applied coupon, and pending checks are aborted if the bag changes.

Checkout independently recalculates the same eligibility rules and prices inside the existing stock transaction. Rejected coupons roll back stock updates and do not create orders. Product sale prices are applied first; the optional coupon is applied to eligible current prices afterward. This uses the existing Atlas configuration and needs no new environment variables.

The isolated commerce suite's `verify-discount-rules.mjs` helper covers admin sale toggles, scope/exclusion validation, product-level blocking, option-specific sale behavior, eligible minimum spend, fixed caps, database-priced previews, real transactional checkout, rollback, legacy defaults, cart recalculation and responsive admin layouts. Fixtures live only in the disposable test database; real Atlas products and coupons are not changed. Screenshots are saved in `artifacts/discount-rules/`.
