-- ============================================================
-- Denolion - Database Schema
-- ============================================================
-- This file documents the full database schema for reference.
-- The actual migrations are applied via the Supabase MCP tool.
-- If setting up a new Supabase project, you can run this file in
-- the Supabase SQL Editor.
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- daily_odds - Premium odds posts
-- ============================================================
CREATE TABLE IF NOT EXISTS daily_odds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  image_path text NOT NULL,
  price integer NOT NULL,
  currency text NOT NULL DEFAULT 'KES',
  publish_date date NOT NULL,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE daily_odds ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_active_odds" ON daily_odds;
CREATE POLICY "anon_read_active_odds"
ON daily_odds FOR SELECT
TO anon, authenticated
USING (is_active = true);

CREATE INDEX IF NOT EXISTS idx_daily_odds_publish_date ON daily_odds (publish_date);
CREATE INDEX IF NOT EXISTS idx_daily_odds_is_active ON daily_odds (is_active);

-- ============================================================
-- payments - Paystack payment records
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  odds_id uuid REFERENCES daily_odds(id) ON DELETE SET NULL,
  reference text UNIQUE NOT NULL,
  amount integer NOT NULL,
  currency text NOT NULL DEFAULT 'KES',
  customer_email text,
  status text NOT NULL DEFAULT 'pending',
  access_token_hash text,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
-- No policies: deny-by-default. All access via service role key.

CREATE INDEX IF NOT EXISTS idx_payments_reference ON payments (reference);
CREATE INDEX IF NOT EXISTS idx_payments_odds_id ON payments (odds_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments (status);

-- ============================================================
-- settings - Site-wide admin settings (singleton)
-- ============================================================
CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  default_price integer NOT NULL DEFAULT 100,
  currency text NOT NULL DEFAULT 'KES',
  site_name text NOT NULL DEFAULT 'Denolion',
  whatsapp_number text NOT NULL DEFAULT '254104529044',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_settings" ON settings;
CREATE POLICY "anon_read_settings"
ON settings FOR SELECT
TO anon, authenticated
USING (true);

-- Seed singleton settings row
INSERT INTO settings (id, default_price, currency, site_name, whatsapp_number)
SELECT gen_random_uuid(), 100, 'KES', 'Denolion', '254104529044'
WHERE NOT EXISTS (SELECT 1 FROM settings);

-- ============================================================
-- updated_at triggers
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_daily_odds_updated_at ON daily_odds;
CREATE TRIGGER trg_daily_odds_updated_at
BEFORE UPDATE ON daily_odds
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_settings_updated_at ON settings;
CREATE TRIGGER trg_settings_updated_at
BEFORE UPDATE ON settings
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- Storage: private bucket for premium odds images
-- ============================================================
-- Create a PRIVATE bucket (public = false)
INSERT INTO storage.buckets (id, name, public)
SELECT 'premium-odds', 'premium-odds', false
WHERE NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'premium-odds');

-- No public storage policies: the bucket stays private.
-- Admin uploads and image serving happen server-side with the
-- service role key, which bypasses RLS.
