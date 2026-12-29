import type { Order } from './types';

const rupees = (value: number) => `Rs. ${value.toLocaleString('en-PK')}`;

/* Only basic symbols: four-byte emoji can arrive as "?" boxes through WhatsApp links. */
const LINE = '━━━━━━━━━━━━━━';

/** Items, totals and address in WhatsApp formatting (*bold*, _italic_), shared by both directions. */
function summary(order: Order): string[] {
  const items = order.items.flatMap(item => {
    const option = [item.variantLabel, item.size].filter(Boolean).join(' · ');
    return [
      `• *${item.name}*  × ${item.quantity}  —  ${rupees(item.price * item.quantity)}`,
      ...(option ? [`   _${option}_`] : []),
    ];
  });
  const delivery = order.deliveryCharge;
  return [
    LINE, '*YOUR ITEMS*', ...items,
    LINE,
    `Subtotal:  ${rupees(order.subtotal)}`,
    ...(order.discountAmount ? [`Discount:  - ${rupees(order.discountAmount)}`] : []),
    `Delivery:  ${delivery == null ? 'To be confirmed' : rupees(delivery)}`,
    `*TOTAL:  ${rupees(order.total)}*${delivery == null ? '  _(+ delivery)_' : ''}`,
    'Payment:  Cash on Delivery',
    LINE, '*DELIVER TO*', order.customerName, order.phone, [order.address, order.area, order.city].filter(Boolean).join(', '),
    LINE,
  ];
}

/** The customer's message to the store after checkout. */
export function orderToStoreMessage(order: Order): string {
  return [
    '✨ *SASSY CHARMS — NEW ORDER* ✨', '',
    `Order ID: *${order.orderNumber}*`,
    ...summary(order), '',
    'Hi! Please confirm my order and delivery time. Thank you ♡',
  ].join('\n');
}

/** The store's message to the customer, opened from the admin order page. */
export function orderToCustomerMessage(order: Order): string {
  const pending = order.status === 'pending';
  return [
    '✨ *SASSY CHARMS* ✨', '',
    `Dear ${order.customerName},`,
    pending ? 'Thank you for your order! Here are your details.' : 'Here is an update about your order.', '',
    `Order ID: *${order.orderNumber}*`,
    ...(pending ? [] : [`Status: *${order.status.charAt(0).toUpperCase()}${order.status.slice(1)}*`]),
    ...summary(order), '',
    pending ? 'Please reply *CONFIRM* to confirm your order, or tell us what to change.' : 'Any questions? Just reply to this message.', '',
    'With love,', '*Team Sassy Charms* ♡',
  ].join('\n');
}
