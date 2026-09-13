import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';
import { verifyTransaction } from '@/lib/paystack';
import { grantAccess } from '@/lib/access';

// This route is called by Paystack after the customer completes checkout (frontend redirect).
// We do NOT trust this callback — we verify the transaction server-side using the secret key.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const reference = searchParams.get('reference');

  if (!reference) {
    return NextResponse.redirect(new URL('/payment/failed?error=missing_reference', request.url));
  }

  try {
    const supabase = createServiceClient();

    // Check if already successful (idempotency).
    const { data: existingPayment } = await supabase
      .from('payments')
      .select('id, status, odds_id, amount')
      .eq('reference', reference)
      .maybeSingle();

    if (existingPayment?.status === 'successful' && existingPayment.odds_id) {
      await grantAccess(existingPayment.odds_id, reference);
      return NextResponse.redirect(new URL('/payment/success', request.url));
    }

    if (!existingPayment) {
      return NextResponse.redirect(new URL('/payment/failed?error=not_found', request.url));
    }

    // Verify with Paystack server-side.
    const verification = await verifyTransaction(reference);

    if (
      verification.status &&
      verification.data.status === 'success' &&
      verification.data.amount === existingPayment.amount
    ) {
      // Mark payment as successful.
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

      return NextResponse.redirect(new URL('/payment/success', request.url));
    }

    // Verification failed.
    await supabase
      .from('payments')
      .update({ status: 'failed' })
      .eq('reference', reference);

    return NextResponse.redirect(new URL('/payment/failed?error=verification_failed', request.url));
  } catch (err) {
    console.error('Payment verification error:', err);
    return NextResponse.redirect(new URL('/payment/failed?error=server_error', request.url));
  }
}
