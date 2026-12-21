/** Client-safe defaults. Availability is verified again against MongoDB at checkout. */
export type GiftingSettings={availability:'coming-soon'|'available';openImageUrl:string;closedImageUrl:string;videoUrl:string;posterUrl:string};
export const GIFTING_DEFAULTS:GiftingSettings={availability:'coming-soon',openImageUrl:'/images/gifting/open-box.webp',closedImageUrl:'/images/cart/gift-box.webp',videoUrl:'',posterUrl:'/images/gifting/open-box.webp'};
export const GIFTING_FEATURES=['Personalized gifts','Customized jewellery','Jewellery bouquets','Gift boxes','Hampers','Curated gift baskets'] as const;
export function isGiftingLocked(product:{category:string;availableForPurchase?:boolean}):boolean{return product.category==='gifting-studio' && product.availableForPurchase!==true;}
