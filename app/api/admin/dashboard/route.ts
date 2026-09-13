import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase';

export async function GET() {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServiceClient();

  const today = new Date().toISOString().slice(0, 10);

  const [todayOddsRes, paymentsRes, settingsRes] = await Promise.all([
    supabase
      .from('daily_odds')
      .select('id, title, price, currency, publish_date, is_active')
      .eq('publish_date', today)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('payments')
      .select('id, reference, amount, currency, status, customer_email, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
    supabase.from('settings').select('currency').limit(1).maybeSingle(),
  ]);

  const successfulPayments = paymentsRes.data?.filter((p) => p.status === 'successful') || [];
  const totalRevenue = successfulPayments.reduce((sum, p) => sum + p.amount, 0);

  const { count: totalUnlocks } = await supabase
    .from('payments')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'successful');

  return NextResponse.json({
    todayOdds: todayOddsRes.data,
    stats: {
      successfulPayments: successfulPayments.length,
      totalRevenue,
      revenueCurrency: settingsRes.data?.currency || 'KES',
      totalUnlocks: totalUnlocks || 0,
      totalViews: 0,
    },
    recentPayments: paymentsRes.data || [],
  });
}
