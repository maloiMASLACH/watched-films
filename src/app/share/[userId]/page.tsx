import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FilmGrid, FilmStats, GridSkeleton, SortTabs } from "@/components/film-grid";
import { Logo } from "@/components/logo";
import { ShareMenu } from "@/components/share-menu";
import { TmdbAttribution } from "@/components/tmdb-attribution";
import { getPublicFilms, getPublicProfile, parseSort } from "@/lib/films";

export const metadata: Metadata = {
  title: "Watched films",
  description: "Watched films and ratings",
  openGraph: { title: "Watched films", description: "Watched films and ratings" },
};

// Public, read-only view of one user's list: ratings only, no notes, no editing.
export default function SharePage({ params, searchParams }: PageProps<"/share/[userId]">) {
  return (
    <>
      <header className="border-b border-border pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-3">
          <Logo />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <Suspense fallback={<GridSkeleton />}>
          <SharedList params={params} searchParams={searchParams} />
        </Suspense>
      </main>
      <div className="pb-[env(safe-area-inset-bottom)]">
        <TmdbAttribution />
      </div>
    </>
  );
}

async function SharedList({ params, searchParams }: PageProps<"/share/[userId]">) {
  const { userId } = await params;
  const sort = parseSort((await searchParams).sort);
  const [profile, films] = await Promise.all([getPublicProfile(userId), getPublicFilms(userId, sort)]);
  if (!profile) notFound();

  const sharePath = `/share/${userId}`;
  const firstName = profile.name?.split(" ")[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {firstName ? `${firstName}'s films` : "Watched films"}
        </h1>
        <ShareMenu films={films} sharePath={sharePath} />
      </div>
      {films.length === 0 ? (
        <p className="py-24 text-center text-muted">Nothing here yet.</p>
      ) : (
        <>
          <FilmStats films={films} />
          <SortTabs basePath={sharePath} current={sort} />
          <FilmGrid films={films} />
        </>
      )}
    </div>
  );
}
