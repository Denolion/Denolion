-- Revoke excessive privileges from anon/authenticated on daily_odds
-- Only SELECT should be available to anon (via RLS policy for active odds only)
REVOKE INSERT, UPDATE, DELETE ON daily_odds FROM anon, authenticated;

-- Revoke excessive privileges from settings
-- Only SELECT should be available to anon (via RLS policy)
REVOKE INSERT, UPDATE, DELETE ON settings FROM anon, authenticated;

-- Ensure settings singleton row exists
INSERT INTO settings (id, default_price, currency, site_name, whatsapp_number)
SELECT gen_random_uuid(), 100, 'KES', 'Denolion', '254104529044'
WHERE NOT EXISTS (SELECT 1 FROM settings);
