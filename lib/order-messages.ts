import type { Order } from './types';

const rupees = (value: number) => `Rs. ${value.toLocaleString('en-PK')}`;

/** Items and totals in WhatsApp formatting (*bold*), shared by both directions of the chat. */
function summary(order: Order): string[] {
  const items = order.items.flatMap((item, index) => {
    const option = [item.variantLabel, item.size].filter(Boolean).join(' · ');
    return [
      `${index + 1}. *${item.name}*`,
      ...(option ? [`    Size / option: ${option}`] : []),
      `    Qty: ${item.quantity}  |  ${rupees(item.price * item.quantity)}`,
    ];
  });
  const delivery = order.deliveryCharge;
  return [
    '*ORDER DETAILS*', ...items, '',
    `Subtotal: ${rupees(order.subtotal)}`,
    ...(order.discountAmount ? [`Discount: - ${rupees(order.discountAmount)}`] : []),
    `Delivery: ${delivery == null ? 'To be confirmed' : rupees(delivery)}`,
    `*${delivery == null ? 'Total (excluding delivery)' : 'Total'}: ${rupees(order.total)}*`, '',
    '*DELIVERY ADDRESS*', order.customerName, order.phone, `${order.address}, ${order.area}, ${order.city}`,
  ];
}

/** The customer's message to the store after checkout. */
export function orderToStoreMessage(order: Order): string {
  return [
    'Hello Sassy Charms,', '', 'I have placed an order on your website.', '',
    `*Order ID:* ${order.orderNumber}`, '',
    ...summary(order), '',
    'Kindly confirm my order and delivery time. Thank you.',
  ].join('\n');
}

/** The store's message to the customer, opened from the admin order page. */
export function orderToCustomerMessage(order: Order): string {
  const pending = order.status === 'pending';
  return [
    `Dear ${order.customerName},`, '',
    pending ? 'Thank you for shopping with *Sassy Charms*. We have received your order.' : 'This is an update about your *Sassy Charms* order.', '',
    `*Order ID:* ${order.orderNumber}`,
    ...(pending ? [] : [`*Status:* ${order.status.charAt(0).toUpperCase()}${order.status.slice(1)}`]), '',
    ...summary(order), '',
    pending ? 'Please reply *CONFIRM* to confirm your order, or let us know if anything needs to be changed.' : 'If you have any questions, simply reply to this message.', '',
    'Warm regards,', 'Team Sassy Charms',
  ].join('\n');
}
