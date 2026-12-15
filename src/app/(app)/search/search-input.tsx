"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState, useTransition } from "react";

const DEBOUNCE_MS = 400;
const MIN_LENGTH = 2;

function searchHref(query: string) {
  return query ? `/search?q=${encodeURIComponent(query)}` : "/search";
}

export function SearchInput({ query }: { query: string }) {
  const router = useRouter();
  const [value, setValue] = useState(query);
  const [pending, startTransition] = useTransition();
  const [navigated, setNavigated] = useState(query);

  // The URL changed without typing (back/forward): show that query in the box.
  const [prevQuery, setPrevQuery] = useState(query);
  if (query !== prevQuery) {
    setPrevQuery(query);
    if (query !== navigated) {
      setNavigated(query);
      setValue(query);
    }
  }

  function navigate(next: string) {
    if (next === navigated) return;
    setNavigated(next);
    startTransition(() => router.replace(searchHref(next), { scroll: false }));
  }

  const onDebounced = useEffectEvent(navigate);

  useEffect(() => {
    const next = value.trim();
    if (next.length > 0 && next.length < MIN_LENGTH) return;
    const timer = setTimeout(() => onDebounced(next), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <form
      role="search"
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        navigate(value.trim());
      }}
    >
      <div className="relative flex-1">
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <input
          name="q"
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search for a film…"
          autoFocus
          autoComplete="off"
          className="w-full rounded-full border border-border bg-surface py-3 pl-11 pr-10 text-base outline-none transition-colors focus:border-accent"
        />
        {pending && (
          <span
            aria-label="Searching"
            className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin rounded-full border-2 border-border border-t-accent"
          />
        )}
      </div>
      <button className="hidden rounded-full bg-accent px-6 font-medium text-accent-foreground sm:block">Search</button>
    </form>
  );
}
