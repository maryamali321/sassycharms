import { BUSINESS } from './business';
import type { Order } from './types';

const rupees = (value: number) => `Rs. ${value.toLocaleString('en-PK')}`;
const escape = (value: string) => value.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);
const optionOf = (item: Order['items'][number]) => [item.variantLabel, item.size].filter(Boolean).join(' · ');

/** "You have placed an order" email, as styled HTML with a plain-text copy. */
export function orderConfirmationEmail(order: Order) {
  const delivery = order.deliveryCharge == null ? 'To be confirmed' : rupees(order.deliveryCharge);
  const totals: [string, string][] = [
    ['Subtotal', rupees(order.subtotal)],
    ...(order.discountAmount ? [['Discount', `- ${rupees(order.discountAmount)}`] as [string, string]] : []),
    ['Delivery', delivery],
    [order.deliveryCharge == null ? 'Total (excluding delivery)' : 'Total', rupees(order.total)],
  ];
  const address = `${order.address}, ${order.area}, ${order.city}`;
  const intro = 'You have placed an order with Sassy Charms. Our team will contact you to confirm it.';

  const text = [
    `Dear ${order.customerName},`, '', intro, '', `Order ID: ${order.orderNumber}`, '',
    ...order.items.map(item => `- ${item.name}${optionOf(item) ? ` (${optionOf(item)})` : ''} x ${item.quantity}: ${rupees(item.price * item.quantity)}`),
    '', ...totals.map(([label, value]) => `${label}: ${value}`),
    '', 'Payment: Cash on Delivery', `Delivery address: ${address}`, `Phone: ${order.phone}`,
    '', `Questions? Reply to this email or WhatsApp us on ${BUSINESS.phone}.`, '', 'Team Sassy Charms',
  ].join('\n');

  const row = (label: string, value: string, strong = false) => `<tr><td style="padding:6px 0;${strong ? 'font-weight:bold;' : ''}">${label}</td><td style="padding:6px 0;text-align:right;white-space:nowrap;${strong ? 'font-weight:bold;' : ''}">${value}</td></tr>`;
  const html = `<div style="background:#f8eff1;padding:24px 12px;font-family:Arial,sans-serif;color:#4d0e13;font-size:15px;line-height:1.6">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:28px 24px">
<h1 style="font-family:Georgia,serif;font-size:26px;margin:0 0 16px">You have placed an order</h1>
<p>Dear ${escape(order.customerName)},</p><p>${intro}</p>
<p><strong>Order ID:</strong> ${escape(order.orderNumber)}</p>
<table role="presentation" style="width:100%;border-collapse:collapse;border-top:1px solid #f1d9e3">
${order.items.map(item => row(`${escape(item.name)} × ${item.quantity}${optionOf(item) ? `<br><span style="font-size:13px">${escape(optionOf(item))}</span>` : ''}`, rupees(item.price * item.quantity))).join('')}
</table>
<table role="presentation" style="width:100%;border-collapse:collapse;border-top:1px solid #f1d9e3">
${totals.map(([label, value], index) => row(label, value, index === totals.length - 1)).join('')}
</table>
<p><strong>Payment:</strong> Cash on Delivery<br><strong>Delivery address:</strong> ${escape(address)}<br><strong>Phone:</strong> ${escape(order.phone)}</p>
<p>Questions? Reply to this email or WhatsApp us on ${BUSINESS.phone}.</p>
<p>Team Sassy Charms</p>
</div></div>`;

  return { subject: `Your Sassy Charms order ${order.orderNumber}`, text, html };
}
