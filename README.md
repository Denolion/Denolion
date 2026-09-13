# Denolion — Daily Premium Sports Odds

A production-ready, paid daily sports odds/predictions website. Visitors pay per-odds via Paystack — no registration required. After verified payment, premium odds images are unlocked instantly.

## Tech Stack

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS** + **shadcn/ui** components
- **Supabase** (Postgres database + private Storage bucket)
- **Paystack** for payments
- **Vercel**-ready deployment

## Features

- Beautiful dark sports-themed homepage with locked/unlocked odds display
- Paystack payment integration with server-side verification
- Secure premium image access via private Supabase Storage bucket + server-side proxy
- Paystack webhook endpoint with signature verification and idempotency
- Admin dashboard with stats, odds management, payment history, and settings
- WhatsApp support integration throughout
- No customer registration — access via secure HTTP-only cookie tokens
- SEO optimized (metadata, Open Graph, robots.txt, sitemap)
- Fully responsive mobile-first design

---

## 1. Install

```bash
git clone <your-repo-url>
cd denolion
npm install
```

## 2. Configure Supabase

1. Create a new project at [supabase.com](https://supabase.com).
2. Go to **Project Settings → API** to find your:
   - Project URL
   - anon public key
   - service_role key
3. Go to **SQL Editor** and run the contents of `supabase/schema.sql`.
4. Go to **Storage** and verify the `premium-odds` bucket was created (it should be private).

## 3. Create the Database

Run `supabase/schema.sql` in the Supabase SQL Editor. This creates:

- `daily_odds` table — premium odds posts
- `payments` table — Paystack payment records
- `settings` table — site-wide configuration (singleton)
- RLS policies (public read for active odds + settings; deny-by-default for payments)
- Indexes for performance
- `updated_at` triggers
- The private `premium-odds` storage bucket

## 4. Configure Supabase Storage

The `premium-odds` bucket is created as **private** by the schema. Verify in the Supabase dashboard:

1. Go to **Storage**.
2. Confirm the `premium-odds` bucket exists and **Public** is set to **false**.
3. No additional storage policies are needed — all uploads and reads happen server-side using the service role key, which bypasses RLS.

## 5. Configure Paystack

1. Create an account at [paystack.com](https://paystack.com).
2. Go to **Settings → API Keys & Webhooks**.
3. Copy your **Secret Key** and **Public Key**.

## 6. Configure Paystack Webhook

1. In Paystack, go to **Settings → Webhooks**.
2. Add the webhook URL: `https://your-domain.com/api/paystack/webhook`
3. Copy the **Webhook Secret** (used for signature verification).
4. For local development, use the Paystack test mode and set the webhook URL to your tunnel URL (e.g. via `ngrok`).

## 7. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Paystack
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxx
PAYSTACK_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxx

# Admin
ADMIN_EMAIL=admin@denolion.com
ADMIN_PASSWORD=change-this-to-a-strong-password

# Site
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API (keep secret!) |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Paystack → Settings → API Keys |
| `PAYSTACK_SECRET_KEY` | Paystack → Settings → API Keys (keep secret!) |
| `ADMIN_EMAIL` | Your admin email (for reference) |
| `ADMIN_PASSWORD` | Choose a strong password for admin login |
| `NEXT_PUBLIC_SITE_URL` | Your site URL (used for Paystack callback) |

## 8. Run Locally

```bash
npm run dev
```

Visit `http://localhost:3000`.

## 9. Push to GitHub

```bash
git add .
git commit -m "Initial commit: Denolion premium sports odds platform"
git push origin main
```

**Important:** Never commit `.env` — it is in `.gitignore` and contains secrets.

## 10. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and import your GitHub repository.
2. Add all environment variables (same as `.env.example`) in **Project Settings → Environment Variables**.
3. Set `NEXT_PUBLIC_SITE_URL` to your production URL (e.g. `https://denolion.vercel.app`).
4. Deploy.

## 11. Configure Production Paystack Webhook

After deployment:

1. Update the Paystack webhook URL to `https://your-domain.com/api/paystack/webhook`.
2. Ensure `NEXT_PUBLIC_SITE_URL` in Vercel matches your production domain.
3. Switch Paystack keys from test to live when ready.

## 12. Create the First Admin Account

Admin authentication uses a simple password-based system (no Supabase Auth needed):

1. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your `.env` (and Vercel environment variables).
2. Visit `/admin/login`.
3. Enter the password you configured.
4. You'll be redirected to `/admin` (the dashboard).

## Admin Pages

| Route | Purpose |
|---|---|
| `/admin/login` | Admin login |
| `/admin` | Dashboard with stats |
| `/admin/odds` | List and manage odds posts |
| `/admin/odds/create` | Create a new odds post |
| `/admin/odds/[id]/edit` | Edit an existing odds post |
| `/admin/payments` | Payment history with search/filter/pagination |
| `/admin/settings` | Site settings (default price, currency, WhatsApp number) |

## Security

- Premium images stored in a **private** Supabase Storage bucket — never publicly accessible.
- Image access requires server-side token verification via HTTP-only cookie.
- Payment amounts are always retrieved from the database, never trusted from the client.
- Paystack transactions are verified server-side using the secret key.
- Webhook signature verification prevents spoofed events.
- Idempotent payment processing prevents duplicate records.
- Supabase RLS enabled on all tables; payments table is deny-by-default.
- Service role key is never exposed to the browser.
- Admin routes protected by middleware + server-side session verification.

## Disclaimer

Denolion provides informational predictions only. We do not guarantee betting outcomes. Please gamble responsibly and comply with all applicable laws in your jurisdiction.
