# India Equity Analyzer

A single-page Indian equity research dashboard for NSE/BSE companies, market indices, technical analysis, fundamentals, ownership, company and industry news, IPO research, mutual funds, and paper-trading tools.

## Run locally
Serve this folder with any static web server and open `index.html`.

## Supabase setup (required for multi-user login)
1. Create a Supabase project.
2. Copy the Project URL and the anon/publishable key into `supabase-config.js`.
3. Run `supabase-schema.sql` in the Supabase SQL Editor.
4. In Supabase Authentication → URL Configuration, add your GitHub Pages URL to the allowed Site URL / Redirect URLs.
5. Enable email/password authentication.
6. Push to `main`; the GitHub Actions workflow publishes the static site.

Only the Supabase anon/publishable key belongs in browser configuration. Never publish a service-role key or database password. Keep Row Level Security enabled.

Full instructions: [SUPABASE-SETUP.md](SUPABASE-SETUP.md).

## Deployment
GitHub Actions deploys `index.html`, `supabase-config.js`, and `supabase-auth.js` to GitHub Pages after pushes to `main`.

## Paper trading
The stock and F&O simulators are for education and testing only. They do not send real broker or exchange orders. Quote providers may be delayed; paper fills are not guaranteed exchange execution prices.
