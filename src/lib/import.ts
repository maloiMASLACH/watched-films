import "server-only";
import { parseCsv } from "@/lib/csv";
import { createClient } from "@/lib/supabase/server";
import { getMovie, releaseYear, searchMovies, type TmdbMovie } from "@/lib/tmdb";

export const MAX_IMPORT_ROWS = 1000;
const TMDB_CONCURRENCY = 8;

export type ImportResult = {
  added: number;
  updated: number;
  skipped: { line: number; label: string; reason: string }[];
};

type CsvFilm = {
  line: number;
  label: string;
  tmdbId: number | null;
  title: string;
  year: number | null;
  rating: number | null;
  watchedAt: string | null;
};

// Header aliases: this app's export (tmdbID, Title, Year, Rating10, WatchedDate)
// and Letterboxd exports (Name, Year, Rating 0.5–5, Date / Watched Date).
const COLUMNS = {
  tmdbId: ["tmdbid", "tmdb_id", "tmdb"],
  title: ["title", "name", "film"],
  year: ["year"],
  rating10: ["rating10"],
  rating: ["rating", "myrating"],
  watchedAt: ["watcheddate", "watched_at", "watchedat", "date"],
};

const normalize = (header: string) => header.trim().toLowerCase().replace(/[\s-]/g, "");

function toDate(value: string) {
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : null;
}

function toRating(value: string, scale: 5 | 10) {
  const n = Number.parseFloat(value.replace(",", "."));
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.min(10, Math.max(1, Math.round(scale === 5 ? n * 2 : n)));
}

export function readCsvFilms(text: string): { films: CsvFilm[]; error?: string } {
  const [header, ...rows] = parseCsv(text);
  if (!header) return { films: [], error: "The file is empty." };

  const headers = header.map(normalize);
  const col = (names: string[]) => headers.findIndex((h) => names.includes(h));
  const idx = {
    tmdbId: col(COLUMNS.tmdbId),
    title: col(COLUMNS.title),
    year: col(COLUMNS.year),
    rating10: col(COLUMNS.rating10),
    rating: col(COLUMNS.rating),
    watchedAt: col(COLUMNS.watchedAt),
  };
  if (idx.tmdbId < 0 && idx.title < 0) {
    return { films: [], error: "Couldn't find a tmdbID or Title column in the header row." };
  }
  if (rows.length > MAX_IMPORT_ROWS) {
    return { films: [], error: `Too many rows (${rows.length}). The limit is ${MAX_IMPORT_ROWS} per file.` };
  }

  // Letterboxd's "Rating" is 0.5–5; treat a bare "Rating" column as 5-point when every value fits.
  const ratingValues = idx.rating >= 0 ? rows.map((r) => Number.parseFloat(r[idx.rating] ?? "")) : [];
  const ratingScale: 5 | 10 = ratingValues.every((n) => !Number.isFinite(n) || n <= 5) ? 5 : 10;

  const films = rows.map((r, i) => {
    const cell = (index: number) => (index >= 0 ? (r[index] ?? "").trim() : "");
    const title = cell(idx.title);
    const year = Number.parseInt(cell(idx.year), 10);
    const tmdbId = Number.parseInt(cell(idx.tmdbId), 10);
    return {
      line: i + 2,
      label: title ? `${title}${Number.isFinite(year) ? ` (${year})` : ""}` : `TMDB #${cell(idx.tmdbId)}`,
      tmdbId: Number.isFinite(tmdbId) && tmdbId > 0 ? tmdbId : null,
      title,
      year: Number.isFinite(year) ? year : null,
      rating:
        idx.rating10 >= 0
          ? toRating(cell(idx.rating10), 10)
          : idx.rating >= 0
            ? toRating(cell(idx.rating), ratingScale)
            : null,
      watchedAt: toDate(cell(idx.watchedAt)),
    };
  });
  return { films };
}

async function resolveMovie(film: CsvFilm): Promise<TmdbMovie | null> {
  if (film.tmdbId) {
    try {
      return await getMovie(film.tmdbId);
    } catch {
      // Unknown id: fall back to searching by title below.
    }
  }
  if (!film.title) return null;
  const { results } = await searchMovies(film.title, 1, film.year ?? undefined);
  return results[0] ?? null;
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>) {
  const results = new Array<R>(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return results;
}

export async function importFilms(userId: string, films: CsvFilm[]): Promise<ImportResult> {
  const skipped: ImportResult["skipped"] = [];

  const resolved = await mapLimit(films, TMDB_CONCURRENCY, async (film) => {
    try {
      const movie = await resolveMovie(film);
      if (!movie) skipped.push({ line: film.line, label: film.label, reason: "Not found on TMDB" });
      return movie ? { film, movie } : null;
    } catch {
      skipped.push({ line: film.line, label: film.label, reason: "TMDB request failed" });
      return null;
    }
  });

  // One row per film; a later line in the file wins.
  const byTmdbId = new Map<number, { film: CsvFilm; movie: TmdbMovie }>();
  for (const item of resolved) if (item) byTmdbId.set(item.movie.id, item);
  if (byTmdbId.size === 0) return { added: 0, updated: 0, skipped };

  const supabase = await createClient();
  const { data: existing, error: readError } = await supabase
    .from("watched_films")
    .select("tmdb_id, rating, watched_at")
    .in("tmdb_id", [...byTmdbId.keys()]);
  if (readError) throw readError;
  const current = new Map(existing.map((row) => [row.tmdb_id as number, row]));

  const today = new Date().toISOString().slice(0, 10);
  const rows = [...byTmdbId.values()].map(({ film, movie }) => {
    const old = current.get(movie.id);
    return {
      user_id: userId,
      tmdb_id: movie.id,
      title: movie.title,
      year: releaseYear(movie.release_date),
      poster_path: movie.poster_path,
      overview: movie.overview || null,
      // Empty cells keep what's already saved. Notes are never touched.
      rating: film.rating ?? old?.rating ?? null,
      watched_at: film.watchedAt ?? old?.watched_at ?? today,
    };
  });

  const { error } = await supabase
    .from("watched_films")
    .upsert(rows, { onConflict: "user_id,tmdb_id" });
  if (error) throw error;

  skipped.sort((a, b) => a.line - b.line);
  return { added: rows.length - current.size, updated: current.size, skipped };
}
