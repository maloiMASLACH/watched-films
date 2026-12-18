import Link from "next/link";
import { Suspense } from "react";
import { FilmGrid, FilmStats, GridSkeleton, SortTabs } from "@/components/film-grid";
import { ShareMenu } from "@/components/share-menu";
import { getMyFilms, parseSort } from "@/lib/films";
import { getUser } from "@/lib/supabase/server";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <MyFilms searchParams={searchParams} />
    </Suspense>
  );
}

async function MyFilms({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const sort = parseSort((await searchParams).sort);
  const [films, user] = await Promise.all([getMyFilms(sort), getUser()]);

  if (films.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <div className="text-5xl">🍿</div>
        <h1 className="text-xl font-semibold">No films yet</h1>
        <p className="max-w-xs text-muted">
          Search for a film you&apos;ve watched and give it a rating, or import a CSV.
        </p>
        <div className="flex gap-2">
          <Link
            href="/search"
            className="rounded-full bg-accent px-5 py-2.5 font-medium text-accent-foreground"
          >
            Find a film
          </Link>
          <Link href="/import" className="rounded-full border border-border px-5 py-2.5">
            Import CSV
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">My films</h1>
        {user && <ShareMenu films={films} sharePath={`/share/${user.id}`} />}
      </div>
      <FilmStats films={films} />
      <SortTabs basePath="/" current={sort} />
      <FilmGrid films={films} filmHref={(film) => `/films/${film.id}`} />
    </div>
  );
}
