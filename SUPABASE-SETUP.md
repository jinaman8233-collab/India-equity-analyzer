# Supabase setup — India Equity Analyzer

1. Create a Supabase project.
2. Open **Project Settings → API** and copy the **Project URL** and **anon/public (publishable) key**.
3. Put those two public values in `supabase-config.js`. Never paste a service-role key or database password into browser code.
4. Open **SQL Editor** in Supabase and run the complete `supabase-schema.sql` file.
5. In **Authentication → URL Configuration**, add the deployed dashboard URL to Site URL and Redirect URLs. For local testing, add the exact local origin you use.
6. Enable email/password sign-in. If email confirmation is enabled, users must confirm their email before signing in.
7. Deploy/host the HTML file together with `supabase-config.js` and `supabase-auth.js` in the same directory.

## What this enables

- Supabase email/password registration, sign-in, sign-out and password-reset email.
- A private profile row per authenticated user.
- A private JSONB workspace per user for simulator state, including virtual cash, holdings, P&L, open F&O positions and trade history.
- PostgreSQL Row Level Security policies that scope each row to `auth.uid()`.

The browser uses only the Supabase anon/public key. RLS is the security boundary. Do not disable RLS or expose a service-role key.

## Important

The stock and F&O simulator is paper trading only. Market quotes may be delayed and are not broker execution prices. The app does not send real orders to NSE/BSE.
