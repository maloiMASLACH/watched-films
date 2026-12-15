import Link from "next/link";
import { Suspense } from "react";
import { FilmGrid, FilmStats, GridSkeleton, SortTabs } from "@/components/film-grid";
import { ShareMenu } from "@/components/share-menu";
import { getSharedFilms, parseSort } from "@/lib/films";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <MyFilms searchParams={searchParams} />
    </Suspense>
  );
}

async function MyFilms({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const sort = parseSort((await searchParams).sort);
  const films = await getSharedFilms(sort);

  if (films.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <div className="text-5xl">🍿</div>
        <h1 className="text-xl font-semibold">No films yet</h1>
        <p className="max-w-xs text-muted">Search for a film you&apos;ve watched and give it a rating.</p>
        <Link
          href="/search"
          className="rounded-full bg-accent px-5 py-2.5 font-medium text-accent-foreground"
        >
          Find a film
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">My films</h1>
        <ShareMenu films={films} />
      </div>
      <FilmStats films={films} />
      <SortTabs basePath="/" current={sort} />
      <FilmGrid films={films} filmHref={(film) => `/films/${film.id}`} />
    </div>
  );
}
