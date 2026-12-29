export const PAGE_SLUGS = ['privacy-policy', 'terms', 'faqs'] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];
export type FaqItem = { question: string; answer: string };
export type SitePage = {
  title: string;
  intro: string;
  /** Privacy and Terms text. Not used by FAQs. */
  body: string;
  /** FAQs only. */
  items: FaqItem[];
  align: 'left' | 'center';
  textSize: 'small' | 'medium' | 'large';
};

export const PAGE_LABELS: Record<PageSlug, string> = { 'privacy-policy': 'Privacy Policy', terms: 'Terms & Conditions', faqs: 'FAQs' };

export const isPageSlug = (value: unknown): value is PageSlug => PAGE_SLUGS.includes(value as PageSlug);

/** Starting text until the owner saves their own in the admin portal. */
export const PAGE_DEFAULTS: Record<PageSlug, SitePage> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    intro: 'What we collect when you shop with us, and why.',
    align: 'center',
    textSize: 'medium',
    items: [],
    body: `## What we collect
- **Orders:** your name, email address, phone number, delivery address, area and any order notes.
- **Contact form:** your name, email address, message and order number if you add one.
- **Reviews:** the name, rating and review you submit.

## How we use it
We use your details to prepare, confirm and deliver your order, to answer your messages and to show approved reviews. We do not sell your personal information.

## Who sees it
Your details are used by our team and by the services that help us run the store and deliver your parcel.

## Saved on your device
Your shopping bag and favourites are stored in your browser. A small cookie lets you view your order confirmation.

## Your choices
To see, correct or delete your details, [contact us](/contact).`,
  },
  terms: {
    title: 'Terms & Conditions',
    intro: 'The simple rules of shopping with Sassy Charms.',
    align: 'center',
    textSize: 'medium',
    items: [],
    body: `## Orders
An order is subject to stock availability. Our team may contact you to confirm it before dispatch.

## Prices and payment
Prices are in Pakistani Rupees. Cash on Delivery is available. Any delivery charge is shown at checkout or confirmed with you before dispatch.

## Delivery
We currently deliver in **Lahore only**.

## Product appearance
Colours can look slightly different in photos because of lighting and screens.

## Coupons
Some products are excluded from coupons. This is shown on the product page.

## Questions or problems
If something is wrong with your order, [contact us](/contact) as soon as possible.`,
  },
  faqs: {
    title: 'Frequently Asked Questions',
    intro: 'Quick answers before you shop.',
    align: 'center',
    textSize: 'medium',
    body: '',
    items: [
      { question: 'Where do you deliver?', answer: 'We currently deliver in Lahore only.' },
      { question: 'Can I pay cash on delivery?', answer: 'Yes, Cash on Delivery is available.' },
      { question: 'How do I track my order?', answer: 'Use the [Track Order](/track) page with your order number and checkout phone number.' },
      { question: 'How do I choose couple ring sizes?', answer: 'Select one size for him and one for her on the product page. The price is for the pair.' },
      { question: 'How should I care for my jewellery?', answer: 'Keep it away from water, perfume and lotions, and store it in its pouch when you are not wearing it.' },
    ],
  },
};
