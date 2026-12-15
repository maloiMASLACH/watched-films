import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteFilm } from "@/app/actions";
import { Poster } from "@/components/poster";
import { SubmitButton } from "@/components/submit-button";
import { getWatchedFilm } from "@/lib/films";
import { FilmEditor } from "./film-editor";

export default function FilmPage({ params }: PageProps<"/films/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-surface" />}>
      <Film params={params} />
    </Suspense>
  );
}

async function Film({ params }: Pick<PageProps<"/films/[id]">, "params">) {
  const { id } = await params;
  const film = await getWatchedFilm(id);
  if (!film) notFound();

  return (
    <article className="grid gap-8 md:grid-cols-[280px_1fr]">
      <div className="mx-auto w-48 md:w-full">
        <Poster path={film.poster_path} title={film.title} size="w500" sizes="280px" priority />
      </div>

      <div className="space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold">
            {film.title} {film.year && <span className="font-normal text-muted">({film.year})</span>}
          </h1>
          {film.overview && <p className="max-w-prose text-muted">{film.overview}</p>}
          <a
            href={`https://www.themoviedb.org/movie/${film.tmdb_id}`}
            target="_blank"
            rel="noreferrer"
            className="inline-block text-sm text-accent hover:underline"
          >
            View on TMDB ↗
          </a>
        </header>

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
