const PAYSTACK_BASE = 'https://api.paystack.co';

export type InitializeResponse = {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
};

export type VerifyResponse = {
  status: boolean;
  message: string;
  data: {
    id: number;
    reference: string;
    amount: number;
    currency: string;
    status: string;
    gateway_response: string;
    customer: {
      email: string;
    };
    channel: string;
    requested_amount: number;
    metadata?: Record<string, unknown>;
  };
};

function secretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error('PAYSTACK_SECRET_KEY is not set');
  return key;
}

export async function initializeTransaction(params: {
  email: string;
  amount: number; // smallest currency unit (e.g. cents)
  currency: string;
  reference: string;
  callback_url: string;
  metadata?: Record<string, unknown>;
}): Promise<InitializeResponse> {
  const res = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });
  return (await res.json()) as InitializeResponse;
}

export async function verifyTransaction(reference: string): Promise<VerifyResponse> {
  const res = await fetch(
    `${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${secretKey()}`,
        'Content-Type': 'application/json',
      },
    }
  );
  return (await res.json()) as VerifyResponse;
}

export function generateReference(prefix = 'DEN'): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}_${ts}${rand}`;
}
