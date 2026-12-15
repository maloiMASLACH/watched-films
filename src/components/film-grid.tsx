import Link from "next/link";
import { Poster } from "@/components/poster";
import { SORTS, type FilmSort, type SharedFilm } from "@/lib/films";

export function SortTabs({ basePath, current }: { basePath: string; current: FilmSort }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 text-sm sm:mx-0 sm:px-0">
      {SORTS.map((s) => (
        <Link
          key={s.value}
          href={s.value === "recent" ? basePath : `${basePath}?sort=${s.value}`}
          scroll={false}
          className={`shrink-0 rounded-full border px-3 py-1.5 transition-colors ${
            s.value === current
              ? "border-accent/40 bg-accent/10 text-foreground"
              : "border-border text-muted hover:text-foreground"
          }`}
        >
          {s.label}
        </Link>
      ))}
    </div>
  );
}

export function FilmStats({ films }: { films: SharedFilm[] }) {
  const rated = films.filter((f) => f.rating);
  const average = rated.length
    ? (rated.reduce((sum, f) => sum + f.rating!, 0) / rated.length).toFixed(1)
    : "—";
  const thisYear = String(new Date().getFullYear());
  const watchedThisYear = films.filter((f) => f.watched_at.startsWith(thisYear)).length;

  const stats = [
    { label: "Films", value: films.length },
    { label: "Avg rating", value: average },
    { label: `In ${thisYear}`, value: watchedThisYear },
  ];

  return (
    <dl className="grid grid-cols-3 gap-2 sm:gap-3">
      {stats.map((s) => (
        <div key={s.label} className="rounded-xl border border-border bg-surface px-3 py-2.5 sm:px-4 sm:py-3">
          <dt className="text-xs text-muted">{s.label}</dt>
          <dd className="text-xl font-semibold tabular-nums sm:text-2xl">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// `filmHref` makes each card a link; without it the grid is read-only.
export function FilmGrid({
  films,
  filmHref,
}: {
  films: SharedFilm[];
  filmHref?: (film: SharedFilm) => string;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-5 min-[420px]:grid-cols-3 sm:gap-x-4 sm:gap-y-6 md:grid-cols-4 lg:grid-cols-6">
      {films.map((film, i) => {
        const card = (
          <>
            <div className="relative rounded-lg shadow-sm ring-1 ring-black/5 transition duration-200 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-black/20">
              <Poster
                path={film.poster_path}
                title={film.title}
                sizes="(min-width: 1024px) 16vw, (min-width: 768px) 25vw, (min-width: 420px) 33vw, 50vw"
                priority={i < 6}
              />
              {film.rating && (
                <span className="absolute right-1.5 top-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-xs font-semibold text-amber-400 backdrop-blur-sm sm:text-sm">
                  ★ {film.rating}
                </span>
              )}
            </div>
            <div>
              <p className="line-clamp-2 text-sm font-medium leading-snug">{film.title}</p>
              <p className="text-xs text-muted">{film.year ?? "—"}</p>
            </div>
          </>
        );
        return (
          <li key={film.id}>
            {filmHref ? (
              <Link href={filmHref(film)} className="group block space-y-2 rounded-lg outline-offset-4">
                {card}
              </Link>
            ) : (
              <div className="space-y-2">{card}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function GridSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 animate-pulse rounded-md bg-surface" />
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 min-[420px]:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 12 }, (_, i) => (
          <li key={i} className="aspect-[2/3] animate-pulse rounded-lg bg-surface" />
        ))}
      </ul>
    </div>
  );
}
