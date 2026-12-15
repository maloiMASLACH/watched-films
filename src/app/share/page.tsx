import type { Metadata } from "next";
import { Suspense } from "react";
import { FilmGrid, GridSkeleton, SortTabs } from "@/components/film-grid";
import { ShareMenu } from "@/components/share-menu";
import { TmdbAttribution } from "@/components/tmdb-attribution";
import { getSharedFilms, parseSort } from "@/lib/films";

export const metadata: Metadata = {
  title: "Films I've watched",
  description: "My watched films and ratings",
  openGraph: { title: "Films I've watched", description: "My watched films and ratings" },
};

// Public, read-only view of the list: ratings only, no notes, no editing.
export default function SharePage({ searchParams }: PageProps<"/share">) {
  return (
    <>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Suspense fallback={<GridSkeleton />}>
          <SharedList searchParams={searchParams} />
        </Suspense>
      </main>
      <TmdbAttribution />
    </>
  );
}

async function SharedList({ searchParams }: Pick<PageProps<"/share">, "searchParams">) {
  const sort = parseSort((await searchParams).sort);
  const films = await getSharedFilms(sort);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <h1 className="text-2xl font-semibold">
          🎬 Films I&apos;ve watched <span className="text-muted">{films.length}</span>
        </h1>
        <SortTabs basePath="/share" current={sort} />
        <div className="ml-auto">
          <ShareMenu films={films} />
        </div>
      </div>
      {films.length === 0 ? (
        <p className="py-24 text-center text-muted">Nothing here yet.</p>
      ) : (
        <FilmGrid films={films} />
      )}
    </>
  );
}
