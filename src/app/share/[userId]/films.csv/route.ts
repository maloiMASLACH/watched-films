import { toCsv } from "@/lib/csv";
import { getPublicFilms } from "@/lib/films";

// Column names match Letterboxd's import format (letterboxd.com/import),
// and /import in this app reads the same file back.
export async function GET(_request: Request, { params }: RouteContext<"/share/[userId]/films.csv">) {
  const { userId } = await params;
  const films = await getPublicFilms(userId, "recent");
  const csv = toCsv([
    ["tmdbID", "Title", "Year", "Rating10", "WatchedDate"],
    ...films.map((f) => [f.tmdb_id, f.title, f.year, f.rating, f.watched_at]),
  ]);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="films.csv"',
    },
  });
}
