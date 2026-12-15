"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getMovie, releaseYear } from "@/lib/tmdb";

export async function addFilm(tmdbId: number) {
  // Take the film details from TMDB rather than trusting the client.
  const movie = await getMovie(tmdbId);

  const { data, error } = await supabase
    .from("watched_films")
    .upsert(
      {
        tmdb_id: movie.id,
        title: movie.title,
        year: releaseYear(movie.release_date),
        poster_path: movie.poster_path,
        overview: movie.overview || null,
      },
      { onConflict: "tmdb_id" },
    )
    .select("id")
    .single();
  if (error) throw error;

  revalidatePath("/", "layout");
  redirect(`/films/${data.id}`);
}

export type SaveFilmState = { ok: boolean; message: string } | null;

export async function saveFilm(
  id: string,
  _prev: SaveFilmState,
  formData: FormData,
): Promise<SaveFilmState> {
  const ratingRaw = Number(formData.get("rating"));
  const rating = Number.isInteger(ratingRaw) && ratingRaw >= 1 && ratingRaw <= 10 ? ratingRaw : null;
  const description = String(formData.get("description") ?? "").trim() || null;
  const watchedAt = String(formData.get("watched_at") ?? "");

  const { error } = await supabase
    .from("watched_films")
    .update({
      rating,
      description,
      ...(/^\d{4}-\d{2}-\d{2}$/.test(watchedAt) && { watched_at: watchedAt }),
    })
    .eq("id", id);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/", "layout");
  return { ok: true, message: "Saved" };
}

export async function deleteFilm(id: string) {
  const { error } = await supabase.from("watched_films").delete().eq("id", id);
  if (error) throw error;

  revalidatePath("/", "layout");
  redirect("/");
}
