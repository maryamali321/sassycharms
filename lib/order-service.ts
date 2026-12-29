import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { ObjectId, type ClientSession } from 'mongodb';
import { getDb, getMongoClient, ensureCommerceIndexes } from './mongodb';
import { validateCoupon, type CouponDoc,type CouponLine } from './coupons';
import {isProductOnSale} from './product-pricing';
import {findPair,pairGroups} from './product-variants';
import { normalizePakistanPhone } from './phone';
import { isCitySupported, DELIVERY_ERROR_MESSAGE } from './delivery';
import { businessWhatsApp } from './business';
import { isGiftingAvailable } from './gifting';
import type { Order, OrderItem, Product } from './types';

export class OrderError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}
export type RequestedItem = { productId: string; variantId?: string; pairVariantId?: string; quantity: number };
export type OrderInput = { items: RequestedItem[]; customerName: string; phone: string; address: string; area: string; city: string; notes: string; couponCode: string };
export type OrderDocument = Order & { _id: ObjectId; idempotencyKey: string; requestHash: string; receiptToken: string; updatedAt?: string };
type ProductDocument = Omit<Product, '_id'> & { _id: ObjectId };
const text = (value: unknown, max: number) => typeof value === 'string' ? value.trim().slice(0, max) : '';

export function parseOrderInput(body: unknown): OrderInput {
  if (!body || typeof body !== 'object') throw new OrderError('Invalid order details.');
  const data = body as Record<string, unknown>;
  const customerName = text(data.customerName, 100);
  const phone = normalizePakistanPhone(text(data.phone, 30));
  const address = text(data.address, 500);
  const area = text(data.area, 120);
  if (customerName.length < 2) throw new OrderError('Please enter your full name.');
  if (!phone) throw new OrderError('Enter a valid Pakistani mobile number, such as 03xx xxxxxxx.');
  if (address.length < 10) throw new OrderError('Please enter your complete delivery address.');
  if (area.length < 2) throw new OrderError('Please enter your area or locality.');
  if (!isCitySupported(text(data.city, 100))) throw new OrderError(DELIVERY_ERROR_MESSAGE, 422);
  return { items:parseRequestedItems(data.items), customerName, phone, address, area, city: 'Lahore', notes: text(data.notes, 1500), couponCode: text(data.couponCode, 60).toUpperCase() };
}

export function parseRequestedItems(items:unknown):RequestedItem[]{
  if (!Array.isArray(items) || !items.length || items.length > 30) throw new OrderError('Your bag must contain between 1 and 30 products.');
  const merged = new Map<string, RequestedItem>();
  for (const raw of items) {
    if (!raw || typeof raw !== 'object') throw new OrderError('Invalid product in your bag.');
    const item = raw as Record<string, unknown>;
    if (typeof item.productId !== 'string' || !/^[a-f\d]{24}$/i.test(item.productId)) throw new OrderError('A product is unavailable. Please refresh your bag.');
    if (!Number.isInteger(item.quantity) || Number(item.quantity) < 1 || Number(item.quantity) > 99) throw new OrderError('Product quantities must be whole numbers between 1 and 99.');
    if (item.variantId !== undefined && (typeof item.variantId !== 'string' || item.variantId.length > 80)) throw new OrderError('Invalid product option.');
    if (item.pairVariantId !== undefined && (typeof item.pairVariantId !== 'string' || item.pairVariantId.length > 80)) throw new OrderError('Invalid product option.');
    const variantId = text(item.variantId, 80) || undefined;
    const pairVariantId = text(item.pairVariantId, 80) || undefined;
    const productId = item.productId.toLowerCase();
    const key = `${productId}:${variantId || ''}:${pairVariantId || ''}`;
    const quantity = (merged.get(key)?.quantity ?? 0) + Number(item.quantity);
    if (quantity > 99) throw new OrderError('Too many units of the same product.');
    merged.set(key, { productId, quantity, ...(variantId ? { variantId } : {}), ...(pairVariantId ? { pairVariantId } : {}) });
  }
  return [...merged.values()].sort((a,b) => `${a.productId}:${a.variantId}`.localeCompare(`${b.productId}:${b.variantId}`));
}

export function configuredDeliveryCharge(): number | null {
  const raw = process.env.DELIVERY_CHARGE_PKR;
  if (!raw?.trim()) return null;
  const amount = Number(raw);
  if (!Number.isFinite(amount) || amount < 0 || amount > 100000) throw new Error('Invalid DELIVERY_CHARGE_PKR configuration.');
  return Math.round(amount * 100) / 100;
}

export function publicOrder(order: OrderDocument): Order {
  const { orderNumber, status, paymentStatus, customerName, phone, address, area, city, items, couponCode, discountAmount, subtotal, total, deliveryCharge, notes, createdAt } = order;
  return { orderNumber, status, paymentStatus: paymentStatus || 'unpaid', customerName, phone, address, area, city, items, couponCode, discountAmount, subtotal, total, deliveryCharge: deliveryCharge ?? null, notes, createdAt };
}

export function orderWhatsApp(order: Order): string {
  return businessWhatsApp([
    'Hi Sassy Charms!', '', 'I have placed an order through your website.', '',
    `Order ID: ${order.orderNumber}`, `Customer Name: ${order.customerName}`, '', 'My Order:',
    ...order.items.flatMap(item => [`${item.name} × ${item.quantity}`, ...[item.variantLabel, item.size].filter(Boolean).map(String), `Rs. ${(item.price * item.quantity).toLocaleString('en-PK')}`]), '',
    `Subtotal: Rs. ${order.subtotal.toLocaleString('en-PK')}`, `Discount: Rs. ${(order.discountAmount || 0).toLocaleString('en-PK')}`,
    `Delivery: ${order.deliveryCharge == null ? 'To be confirmed' : `Rs. ${order.deliveryCharge}`}`,
    `${order.deliveryCharge == null ? 'Merchandise total' : 'Total'}: Rs. ${order.total.toLocaleString('en-PK')}`, '', 'Please confirm my order and delivery details.', '', 'Thank you!',
  ].join('\n'));
}

export async function placeOrder(input: OrderInput, idempotencyKey: string): Promise<{ order: OrderDocument; replay: boolean }> {
  if (!/^[a-zA-Z\d_-]{16,120}$/.test(idempotencyKey)) throw new OrderError('Missing order retry key. Please refresh checkout.');
  await ensureCommerceIndexes();
  const db = await getDb();
  const orders = db.collection<OrderDocument>('orders');
  const requestHash = createHash('sha256').update(JSON.stringify(input)).digest('hex');
  const existing = await orders.findOne({ idempotencyKey });
  const replay = (order: OrderDocument) => {
    if (order.requestHash !== requestHash) throw new OrderError('This checkout was already used for different details. Start a new checkout.', 409);
    return { order, replay: true };
  };
  if (existing) return replay(existing);
  const client = await getMongoClient();
  const session = client.startSession();
  try {
    const order = await session.withTransaction(async () => {
      const duplicate = await orders.findOne({ idempotencyKey }, { session });
      if (duplicate) return replay(duplicate).order;
      const items: OrderItem[] = [];
      const couponLines:CouponLine[]=[];
      for (const requested of input.items) {
        const product = await db.collection<ProductDocument>('products').findOne({ _id: new ObjectId(requested.productId) }, { session });
        if (!product) throw new OrderError('A product in your bag is no longer available.', 409);
        if(product.category==='gifting-studio' && !await isGiftingAvailable(session))throw new OrderError('Gifting Studio is coming soon. These pieces are not available to purchase yet.',409);
        const variant = product.variants?.find(option => option.id === requested.variantId);
        if (product.variants?.length && !variant) throw new OrderError(`Please select an available option for ${product.name}.`, 422);
        if (requested.variantId && !variant) throw new OrderError(`The selected option for ${product.name} is unavailable.`, 409);
        const pair = findPair(product, requested.variantId, requested.pairVariantId);
        if (pairGroups(product) ? !pair : requested.pairVariantId) throw new OrderError(`Please remove ${product.name} from your bag and choose both sizes again.`, 422);
        const price = pair?.price ?? variant?.price ?? product.price;
        if (!Number.isFinite(price) || price < 0) throw new OrderError('A product price is unavailable.', 409);
        // A pair takes one unit from each ring size; the transaction rolls both back if either is short.
        for (const option of pair ? [pair.his, pair.her] : [variant]) {
          const query = { _id: product._id, stockQuantity: { $gte: requested.quantity }, ...(option ? { variants: { $elemMatch: { id: option.id, stockQuantity: { $gte: requested.quantity } } } } : {}) };
          const update = { $inc: { stockQuantity: -requested.quantity, ...(option ? { 'variants.$.stockQuantity': -requested.quantity } : {}) } };
          const updated = await db.collection<ProductDocument>('products').updateOne(query, update, { session });
          if (updated.modifiedCount !== 1) throw new OrderError(`Not enough stock for ${product.name}. Please update your bag.`, 409);
        }
        items.push({ productId: requested.productId, slug: product.slug, name: product.name, quantity: requested.quantity, price: Math.round(price * 100) / 100, imageUrl: product.imageUrl, ...(pair ? { variantId: pair.his.id, pairVariantId: pair.her.id, variantLabel: pair.label } : variant ? { variantId: variant.id, variantLabel: variant.label, size: variant.size } : {}) });
        couponLines.push({productId:requested.productId,category:product.category,price:Math.round(price*100)/100,quantity:requested.quantity,couponEligible:product.couponEligible!==false,onSale:isProductOnSale(product,price)});
      }
      const subtotal = Math.round(items.reduce((sum,item) => sum + item.price * item.quantity, 0) * 100) / 100;
      let discountAmount = 0;
      if (input.couponCode) {
        const coupon = await db.collection<CouponDoc>('coupons').findOne({ code: input.couponCode }, { session });
        const result = validateCoupon(coupon, subtotal,couponLines);
        if (!result.valid) throw new OrderError(result.message || 'Invalid discount code.');
        discountAmount = Math.min(subtotal, result.discountAmount);
      }
      const deliveryCharge = configuredDeliveryCharge();
      const created: OrderDocument = { _id: new ObjectId(), orderNumber: `SC-${randomUUID().replaceAll('-', '').slice(0,16).toUpperCase()}`, idempotencyKey, requestHash, receiptToken: randomBytes(32).toString('base64url'), status: 'pending', paymentStatus: 'unpaid', customerName: input.customerName, phone: input.phone, address: input.address, area: input.area, city: 'Lahore', notes: input.notes, couponCode: input.couponCode || undefined, items, subtotal, discountAmount, deliveryCharge, total: Math.round((subtotal - discountAmount + (deliveryCharge || 0)) * 100) / 100, createdAt: new Date().toISOString(), stockRestored: false };
      await orders.insertOne(created, { session });
      return created;
    }, { readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' } });
    if (!order) throw new Error('Order transaction did not complete.');
    return { order, replay: false };
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      const duplicate = await orders.findOne({ idempotencyKey });
      if (duplicate) return replay(duplicate);
    }
    throw error;
  } finally { await session.endSession(); }
}

export async function restoreOrderStock(order: OrderDocument, session: ClientSession) {
  if (order.stockRestored) return;
  const db = await getDb();
  for (const item of order.items) {
    if (!item.productId || !ObjectId.isValid(item.productId)) continue;
    for (const variantId of item.pairVariantId ? [item.variantId, item.pairVariantId] : [item.variantId]) {
      await db.collection('products').updateOne({ _id: new ObjectId(item.productId), ...(variantId ? { 'variants.id': variantId } : {}) }, { $inc: { stockQuantity: item.quantity, ...(variantId ? { 'variants.$.stockQuantity': item.quantity } : {}) } }, { session });
    }
  }
}
