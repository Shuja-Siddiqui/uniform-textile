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
