"use client";

import { useActionState } from "react";
import { saveFilm, type SaveFilmState } from "@/app/actions";
import { RatingInput } from "@/components/rating-input";
import type { WatchedFilm } from "@/lib/films";

export function FilmEditor({ film }: { film: WatchedFilm }) {
  const [state, action, pending] = useActionState<SaveFilmState, FormData>(
    saveFilm.bind(null, film.id),
    null,
  );

  return (
    <form action={action} className="space-y-5 rounded-xl border border-border bg-surface p-5">
      <div className="space-y-1">
        <span className="text-sm text-muted">My rating</span>
        <RatingInput name="rating" defaultValue={film.rating} />
      </div>

      <label className="block space-y-1">
        <span className="text-sm text-muted">Watched on</span>
        <input
          type="date"
          name="watched_at"
          defaultValue={film.watched_at}
          className="block rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-accent"
        />
      </label>

      <label className="block space-y-1">
        <span className="text-sm text-muted">My notes</span>
        <textarea
          name="description"
          defaultValue={film.description ?? ""}
          rows={6}
          placeholder="What did you think?"
          className="w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-accent"
        />
      </label>

      <div className="flex items-center gap-3">
        <button
          disabled={pending}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save"}
        </button>
        {state && !pending && (
          <span className={`text-sm ${state.ok ? "text-muted" : "text-danger"}`}>{state.message}</span>
        )}
      </div>
    </form>
  );
}
