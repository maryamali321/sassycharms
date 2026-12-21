import { NextResponse } from 'next/server';
import { sendContactEmail } from '@/lib/email';
import { rateLimit } from '@/lib/rate-limit';

const topics = new Set(['General enquiry', 'My order', 'Product or sizing', 'Delivery', 'Returns or exchanges', 'Something else']);
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
    if (body.honeypot) return NextResponse.json({ message: 'Message could not be submitted.' }, { status: 400 });
    const { name, email, enquiryType, orderNumber, message } = body;
    if (typeof name !== 'string' || name.trim().length < 2 || name.length > 100 || /[\r\n]/.test(name)) return NextResponse.json({ message: 'Please enter your name (2–100 characters).' }, { status: 400 });
    if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ message: 'Please enter a valid email address.' }, { status: 400 });
    if (typeof enquiryType !== 'string' || !topics.has(enquiryType)) return NextResponse.json({ message: 'Please select an enquiry type.' }, { status: 400 });
    if (enquiryType === 'My order' && (typeof orderNumber !== 'string' || !orderNumber.trim() || orderNumber.length > 80)) return NextResponse.json({ message: 'Please provide your order number.' }, { status: 400 });
    if (typeof message !== 'string' || !message.trim() || message.length > 5000) return NextResponse.json({ message: 'Please write a message of up to 5,000 characters.' }, { status: 400 });
    if (!await rateLimit(request, 'contact', 5)) return NextResponse.json({ message: 'Please wait a few minutes before sending another message.' }, { status: 429 });
    await sendContactEmail({ name: name.trim(), email: email.trim(), enquiryType, orderNumber: typeof orderNumber === 'string' ? orderNumber.trim().slice(0,80) : undefined, message: message.trim() });
    return NextResponse.json({ message: 'Your message was submitted successfully.' });
  } catch (error) {
    const notConfigured = error instanceof Error && error.message === 'EMAIL_NOT_CONFIGURED';
    console.error('[contact]', notConfigured ? 'Email provider configuration is incomplete.' : 'Email submission failed.');
    return NextResponse.json({ message: notConfigured ? 'Email sending is not configured yet. Please email sassycharms12@gmail.com or contact us on WhatsApp.' : 'Your message was not sent. Please try again or contact us directly.' }, { status: 503 });
  }
}
