import Link from "next/link";
import { Suspense } from "react";
import { addFilm } from "@/app/actions";
import { Poster } from "@/components/poster";
import { SubmitButton } from "@/components/submit-button";
import { getWatchedTmdbIds } from "@/lib/films";
import { releaseYear, searchMovies } from "@/lib/tmdb";
import { SearchInput } from "./search-input";

type Props = Pick<PageProps<"/search">, "searchParams">;

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Add a film</h1>
      <Suspense fallback={<SearchInput query="" />}>
        <SearchFormWithQuery searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<p className="text-muted">Searching…</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function readQuery(searchParams: Props["searchParams"]) {
  const { q } = await searchParams;
  return typeof q === "string" ? q.trim() : "";
}

async function SearchFormWithQuery({ searchParams }: Props) {
  return <SearchInput query={await readQuery(searchParams)} />;
}

async function Results({ searchParams }: Props) {
  const query = await readQuery(searchParams);
  if (!query) return null;

  const { results, total_results } = await searchMovies(query);
  if (results.length === 0) {
    return <p className="text-muted">Nothing found for “{query}”.</p>;
  }

  const watched = await getWatchedTmdbIds(results.map((m) => m.id));

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        {total_results} result{total_results === 1 ? "" : "s"}
        {total_results > results.length && ` — showing the first ${results.length}`}
      </p>
      <ul className="divide-y divide-border">
        {results.map((movie) => {
          const watchedId = watched.get(movie.id);
          const year = releaseYear(movie.release_date);
          return (
            <li key={movie.id} className="flex gap-3 py-4 sm:gap-4">
              <div className="w-16 shrink-0 sm:w-20">
                <Poster path={movie.poster_path} title={movie.title} size="w185" sizes="80px" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-medium leading-snug">
                    {movie.title} {year && <span className="font-normal text-muted">({year})</span>}
                  </p>
                  {movie.original_title !== movie.title && (
                    <p className="text-sm text-muted">{movie.original_title}</p>
                  )}
                  <p className="line-clamp-2 text-sm text-muted sm:line-clamp-3">{movie.overview}</p>
                </div>
                <div className="shrink-0">
                  {watchedId ? (
                    <Link
                      href={`/films/${watchedId}`}
                      className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-sm text-accent"
                    >
                      ✓ Watched
                    </Link>
                  ) : (
                    <form action={addFilm.bind(null, movie.id)}>
                      <SubmitButton pendingText="Adding…">+ Watched</SubmitButton>
                    </form>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
