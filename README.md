# Happilee Luxury Wears

Mobile-responsive streetwear storefront and admin portal migrated from AppDeploy to Vercel with Supabase.

## Local development

1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add the Supabase URL and publishable/anon key.
4. Run `npm run dev`.

## Deployment

Connect this repository to Vercel and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to project environment variables.

The Supabase Edge Function `happilee-api` handles store operations. Admin users must exist in Supabase Auth and pass the server-side admin email check.

## Migration status

The Supabase schema and API are prepared. Existing live AppDeploy products, orders, customers, newsletter subscribers and uploaded images still need to be exported and imported before cutover. Keep AppDeploy online until migration and end-to-end tests are complete.
