import "server-only";
import { cacheLife } from "next/cache";

const API_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p";

export type PosterSize = "w92" | "w154" | "w185" | "w342" | "w500" | "w780" | "original";

export type TmdbMovie = {
  id: number;
  title: string;
  original_title: string;
  release_date: string;
  overview: string;
  poster_path: string | null;
  vote_average: number;
};

export function posterUrl(path: string | null, size: PosterSize = "w342") {
  return path ? `${IMAGE_URL}/${size}${path}` : null;
}

export function releaseYear(date: string | undefined) {
  const year = Number(date?.slice(0, 4));
  return Number.isFinite(year) && year > 0 ? year : null;
}

async function tmdb<T>(path: string, params: Record<string, string> = {}) {
  const url = new URL(API_URL + path);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${process.env.TMDB_READ_TOKEN}`,
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`TMDB ${path} failed: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export async function searchMovies(query: string, page = 1, year?: number) {
  "use cache";
  cacheLife("days");

  const data = await tmdb<{ results: TmdbMovie[]; total_pages: number; total_results: number }>(
    "/search/movie",
    { query, page: String(page), include_adult: "false", ...(year && { year: String(year) }) },
  );
  return data;
}

export async function getMovie(id: number) {
  "use cache";
  cacheLife("days");

  return tmdb<TmdbMovie>(`/movie/${id}`);
}
