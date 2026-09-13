/*
# Fix Security Posture

## Summary
This migration hardens the database security posture by addressing
findings from the Supabase security advisor and a manual review.

## Changes

### 1. Revoke excess grants on `payments` table
The `payments` table is deny-by-default (RLS enabled, no policies).
All access goes through the service role key in server-side API routes.
The `anon` and `authenticated` roles had full CRUD grants left over
from the initial migration, which is unnecessary and risky. We revoke
all grants from both roles so only the service role (which bypasses RLS)
can read and write payment records.

### 2. Fix `set_updated_at` function search_path
The trigger function `set_updated_at` had a mutable `search_path`,
flagged as a security risk. We rebuild the function with an explicit
`search_path = public` to eliminate the risk. Existing triggers are
dropped first and re-attached after recreation.

### 3. Storage policies for `premium-odds` bucket
The premium-odds storage bucket stores odds images that customers
pay to unlock. Images must NOT be publicly readable — they are served
through a server-side proxy that verifies payment before generating
a signed URL. No storage SELECT/INSERT/UPDATE/DELETE policies are
created for anon/authenticated, so access is deny-by-default.
Only the service role (which bypasses RLS) can upload and read objects.
*/

-- 1. Revoke excess grants on payments table
REVOKE ALL ON public.payments FROM anon, authenticated;

-- 2. Fix set_updated_at function search_path
-- Drop triggers first, then function, then recreate both
DROP TRIGGER IF EXISTS trg_daily_odds_updated_at ON public.daily_odds;
DROP TRIGGER IF EXISTS trg_settings_updated_at ON public.settings;
DROP TRIGGER IF EXISTS daily_odds_set_updated_at ON public.daily_odds;
DROP TRIGGER IF EXISTS settings_set_updated_at ON public.settings;

DROP FUNCTION IF EXISTS public.set_updated_at();

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_daily_odds_updated_at
  BEFORE UPDATE ON public.daily_odds
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_settings_updated_at
  BEFORE UPDATE ON public.settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Storage policies for premium-odds bucket (deny all public access)
-- Drop any accidentally-created policies first for idempotency.
DROP POLICY IF EXISTS "premium_odds_public_read" ON storage.objects;
DROP POLICY IF EXISTS "premium_odds_anon_write" ON storage.objects;
