export type ProductBadge = 'New' | 'Hot' | 'Sale' | '';

export type ProductCategory =
  | 'rings'
  | 'couple-rings'
  | 'locket-sets'
  | 'hand-cuffs'
  | 'bracelets'
  | 'nails'
  | 'pendants'
  | 'waist-chains'
  | 'gifting-studio';

export type Product = {
  _id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  price: number;
  oldPrice?: number;
  couponEligible?: boolean;
  badge?: ProductBadge;
  rating: number;
  reviews?: number;
  imageUrl: string;
  gallery?: string[];
  description?: string;
  featured?: boolean;
  stockQuantity: number;
  availableForPurchase?: boolean;
  variants?: { id: string; label: string; size?: string; price?: number; stockQuantity: number }[];
};

export type CartItem = {
  lineId?: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
  variantId?: string;
  pairVariantId?: string;
  variantLabel?: string;
  size?: string;
};

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export type OrderItem = {
  productId?: string;
  slug?: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  variantId?: string;
  pairVariantId?: string;
  variantLabel?: string;
  size?: string;
};

export type Order = {
  orderNumber: string;
  status: OrderStatus;
  paymentStatus?: PaymentStatus;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  area?: string;
  city: string;
  items: OrderItem[];
  couponCode?: string;
  discountAmount?: number;
  subtotal: number;
  total: number;
  deliveryCharge?: number | null;
  notes?: string;
  stockRestored?: boolean;
  createdAt: string;
};
