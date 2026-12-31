# Uniform Textile

Storefront for Uniform Textile Industry: catalog, custom ribbon builder, and bespoke manufacturing.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template and fill in values from your host or local secrets file:

```bash
copy .env.example .env.local
```

Required keys:

- `NEXT_PUBLIC_SITE_URL` — public site URL used for canonical tags, Open Graph, robots, and the sitemap
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — public Supabase key for catalog reads
- `SUPABASE_SECRET_KEY` — server-only key for admin, checkout, login, and chat
- `AUTH_SECRET` — signs the admin session cookie
- `GEMINI_API_KEY` — server-only key for the catalog assistant

Keep secrets in `.env.local` or the host environment. Do not commit them.

3. Apply the SQL files in `supabase/migrations/` to the project database.

4. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — production server
- `npm run lint` — ESLint

## Deploy on Vercel

This app is a Next.js project. Vercel should use the **Next.js** framework preset.

1. Import the Git repository in Vercel.
2. Confirm Framework Preset is **Next.js**. Leave the build command as `npm run build` and the output as the Next.js default.
3. Add these environment variables for Production, Preview, and Development:
   - `NEXT_PUBLIC_SITE_URL` — public production URL, for example `https://uniformtextileindustry.com`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY`
   - `AUTH_SECRET`
   - `GEMINI_API_KEY`
4. Deploy. After changing any `NEXT_PUBLIC_*` value, redeploy so the new values are baked into the client build.

`vercel.json` sets the framework to Next.js. Node.js `24.x` is declared in `package.json`. Admin cookies are marked `Secure` in production, so the deployed site should be served over HTTPS.
