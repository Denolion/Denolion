import { createPublicClient, createServiceClient, PREMIUM_BUCKET } from '@/lib/supabase';

export async function getActiveOdds() {
  try {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from('daily_odds')
      .select('*')
      .eq('is_active', true)
      .order('publish_date', { ascending: false })
      .limit(1)
      .maybeSingle();
    return data;
  } catch {
    return null;
  }
}

export async function getOddsById(id: string) {
  try {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from('daily_odds')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    return data;
  } catch {
    return null;
  }
}

export async function getSettings() {
  try {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from('settings')
      .select('*')
      .limit(1)
      .maybeSingle();
    return data;
  } catch {
    return null;
  }
}

export async function createSignedUrl(path: string, expiresIn = 60): Promise<string | null> {
  const supabase = createServiceClient();
  const { data } = await supabase.storage
    .from(PREMIUM_BUCKET)
    .createSignedUrl(path, expiresIn);
  return data?.signedUrl ?? null;
}

export function formatPrice(amount: number, currency: string): string {
  const major = amount / 100;
  try {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(major);
  } catch {
    return `${currency} ${major.toFixed(0)}`;
  }
}
