import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type WatchedFilm = {
  id: string;
  user_id: string;
  tmdb_id: number;
  title: string;
  year: number | null;
  poster_path: string | null;
  overview: string | null;
  rating: number | null;
  description: string | null;
  watched_at: string;
  created_at: string;
  updated_at: string;
};

// What leaves the app when the list is shared: no personal notes.
export type SharedFilm = Pick<
  WatchedFilm,
  "id" | "tmdb_id" | "title" | "year" | "poster_path" | "rating" | "watched_at"
>;

const SHARED_COLUMNS = "id, tmdb_id, title, year, poster_path, rating, watched_at";

export const SORTS = [
  { value: "recent", label: "Recently watched", column: "watched_at", ascending: false },
  { value: "rating", label: "Top rated", column: "rating", ascending: false },
  { value: "title", label: "Title", column: "title", ascending: true },
] as const;

export type FilmSort = (typeof SORTS)[number]["value"];

export function parseSort(value: unknown): FilmSort {
  return SORTS.find((s) => s.value === value)?.value ?? "recent";
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUserId(value: string) {
  return UUID.test(value);
}

function sortBy(sort: FilmSort) {
  return SORTS.find((s) => s.value === sort)!;
}

// ── Signed-in user's own list (RLS limits these to their rows) ──────────────

export async function getMyFilms(sort: FilmSort = "recent") {
  const supabase = await createClient();
  const { column, ascending } = sortBy(sort);
  const { data, error } = await supabase
    .from("watched_films")
    .select(SHARED_COLUMNS)
    .order(column, { ascending, nullsFirst: false })
    .order("created_at", { ascending: false })
    .returns<SharedFilm[]>();
  if (error) throw error;
  return data;
}

export async function getWatchedFilm(id: string) {
  if (!isUserId(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("watched_films")
    .select("*")
    .eq("id", id)
    .maybeSingle<WatchedFilm>();
  if (error) throw error;
  return data;
}

// Maps TMDB id → watched film id, so search results can link to films already added.
export async function getWatchedTmdbIds(tmdbIds: number[]) {
  if (tmdbIds.length === 0) return new Map<number, string>();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("watched_films")
    .select("id, tmdb_id")
    .in("tmdb_id", tmdbIds);
  if (error) throw error;
  return new Map(data.map((row) => [row.tmdb_id as number, row.id as string]));
}

// ── Public share pages (anyone with the link, no notes) ─────────────────────

export async function getPublicFilms(userId: string, sort: FilmSort = "recent") {
  if (!isUserId(userId)) return [];
  const { column, ascending } = sortBy(sort);
  const { data, error } = await supabaseAdmin
    .from("watched_films")
    .select(SHARED_COLUMNS)
    .eq("user_id", userId)
    .order(column, { ascending, nullsFirst: false })
    .order("created_at", { ascending: false })
    .returns<SharedFilm[]>();
  if (error) throw error;
  return data;
}

export async function getPublicProfile(userId: string) {
  if (!isUserId(userId)) return null;
  const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId);
  if (error || !data.user) return null;
  const meta = data.user.user_metadata ?? {};
  // Only the display name is shown publicly, never the email.
  return { name: (meta.full_name ?? meta.name ?? null) as string | null };
}
