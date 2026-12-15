import Link from "next/link";
import { Suspense } from "react";
import { FilmGrid, GridSkeleton, SortTabs } from "@/components/film-grid";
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
        <p className="text-muted">You haven&apos;t added any films yet.</p>
        <Link
          href="/search"
          className="rounded-md bg-accent px-4 py-2 font-medium text-accent-foreground"
        >
          Find a film
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <h1 className="text-2xl font-semibold">
          My films <span className="text-muted">{films.length}</span>
        </h1>
        <SortTabs basePath="/" current={sort} />
        <div className="ml-auto">
          <ShareMenu films={films} />
        </div>
      </div>
      <FilmGrid films={films} filmHref={(film) => `/films/${film.id}`} />
    </>
  );
}
