import { getSharedFilms } from "@/lib/films";

function csvCell(value: string | number | null) {
  const text = value == null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

// Column names match Letterboxd's import format (letterboxd.com/import).
export async function GET() {
  const films = await getSharedFilms("recent");
  const rows = [
    ["tmdbID", "Title", "Year", "Rating10", "WatchedDate"],
    ...films.map((f) => [f.tmdb_id, f.title, f.year, f.rating, f.watched_at]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="films.csv"',
    },
  });
}
