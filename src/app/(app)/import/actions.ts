"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { importFilms, readCsvFilms, type ImportResult } from "@/lib/import";
import { getUser } from "@/lib/supabase/server";

export type ImportState = { error: string } | { result: ImportResult } | null;

export async function importCsv(_prev: ImportState, formData: FormData): Promise<ImportState> {
  const user = await getUser();
  if (!user) redirect("/login");

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a CSV file first." };

  const { films, error } = readCsvFilms(await file.text());
  if (error) return { error };
  if (films.length === 0) return { error: "No films found in the file." };

  try {
    const result = await importFilms(user.id, films);
    revalidatePath("/", "layout");
    return { result };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Import failed." };
  }
}
