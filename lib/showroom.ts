export type ShowroomProduct = { id: string; slug: string; name: string; price: number; image: string; category: string; soldOut: boolean; contain?: boolean };

/** Nail product photos sit on pink satin, so the homepage arch uses a copy of one of them on a maroon background. */
export const SHOWROOM_OVERRIDES: Record<string, ShowroomProduct> = {
  nails: { id: 'showroom-nails', slug: '', name: 'Nails', price: 0, image: '/images/showroom/nails-hand.webp', category: 'nails', soldOut: false },
};

/** Shown for a collection that has no products yet. It is a catalogue picture, not an item for sale. */
export const SHOWROOM_PLACEHOLDERS: Record<string, ShowroomProduct> = {
  'waist-chains': { id: 'placeholder-waist-chains', slug: '', name: 'Waist Chains', price: 0, image: '/images/about/products/waist-chains.webp', category: 'waist-chains', soldOut: false, contain: true },
};

/** Same-origin resized copy, so WebGL can use the photo without cross-origin problems. */
export const showroomImage = (src: string) => `/_next/image?url=${encodeURIComponent(src)}&w=640&q=75`;
