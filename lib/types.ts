export type DailyOdds = {
  id: string;
  title: string;
  description: string | null;
  image_path: string;
  price: number;
  currency: string;
  publish_date: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type PaymentStatus = 'pending' | 'successful' | 'failed' | 'abandoned';

export type Payment = {
  id: string;
  odds_id: string | null;
  reference: string;
  amount: number;
  currency: string;
  customer_email: string | null;
  status: PaymentStatus;
  access_token_hash: string | null;
  paid_at: string | null;
  created_at: string;
};

export type Settings = {
  id: string;
  default_price: number;
  currency: string;
  site_name: string;
  whatsapp_number: string;
  updated_at: string;
};

export const WHATSAPP_NUMBER = '254104529044';
export const WHATSAPP_DISPLAY = '+254 104 529 044';

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  if (message) return `${base}?text=${encodeURIComponent(message)}`;
  return base;
}
