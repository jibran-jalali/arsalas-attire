# Arsala's Attire

Next.js + Supabase e-commerce site for Pakistani women's clothing sold in the US.

## Stack
- Next.js App Router
- Tailwind CSS
- Supabase (database + storage)
- Vercel-ready

## Setup
1. Copy `.env.example` to `.env.local`.
2. Fill:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
3. Run SQL migration from `supabase/migrations/0001_init.sql` in the Supabase SQL Editor.
4. Add your logo to `public/logo.png`.
5. Run `npm run dev`.

## Admin
- URL: `/admin`
- Login uses `ADMIN_USERNAME` and `ADMIN_PASSWORD`
- Uses secure `httpOnly` cookie session

## Stripe Placeholder
- Orders place without payment now
- Checkout code includes placeholders for future Stripe (`payment_status` and pay flow)

