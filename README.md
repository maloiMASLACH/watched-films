# Films

My personal list of watched films: search [TMDB](https://www.themoviedb.org), add a film, rate it 1–10, write notes, and share the list.

Next.js 16 (App Router, Server Actions) · Supabase (Postgres) · TMDB API · Tailwind CSS

## Setup

1. **Supabase**: create a project at [supabase.com](https://supabase.com) and run [`supabase/migrations/0001_watched_films.sql`](supabase/migrations/0001_watched_films.sql) in the SQL Editor.
2. **TMDB**: create an account, go to Settings → API, request a key and copy the **API Read Access Token**.
3. Copy `.env.example` to `.env.local` and fill in the values. The Supabase secret key is under Project Settings → API Keys.
4. Run it:

   ```bash
   npm install
   npm run dev
   ```

## Pages

| Path | What it does |
| --- | --- |
| `/` | Grid of watched films, sortable by date watched, rating or title |
| `/search?q=…` | Searches TMDB; **+ Watched** saves the film and opens its page |
| `/films/[id]` | Change rating, date watched and notes; remove the film |
| `/share` | Public read-only list: posters, titles, years, ratings. Notes are never shown |

## Sharing

The **Share** button (on `/` and `/share`) offers:

- **Link**: copy the `/share` URL, use the device share sheet (on mobile), or open the public page
- **Send to**: Telegram, WhatsApp, X, Email
- **Copy list**: as plain text or Markdown (titles link to TMDB)
- **Download**: `/share/films.csv` (Letterboxd import format) or `/share/films.json`

## How it works

- There is no login. All database access goes through the Next.js server using the Supabase **secret key** ([`src/lib/supabase.ts`](src/lib/supabase.ts)). RLS is enabled with no policies, so the public Supabase key can't read or write the table.
- Anyone who can open the app's URL can edit the list. If you deploy it publicly, keep the URL to yourself or put the app behind your host's password protection (for example Vercel Deployment Protection).
- `src/lib/tmdb.ts` calls TMDB on the server only, so the token never reaches the browser. Responses are cached for a day.
- `watched_films` stores your rating and notes plus a snapshot of the TMDB data (title, year, poster path, overview). Posters load from `image.tmdb.org` through `next/image`.

## Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB. The footer shows this notice as TMDB's terms require. Before deploying publicly, replace the text badge with an official logo from [TMDB's logos page](https://www.themoviedb.org/about/logos-attribution).
