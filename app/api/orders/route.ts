import { after, NextResponse } from 'next/server';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { isMongoConfigured } from '@/lib/mongodb';
import { OrderError, parseOrderInput, placeOrder } from '@/lib/order-service';
import { rateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ message: 'Invalid request origin.' }, { status: 403 });
    const body = await request.json().catch(() => null);
    const input = parseOrderInput(body);
    if (!isMongoConfigured) return NextResponse.json({ message: 'Online ordering is not configured yet. Your bag has been kept. Please contact us for help.' }, { status: 503 });
    if (!await rateLimit(request, 'orders', 30)) return NextResponse.json({ message: 'Too many order attempts. Please wait a few minutes.' }, { status: 429 });
    const key = request.headers.get('Idempotency-Key') || '';
    const { order, replay } = await placeOrder(input, key);
    // Sent after responding: a mail problem must never fail or delay a saved order.
    if (!replay) after(async () => {
      try { await sendOrderConfirmationEmail(order); }
      catch (error) { console.error('[orders] Confirmation email failed:', order.orderNumber, error instanceof Error ? error.message : 'unknown'); }
    });
    const response = NextResponse.json({ orderNumber: order.orderNumber, successUrl: `/order-success/${order.orderNumber}` }, { status: replay ? 200 : 201, headers: { 'Cache-Control': 'no-store' } });
    response.cookies.set(`sc_order_${order.orderNumber}`, order.receiptToken, { httpOnly: true, secure: new URL(request.url).protocol === 'https:', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
    return response;
  } catch (error) {
    if (error instanceof OrderError) return NextResponse.json({ message: error.message }, { status: error.status });
    console.error('[orders] Creation failed:', error instanceof Error ? error.name : 'unknown');
    return NextResponse.json({ message: 'We could not save your order. Your bag has been kept. Please retry; the same attempt will not create a duplicate.' }, { status: 503 });
  }
}
