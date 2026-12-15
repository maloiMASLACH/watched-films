import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteFilm } from "@/app/actions";
import { Poster } from "@/components/poster";
import { SubmitButton } from "@/components/submit-button";
import { getWatchedFilm } from "@/lib/films";
import { posterUrl } from "@/lib/tmdb";
import { FilmEditor } from "./film-editor";

export default function FilmPage({ params }: PageProps<"/films/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface" />}>
      <Film params={params} />
    </Suspense>
  );
}

async function Film({ params }: Pick<PageProps<"/films/[id]">, "params">) {
  const { id } = await params;
  const film = await getWatchedFilm(id);
  if (!film) notFound();

  const backdrop = posterUrl(film.poster_path, "w342");

  return (
    <article className="space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground">
        ← My films
      </Link>

      <header className="relative isolate overflow-hidden rounded-2xl border border-border bg-surface">
        {backdrop && (
          <Image
            src={backdrop}
            alt=""
            fill
            sizes="100vw"
            className="-z-10 scale-125 object-cover opacity-30 blur-2xl"
          />
        )}
        <div className="flex gap-4 p-4 sm:gap-6 sm:p-6">
          <div className="w-28 shrink-0 shadow-2xl sm:w-44 md:w-56">
            <Poster path={film.poster_path} title={film.title} size="w500" sizes="(min-width: 768px) 224px, 176px" priority />
          </div>
          <div className="min-w-0 space-y-2 self-center sm:space-y-3">
            <h1 className="text-xl font-semibold leading-tight tracking-tight sm:text-3xl md:text-4xl">
              {film.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {film.year && <span className="text-muted">{film.year}</span>}
              {film.rating && (
                <span className="rounded-md bg-black/75 px-1.5 py-0.5 font-semibold text-amber-400">
                  ★ {film.rating}/10
                </span>
              )}
            </div>
            {film.overview && (
              <p className="hidden max-w-prose text-sm leading-relaxed text-foreground/80 sm:line-clamp-5 sm:block">
                {film.overview}
              </p>
            )}
            <a
              href={`https://www.themoviedb.org/movie/${film.tmdb_id}`}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-sm text-accent hover:underline"
            >
              View on TMDB ↗
            </a>
          </div>
        </div>
      </header>

      {film.overview && (
        <p className="text-sm leading-relaxed text-muted sm:hidden">{film.overview}</p>
      )}

      <div className="max-w-2xl space-y-6">
        <FilmEditor film={film} />

        <form action={deleteFilm.bind(null, film.id)} className="border-t border-border pt-6">
          <SubmitButton variant="danger" pendingText="Removing…">
            Remove from my films
          </SubmitButton>
        </form>
      </div>
    </article>
  );
}
