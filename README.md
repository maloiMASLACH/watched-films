# Films

Keep a list of films you've watched: sign in with Google, search [TMDB](https://www.themoviedb.org), rate films 1–10, write notes, share your list, and import or export it as CSV.

Next.js 16 (App Router, Server Actions) · Supabase (Postgres + Auth) · TMDB API · Tailwind CSS

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL Editor, run the migrations in order:
   - [`0001_watched_films.sql`](supabase/migrations/0001_watched_films.sql)
   - [`0002_user_accounts.sql`](supabase/migrations/0002_user_accounts.sql)
3. Authentication → URL Configuration:
   - **Site URL**: your production URL (e.g. `https://films-xyz.netlify.app`)
   - **Redirect URLs**: `http://localhost:3000/auth/callback` and `https://<your-domain>/auth/callback`

### 2. Google sign-in

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create a project, then **Create credentials → OAuth client ID** (type *Web application*). If prompted, configure the consent screen first (External, app name, your email).
2. Under **Authorized redirect URIs**, add the callback URL shown in Supabase → Authentication → Sign In / Providers → Google. It looks like `https://<project-ref>.supabase.co/auth/v1/callback`.
3. Paste the Google **Client ID** and **Client secret** into that Supabase Google provider page and enable it.

### 3. TMDB

Create an account, go to Settings → API, request a key and copy the **API Read Access Token**.

### 4. Run

Copy `.env.example` to `.env.local`, fill in the values, then:

```bash
npm install
npm run dev
```

### Moving films added before accounts existed

After your first Google sign-in, run this in the SQL Editor (with your Gmail address):

```sql
update public.watched_films
set user_id = (select id from auth.users where email = 'you@gmail.com')
where user_id is null;

alter table public.watched_films alter column user_id set not null;
```

## Pages

| Path | What it does |
| --- | --- |
| `/login` | Continue with Google |
| `/` | Your watched films with stats, sortable by date watched, rating or title |
| `/search?q=…` | Searches TMDB as you type; **+ Watched** saves the film and opens its page |
| `/films/[id]` | Change rating, date watched and notes; remove the film |
| `/import` | Import a CSV (this app's export or a Letterboxd export) |
| `/share/[userId]` | Your public read-only list: posters, titles, years, ratings. Notes are never shown |

## Sharing

The **Share** button offers:

- **Link**: copy your `/share/<id>` URL, use the device share sheet (on mobile), or open the public page
- **Send to**: Telegram, WhatsApp, X, Email
- **Copy list**: as plain text or Markdown (titles link to TMDB)
- **Download**: `films.csv` (Letterboxd import format, also re-importable here) or `films.json`

## How it works

- Google sign-in runs through Supabase Auth. `src/proxy.ts` refreshes the session on each request and sends signed-out visitors to `/login`; `/share/*` stays public.
- Your own pages use the publishable key with your session, and Row Level Security limits every query to your rows.
- Public share pages and downloads use the secret key on the server, filtered by user id. They only ever select title, year, poster, rating and date, never notes or email.
- Import matches films by TMDB id, or by title and year. Empty cells keep existing values, and notes are never overwritten. Each file can have up to 1,000 rows.
- `src/lib/tmdb.ts` calls TMDB on the server only, so the token never reaches the browser. Responses are cached for a day.

## Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB. The footer shows this notice as TMDB's terms require. Before deploying publicly, replace the text badge with an official logo from [TMDB's logos page](https://www.themoviedb.org/about/logos-attribution).
