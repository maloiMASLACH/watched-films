import Link from "next/link";
import { Poster } from "@/components/poster";
import { SORTS, type FilmSort, type SharedFilm } from "@/lib/films";

export function SortTabs({ basePath, current }: { basePath: string; current: FilmSort }) {
  return (
    <div className="flex gap-1 text-sm">
      {SORTS.map((s) => (
        <Link
          key={s.value}
          href={s.value === "recent" ? basePath : `${basePath}?sort=${s.value}`}
          className={`rounded-full px-3 py-1 ${
            s.value === current ? "bg-surface text-foreground" : "text-muted hover:text-foreground"
          }`}
        >
          {s.label}
        </Link>
      ))}
    </div>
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
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {films.map((film, i) => {
        const card = (
          <>
            <div className="relative transition-transform group-hover:-translate-y-1">
              <Poster
                path={film.poster_path}
                title={film.title}
                sizes="(min-width: 1024px) 16vw, (min-width: 640px) 25vw, 50vw"
                priority={i < 6}
              />
              {film.rating && (
                <span className="absolute right-2 top-2 rounded-md bg-black/75 px-1.5 py-0.5 text-sm font-semibold text-amber-400">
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
              <Link href={filmHref(film)} className="group block space-y-2">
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
    <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {Array.from({ length: 12 }, (_, i) => (
        <li key={i} className="aspect-[2/3] animate-pulse rounded-lg bg-surface" />
      ))}
    </ul>
  );
}
