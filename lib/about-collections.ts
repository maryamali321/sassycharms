/** Replace these transparent cutouts without changing cabinet geometry or animation. */
export const ABOUT_COLLECTIONS = [
  { id: 'rings', label: 'Rings', line: 'Stack a little personality.', image: 'rings.webp', alt: 'Gold and silver rings from the catalogue' },
  { id: 'couple-rings', label: 'Couple Rings', line: 'A little promise, for two.', image: 'couple-rings.webp', alt: 'A pair of gold bands from the catalogue' },
  { id: 'bracelets', label: 'Bracelets', line: 'Good energy. On your wrist.', image: 'bracelets.webp', alt: 'Crystal gold bracelet from the catalogue' },
  { id: 'pendants', label: 'Pendants', line: 'Keep your favourites close.', image: 'pendants.webp', alt: 'Blue-green gemstone pendant and gold chain' },
  { id: 'hand-cuffs', label: 'Hand Cuffs', line: 'A statement, without a word.', image: 'hand-cuffs.webp', alt: 'Wide crystal gold cuff from the catalogue' },
  { id: 'locket-sets', label: 'Locket Sets', line: 'Made to go together.', image: 'locket-sets.webp', alt: 'Pearl strand and blue gemstone earrings from the catalogue' },
  { id: 'nails', label: 'Nails', line: 'The finishing touch.', image: 'nails.webp', alt: 'Glossy black and tortoiseshell nail designs from the catalogue' },
  { id: 'waist-chains', label: 'Waist Chains', line: 'Your outfit’s little secret.', image: 'waist-chains.webp', alt: 'Fine gold chain from the catalogue' },
] as const;

export type AboutCollection = (typeof ABOUT_COLLECTIONS)[number];
