import type { Metadata } from "next";
import { ImportForm } from "./import-form";

export const metadata: Metadata = { title: "Import" };

export default function ImportPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Import films</h1>
        <p className="text-sm text-muted">
          Upload the CSV you downloaded from <span className="text-foreground">Share → Download → CSV</span>,
          or a Letterboxd export (<code className="text-foreground">diary.csv</code>,{" "}
          <code className="text-foreground">ratings.csv</code> or <code className="text-foreground">watched.csv</code>).
        </p>
      </div>

      <ImportForm />

      <details className="rounded-2xl border border-border bg-surface p-4 text-sm">
        <summary className="cursor-pointer font-medium">How the file is read</summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">
          <li>
            Columns: <code>tmdbID</code>, <code>Title</code>, <code>Year</code>, <code>Rating10</code>,{" "}
            <code>WatchedDate</code>. Letterboxd&apos;s <code>Name</code>, <code>Rating</code> (0.5–5, doubled to
            1–10) and <code>Date</code> work too.
          </li>
          <li>Films are matched by TMDB id, or by title and year when there&apos;s no id.</li>
          <li>
            Films already in your list get the rating and date from the file. Empty cells keep what you had, and
            your notes are never changed.
          </li>
          <li>Up to 1,000 rows per file.</li>
        </ul>
      </details>
    </div>
  );
}
