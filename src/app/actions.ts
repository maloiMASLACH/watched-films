"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMovie, releaseYear } from "@/lib/tmdb";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

export async function addFilm(tmdbId: number) {
  const { supabase, user } = await requireUser();

  // Take the film details from TMDB rather than trusting the client.
  const movie = await getMovie(tmdbId);

  const { data, error } = await supabase
    .from("watched_films")
    .upsert(
      {
        user_id: user.id,
        tmdb_id: movie.id,
        title: movie.title,
        year: releaseYear(movie.release_date),
        poster_path: movie.poster_path,
        overview: movie.overview || null,
      },
      { onConflict: "user_id,tmdb_id" },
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
  const { supabase } = await requireUser();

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
  const { supabase } = await requireUser();
  const { error } = await supabase.from("watched_films").delete().eq("id", id);
  if (error) throw error;

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signInWithGoogle() {
  const supabase = await createClient();
  const origin = (await headers()).get("origin");
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
