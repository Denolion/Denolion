/*
# Storage policies for premium-odds private bucket

## Purpose
The `premium-odds` storage bucket is PRIVATE. Public users must never read image bytes
directly from Storage. All image access goes through a server-side API route that:
1. Verifies a valid access token (cookie) against a hashed token in the payments table.
2. Uses the service role key to create a short-lived signed URL and streams the bytes.

## Policies
- No public read policies (bucket is private, deny-by-default).
- Service role bypasses RLS, so server-side uploads/reads work without policies.
- We add explicit service-role-friendly policies only if needed; by default the service
  role key bypasses RLS entirely, so no storage policies are strictly required for the
  server path. We intentionally leave public access off.
*/

-- Ensure bucket exists (idempotent).
INSERT INTO storage.buckets (id, name, public)
SELECT 'premium-odds', 'premium-odds', false
WHERE NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'premium-odds');

-- No public SELECT policies: the bucket stays private.
-- Admin uploads and image serving happen server-side with the service role key (bypasses RLS).