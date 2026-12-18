-- Each film now belongs to a signed-in user (Google sign-in via Supabase Auth).

alter table public.watched_films
  add column user_id uuid default auth.uid() references auth.users on delete cascade;

alter table public.watched_films drop constraint watched_films_tmdb_id_key;
alter table public.watched_films
  add constraint watched_films_user_tmdb_key unique (user_id, tmdb_id);

create index watched_films_user_id_idx on public.watched_films (user_id);

-- Signed-in users can only see and change their own rows.
-- Public share pages read through the server's secret key, which bypasses RLS.
create policy "Users can read their own films"
  on public.watched_films for select
  using ((select auth.uid()) = user_id);

create policy "Users can add their own films"
  on public.watched_films for insert
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own films"
  on public.watched_films for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own films"
  on public.watched_films for delete
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- After you sign in with Google for the first time, run this once to move the
-- films you added before accounts existed into your account:
--
--   update public.watched_films
--   set user_id = (select id from auth.users where email = 'you@gmail.com')
--   where user_id is null;
--
--   alter table public.watched_films alter column user_id set not null;
-- ---------------------------------------------------------------------------
