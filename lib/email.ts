import { BUSINESS } from './business';
import { orderConfirmationEmail } from './order-email';
import type { Order } from './types';

async function smtpTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) throw new Error('EMAIL_NOT_CONFIGURED');
  const { default: nodemailer } = await import('nodemailer');
  const port = Number(process.env.SMTP_PORT || '465');
  return nodemailer.createTransport({ host: process.env.SMTP_HOST, port, secure: port === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }, connectionTimeout: 10000, socketTimeout: 15000 });
}

/** Verifies SMTP authentication without sending a message. */
export async function verifyContactEmail(): Promise<void> {
  const transport=await smtpTransport();
  try {await transport.verify();} finally {transport.close();}
}

type Mail = { to: string; replyTo: string; subject: string; text: string; html?: string };

async function deliver(mail: Mail): Promise<void> {
  const provider = process.env.EMAIL_PROVIDER || (process.env.SMTP_HOST ? 'smtp' : 'resend');
  if (provider === 'smtp') {
    const transport = await smtpTransport();
    try {
      const result = await transport.sendMail({ from: process.env.EMAIL_FROM || process.env.SMTP_USER, ...mail });
      if (!result.accepted?.length || result.rejected?.length) throw new Error('EMAIL_NOT_ACCEPTED');
    } finally { transport.close(); }
    return;
  }
  if (provider !== 'resend' || !process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) throw new Error('EMAIL_NOT_CONFIGURED');
  const { Resend } = await import('resend');
  const { data, error } = await new Resend(process.env.RESEND_API_KEY).emails.send({ from: process.env.EMAIL_FROM, ...mail });
  if (error || !data?.id) throw new Error('EMAIL_NOT_ACCEPTED');
}

export async function sendOrderConfirmationEmail(order: Order): Promise<void> {
  if (!order.email) return;
  await deliver({ to: order.email, replyTo: BUSINESS.email, ...orderConfirmationEmail(order) });
}

export async function sendContactEmail(input: { name: string; email: string; enquiryType: string; orderNumber?: string; message: string }): Promise<void> {
  const text = [`New ${BUSINESS.name} contact message`, '', `Name: ${input.name}`, `Email: ${input.email}`, `Topic: ${input.enquiryType}`, ...(input.orderNumber ? [`Order: ${input.orderNumber}`] : []), '', input.message].join('\n');
  await deliver({ to: BUSINESS.email, replyTo: input.email, subject: `[Contact] ${input.enquiryType} — ${input.name}`, text });
}
