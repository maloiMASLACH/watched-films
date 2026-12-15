import "server-only";
import { supabase } from "@/lib/supabase";

export type WatchedFilm = {
  id: string;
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

function listQuery(columns: string, sort: FilmSort) {
  const { column, ascending } = SORTS.find((s) => s.value === sort)!;
  return supabase
    .from("watched_films")
    .select(columns)
    .order(column, { ascending, nullsFirst: false })
    .order("created_at", { ascending: false });
}

export async function getWatchedFilms(sort: FilmSort = "recent") {
  const { data, error } = await listQuery("*", sort).returns<WatchedFilm[]>();
  if (error) throw error;
  return data;
}

export async function getSharedFilms(sort: FilmSort = "recent") {
  const { data, error } = await listQuery(SHARED_COLUMNS, sort).returns<SharedFilm[]>();
  if (error) throw error;
  return data;
}

export async function getWatchedFilm(id: string) {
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
  const { data, error } = await supabase
    .from("watched_films")
    .select("id, tmdb_id")
    .in("tmdb_id", tmdbIds);
  if (error) throw error;
  return new Map(data.map((row) => [row.tmdb_id as number, row.id as string]));
}
