// Pure, client-safe constant — kept separate from lib/products.ts so client
// components can import it without pulling the MongoDB driver into the browser bundle.
export const CATEGORIES = [
  { label: 'All',                    value: 'all' },
  { label: 'Rings',                  value: 'rings' },
  { label: 'Couple Rings',           value: 'couple-rings' },
  { label: '3-Piece Locket Sets',    value: 'locket-sets' },
  { label: 'Hand Cuffs',             value: 'hand-cuffs' },
  { label: 'Bracelets',              value: 'bracelets' },
  { label: 'Nails',                  value: 'nails' },
  { label: 'Pendants',               value: 'pendants' },
  { label: 'Waist Chains',           value: 'waist-chains' },
  { label: 'Gifting Studio',         value: 'gifting-studio' },
] as const;

export type CategoryValue = (typeof CATEGORIES)[number]['value'];
