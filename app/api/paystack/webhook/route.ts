import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';
import { verifyTransaction } from '@/lib/paystack';
import { grantAccess } from '@/lib/access';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const signature = request.headers.get('x-paystack-signature');

    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
    }

    if (!verifyWebhookSignature(body, signature, secretKey)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(body);
    const eventType = event?.event;

    if (eventType !== 'charge.success') {
      return NextResponse.json({ status: 'ignored' });
    }

    const data = event.data;
    const reference = data?.reference as string;
    if (!reference) {
      return NextResponse.json({ status: 'ignored' });
    }

    const supabase = createServiceClient();

    const { data: existingPayment } = await supabase
      .from('payments')
      .select('id, status, amount, odds_id')
      .eq('reference', reference)
      .maybeSingle();

    if (existingPayment?.status === 'successful') {
      return NextResponse.json({ status: 'already_successful' });
    }

    if (!existingPayment) {
      const verification = await verifyTransaction(reference);
      if (!verification.status || verification.data.status !== 'success') {
        return NextResponse.json({ status: 'verification_failed' });
      }

      const oddsId = (verification.data.metadata as { odds_id?: string })?.odds_id || null;
      await supabase.from('payments').insert({
        odds_id: oddsId,
        reference,
        amount: verification.data.amount,
        currency: verification.data.currency,
        customer_email: verification.data.customer?.email || null,
        status: 'successful',
        paid_at: new Date().toISOString(),
      });

      if (oddsId) {
        await grantAccess(oddsId, reference);
      }
      return NextResponse.json({ status: 'success' });
    }

    const verification = await verifyTransaction(reference);
    if (
      verification.status &&
      verification.data.status === 'success' &&
      verification.data.amount === existingPayment.amount
    ) {
      await supabase
        .from('payments')
        .update({
          status: 'successful',
          customer_email: verification.data.customer?.email || null,
          paid_at: new Date().toISOString(),
        })
        .eq('reference', reference);

      if (existingPayment.odds_id) {
        await grantAccess(existingPayment.odds_id, reference);
      }
      return NextResponse.json({ status: 'success' });
    }

    await supabase
      .from('payments')
      .update({ status: 'failed' })
      .eq('reference', reference);

    return NextResponse.json({ status: 'verification_failed' });
  } catch (err) {
    console.error('Webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

function verifyWebhookSignature(
  payload: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) return false;
  const expected = crypto
    .createHmac('sha512', secret)
    .update(payload)
    .digest('hex');
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
