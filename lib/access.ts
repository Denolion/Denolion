import { cookies } from 'next/headers';
import { createServiceClient } from '@/lib/supabase';

const ACCESS_COOKIE = 'denolion_access';
const ACCESS_TTL_DAYS = 7;

function generateToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashToken(token: string): Promise<string> {
  const data = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// Cookie format: "oddsId1:token1|oddsId2:token2|..."
type AccessMap = Record<string, string>;

function parseAccessCookie(raw?: string): AccessMap {
  const map: AccessMap = {};
  if (!raw) return map;
  for (const entry of raw.split('|')) {
    const [id, token] = entry.split(':');
    if (id && token) map[id] = token;
  }
  return map;
}

function serializeAccessCookie(map: AccessMap): string {
  return Object.entries(map)
    .map(([id, token]) => `${id}:${token}`)
    .join('|');
}

// Create an access token for a verified payment, store its hash, set HTTP-only cookie.
export async function grantAccess(
  oddsId: string,
  paymentReference: string
): Promise<string> {
  const token = generateToken();
  const hash = await hashToken(token);
  const supabase = createServiceClient();

  await supabase
    .from('payments')
    .update({ access_token_hash: hash })
    .eq('reference', paymentReference);

  const store = await cookies();
  const raw = store.get(ACCESS_COOKIE)?.value;
  const map = parseAccessCookie(raw);
  map[oddsId] = token;

  store.set(ACCESS_COOKIE, serializeAccessCookie(map), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * ACCESS_TTL_DAYS,
  });

  return token;
}

// Verify access for a given odds id by reading the token from the cookie and
// comparing its hash to the stored hash in the payments table.
export async function verifyAccess(oddsId: string): Promise<boolean> {
  try {
    const store = await cookies();
    const raw = store.get(ACCESS_COOKIE)?.value;
    if (!raw) return false;

    const map = parseAccessCookie(raw);
    const token = map[oddsId];
    if (!token) return false;

    const hash = await hashToken(token);
    const supabase = createServiceClient();

    const { data } = await supabase
      .from('payments')
      .select('id, status')
      .eq('access_token_hash', hash)
      .eq('odds_id', oddsId)
      .eq('status', 'successful')
      .maybeSingle();

    return !!data;
  } catch {
    return false;
  }
}

export { ACCESS_COOKIE };
