# Gifting Studio artwork

Built-in imagegen edit mode was used, referencing the approved `public/images/cart/gift-box.webp`. No CLI image-generation fallback was used.

Prompt: Create a transparent open-box counterpart to the approved dusty-pink Sassy Charms gift box. Preserve the elevated front-right camera angle, footprint, pink material, lighting and branding. Remove the lid/bow, reveal blush velvet with a fine charm necklace, pearl bracelet and a ring inside their slots. Add small ivory/blush flowers at the lower edges. Use premium editorial product photography, real material detail and transparent alpha; no backdrop, UI, extra text or primitive geometry.

Original generated PNG: `artifacts/gifting/source/open-box.png`.
Optimized application asset: `public/images/gifting/open-box.webp`.
Closed artwork is reused unchanged from `public/images/cart/gift-box.webp`.

The artwork is an illustrative Coming Soon packaging preview, not a purchasable catalogue item. Actual future products remain managed separately in MongoDB/Cloudinary.

## Full generation prompt

Use case: precise-object-edit. Create a production-quality transparent PNG asset for an independently animated gift-unboxing on the Sassy Charms jewellery website. The input image is the approved CLOSED dusty-pink Sassy Charms gift box with burgundy satin ribbon. Produce its OPEN-BOX counterpart, viewed from the EXACT same front-right elevated camera angle, same scale, box footprint, lighting, dusty blush-pink material and front/base geometry. Remove the entire lid and bow from the image, revealing a realistic blush velvet lined opening containing a beautifully arranged fine gold charm necklace, a delicate pearl bracelet and a small ring in their proper velvet slots. All jewellery stays physically inside. Preserve the bottom/front face and original bottom silhouette so the original closed-box lid can animate above this base in CSS. Add a small tasteful spray of ivory/blush flowers with tiny green stems alongside the lower left and right edges of the box, without covering the jewellery. High-end editorial product photography, tactile paper, warm rose lighting, soft subtle grounding shadow, premium minimal Gen-Z brand mood. The open box is the main subject, not furniture. Keep transparent background with real alpha; no backdrop, no UI, no typography outside the small existing Sassy Charms branding, no detached lid anywhere, no cartoon geometry. Square composition, whole arrangement visible with a little breathing room.
