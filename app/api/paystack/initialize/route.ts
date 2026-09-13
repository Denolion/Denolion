import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';
import { initializeTransaction, generateReference } from '@/lib/paystack';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { oddsId } = body as { oddsId?: string };

    if (!oddsId) {
      return NextResponse.json({ error: 'Missing odds ID' }, { status: 400 });
    }

    const supabase = createServiceClient();

    // Fetch the odds from the database — NEVER trust client-supplied price.
    const { data: odds, error: oddsError } = await supabase
      .from('daily_odds')
      .select('id, title, price, currency, is_active')
      .eq('id', oddsId)
      .maybeSingle();

    if (oddsError || !odds) {
      return NextResponse.json({ error: 'Odds not found' }, { status: 404 });
    }

    if (!odds.is_active) {
      return NextResponse.json({ error: 'These odds are not available' }, { status: 400 });
    }

    const reference = generateReference();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const callbackUrl = `${siteUrl}/api/paystack/verify?reference=${reference}`;

    // Create a pending payment record.
    await supabase.from('payments').insert({
      odds_id: odds.id,
      reference,
      amount: odds.price,
      currency: odds.currency,
      status: 'pending',
    });

    const result = await initializeTransaction({
      email: 'customer@denolion.com',
      amount: odds.price,
      currency: odds.currency,
      reference,
      callback_url: callbackUrl,
      metadata: {
        odds_id: odds.id,
        title: odds.title,
      },
    });

    if (!result.status) {
      // Mark as failed if initialization fails.
      await supabase
        .from('payments')
        .update({ status: 'failed' })
        .eq('reference', reference);

      return NextResponse.json(
        { error: result.message || 'Payment initialization failed' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      reference: result.data.reference,
      authorization_url: result.data.authorization_url,
    });
  } catch (err) {
    console.error('Payment initialization error:', err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
