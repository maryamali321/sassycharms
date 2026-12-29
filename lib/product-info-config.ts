export type InfoSection = { title: string; body: string };

/** Shown under every product until the owner saves their own text in the admin portal. */
export const PRODUCT_INFO_DEFAULTS: InfoSection[] = [
  {
    title: 'The little details',
    body: 'Each piece is inspected before packing to make sure it reaches you looking perfect. If you have any questions about your order, just message us on WhatsApp.',
  },
  {
    title: 'Keep it sparkling',
    body: 'Store in the pouch provided when not wearing. Avoid contact with water, perfume, and lotions. Remove before swimming or sleeping to keep the finish looking new for longer.',
  },
  {
    title: 'Delivery & payment',
    body: 'We currently deliver in Lahore only. Cash on Delivery is available. Our team will confirm your order and delivery timeline with you directly.',
  },
];
