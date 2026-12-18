"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { importCsv, type ImportState } from "./actions";

export function ImportForm() {
  const [state, action, pending] = useActionState<ImportState, FormData>(importCsv, null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <div className="space-y-4">
      <form action={action} className="space-y-4">
        <label
          onDragEnter={() => setDragging(true)}
          onDragLeave={() => setDragging(false)}
          onDrop={() => setDragging(false)}
          className={`relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-10 text-center transition-colors ${
            dragging ? "border-accent bg-accent/5" : "border-border bg-surface hover:border-muted"
          }`}
        >
          <svg viewBox="0 0 24 24" aria-hidden className="size-8 text-muted" fill="none" stroke="currentColor" strokeWidth={1.6}>
            <path d="M12 16V4M7 9l5-5 5 5M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="font-medium">{fileName ?? "Choose a CSV file"}</span>
          <span className="text-xs text-muted">{fileName ? "Click to pick another" : "or drop it here"}</span>
          {/* Covers the whole drop zone so a dropped file lands in the input. */}
          <input
            type="file"
            name="file"
            accept=".csv,text/csv"
            required
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>

        <button
          disabled={pending || !fileName}
          className="w-full rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-foreground disabled:opacity-50 sm:w-auto"
        >
          {pending ? "Importing… this can take a moment" : "Import"}
        </button>
      </form>

      {state && "error" in state && (
        <p className="rounded-xl border border-danger/40 px-4 py-3 text-sm text-danger">{state.error}</p>
      )}

      {state && "result" in state && !pending && <ImportSummary result={state.result} />}
    </div>
  );
}

function ImportSummary({ result }: { result: Extract<ImportState, { result: unknown }>["result"] }) {
  const { added, updated, skipped } = result;
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-4">
      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          { label: "Added", value: added },
          { label: "Updated", value: updated },
          { label: "Skipped", value: skipped.length },
        ].map((s) => (
          <div key={s.label} className="rounded-xl bg-background px-2 py-2">
            <dd className="text-xl font-semibold tabular-nums">{s.value}</dd>
            <dt className="text-xs text-muted">{s.label}</dt>
          </div>
        ))}
      </dl>

      {skipped.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-muted">Show skipped rows</summary>
          <ul className="mt-2 max-h-60 space-y-1 overflow-y-auto">
            {skipped.map((s) => (
              <li key={s.line} className="flex gap-2">
                <span className="w-12 shrink-0 tabular-nums text-muted">#{s.line}</span>
                <span className="min-w-0 flex-1 truncate">{s.label}</span>
                <span className="shrink-0 text-muted">{s.reason}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      {added + updated > 0 && (
        <Link href="/" className="inline-block text-sm text-accent hover:underline">
          Go to my films →
        </Link>
      )}
    </div>
  );
}
