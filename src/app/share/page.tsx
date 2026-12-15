import type { Metadata } from "next";
import { Suspense } from "react";
import { FilmGrid, FilmStats, GridSkeleton, SortTabs } from "@/components/film-grid";
import { Logo } from "@/components/logo";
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
      <header className="border-b border-border pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-3">
          <Logo href="/share" />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <Suspense fallback={<GridSkeleton />}>
          <SharedList searchParams={searchParams} />
        </Suspense>
      </main>
      <div className="pb-[env(safe-area-inset-bottom)]">
        <TmdbAttribution />
      </div>
    </>
  );
}

async function SharedList({ searchParams }: Pick<PageProps<"/share">, "searchParams">) {
  const sort = parseSort((await searchParams).sort);
  const films = await getSharedFilms(sort);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Films I&apos;ve watched</h1>
        <ShareMenu films={films} />
      </div>
      {films.length === 0 ? (
        <p className="py-24 text-center text-muted">Nothing here yet.</p>
      ) : (
        <>
          <FilmStats films={films} />
          <SortTabs basePath="/share" current={sort} />
          <FilmGrid films={films} />
        </>
      )}
    </div>
  );
}
