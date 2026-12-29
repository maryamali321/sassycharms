'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Product } from '@/lib/types';
import { isGiftingLocked } from '@/lib/gifting-config';
import { findPair, pairGroups } from '@/lib/product-variants';

const STORAGE_KEY = 'saasycharms-cart';

type AppliedCoupon = { code: string; discountAmount: number;eligibleLineKeys?:string[] };

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  total: number;
  appliedCoupon: AppliedCoupon | null;
  addItem: (product: Product, quantity?: number, variantId?: string, pairVariantId?: string) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (coupon: AppliedCoupon) => void;
  clearCoupon: () => void;
  refreshPrices:(prices:{productId:string;variantId?:string;pairVariantId?:string;price:number}[])=>void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      // Hydrating client-only state from localStorage after mount avoids an
      // SSR/client markup mismatch — this must run once on mount, not derive
      // from props/state, so the usual "don't setState in an effect" advice
      // doesn't apply here.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (stored) {const saved:unknown=JSON.parse(stored);if(Array.isArray(saved))setItems(saved.filter((item):item is CartItem=>Boolean(item && typeof item.productId==='string' && /^[a-f\d]{24}$/i.test(item.productId))));}
    } catch {
      // ignore corrupt/unavailable storage, start with an empty cart
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage unavailable (e.g. private browsing) — cart just won't persist
    }
  }, [items, hydrated]);

  function addItem(product: Product, quantity = 1, variantId?: string, pairVariantId?: string) {
    if(isGiftingLocked(product)|| !/^[a-f\d]{24}$/i.test(product._id) || product.stockQuantity<=0 || !Number.isInteger(quantity) || quantity<1)return;
    const variant=product.variants?.find(option=>option.id===variantId);
    if(product.variants?.length && (!variant || variant.stockQuantity<=0)) return;
    const pair=findPair(product,variantId,pairVariantId);
    if(pairGroups(product) && (!pair || pair.stock<=0)) return;
    const lineId=pair?`${product._id}:${pair.his.id}:${pair.her.id}`:variant?`${product._id}:${variant.id}`:product._id;
    setAppliedCoupon(null);
    setItems((current) => {
      const existing = current.find((item) => (item.lineId || item.productId) === lineId);
      if (existing) {
        return current.map((item) =>
          (item.lineId || item.productId) === lineId ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...current,
        {
          productId: product._id,
          lineId,
          slug: product.slug,
          name: product.name,
          price: pair?.price ?? variant?.price ?? product.price,
          ...(pair ? {variantId:pair.his.id,pairVariantId:pair.her.id,variantLabel:pair.label} : variant ? {variantId:variant.id,variantLabel:variant.label,size:variant.size}:{}),
          imageUrl: product.imageUrl,
          quantity,
        },
      ];
    });
  }

  function removeItem(productId: string) {
    setAppliedCoupon(null);
    setItems((current) => current.filter((item) => (item.lineId || item.productId) !== productId));
  }

  function updateQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setAppliedCoupon(null);
    setItems((current) =>
      current.map((item) => ((item.lineId || item.productId) === productId ? { ...item, quantity } : item))
    );
  }

  function clearCart() {
    setItems([]);
    setAppliedCoupon(null);
  }

  const count = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );
  const total = Math.max(0, subtotal - (appliedCoupon?.discountAmount ?? 0));

  return (
    <CartContext.Provider
      value={{
        items,
        count,
        subtotal,
        total,
        appliedCoupon,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        applyCoupon: setAppliedCoupon,
        clearCoupon: () => setAppliedCoupon(null),
        refreshPrices:(prices)=>{setAppliedCoupon(null);setItems(current=>{let changed=false;const updated=current.map(item=>{const quoted=prices.find(price=>price.productId===item.productId&&(price.variantId||'')===(item.variantId||'')&&(price.pairVariantId||'')===(item.pairVariantId||''));if(quoted&&Number.isFinite(quoted.price)&&quoted.price>=0&&quoted.price!==item.price){changed=true;return {...item,price:quoted.price};}return item;});return changed?updated:current;});},
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
