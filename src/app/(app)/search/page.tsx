import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { addFilm } from "@/app/actions";
import { Poster } from "@/components/poster";
import { SubmitButton } from "@/components/submit-button";
import { getWatchedTmdbIds } from "@/lib/films";
import { releaseYear, searchMovies } from "@/lib/tmdb";

type Props = Pick<PageProps<"/search">, "searchParams">;

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="space-y-8">
      <Suspense fallback={<SearchForm />}>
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
  return <SearchForm query={await readQuery(searchParams)} />;
}

function SearchForm({ query = "" }: { query?: string }) {
  return (
    <Form action="/search" className="flex gap-2">
      <input
        key={query}
        name="q"
        defaultValue={query}
        placeholder="Search for a film…"
        autoFocus
        className="flex-1 rounded-md border border-border bg-surface px-4 py-2.5 outline-none focus:border-accent"
      />
      <button className="rounded-md bg-accent px-5 font-medium text-accent-foreground">Search</button>
    </Form>
  );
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
            <li key={movie.id} className="flex gap-4 py-4">
              <div className="w-20 shrink-0">
                <Poster path={movie.poster_path} title={movie.title} size="w185" sizes="80px" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-medium">
                  {movie.title} {year && <span className="font-normal text-muted">({year})</span>}
                </p>
                {movie.original_title !== movie.title && (
                  <p className="text-sm text-muted">{movie.original_title}</p>
                )}
                <p className="line-clamp-3 text-sm text-muted">{movie.overview}</p>
              </div>
              <div className="shrink-0 self-center">
                {watchedId ? (
                  <Link
                    href={`/films/${watchedId}`}
                    className="text-sm text-accent hover:underline"
                  >
                    ✓ Watched
                  </Link>
                ) : (
                  <form action={addFilm.bind(null, movie.id)}>
                    <SubmitButton pendingText="Adding…">+ Watched</SubmitButton>
                  </form>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
