-- Films I've watched, with my own rating and notes.
-- Film metadata (title, year, poster, overview) is a snapshot from TMDB taken when the film is added.

create table public.watched_films (
  id           uuid primary key default gen_random_uuid(),
  tmdb_id      integer not null unique,
  title        text not null,
  year         integer,
  poster_path  text,
  overview     text,
  rating       smallint check (rating between 1 and 10),
  description  text,
  watched_at   date not null default current_date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger watched_films_set_updated_at
  before update on public.watched_films
  for each row execute function public.set_updated_at();

-- RLS on with no policies: the public (publishable) key gets no access at all.
-- The Next.js server uses the secret key, which bypasses RLS.
alter table public.watched_films enable row level security;
