import { getSharedFilms } from "@/lib/films";
import { posterUrl } from "@/lib/tmdb";

export async function GET() {
  const films = await getSharedFilms("recent");
  const body = films.map((f) => ({
    title: f.title,
    year: f.year,
    rating: f.rating,
    watched_at: f.watched_at,
    tmdb_id: f.tmdb_id,
    tmdb_url: `https://www.themoviedb.org/movie/${f.tmdb_id}`,
    poster_url: posterUrl(f.poster_path, "w500"),
  }));

  return Response.json(body, {
    headers: { "Content-Disposition": 'attachment; filename="films.json"' },
  });
}
