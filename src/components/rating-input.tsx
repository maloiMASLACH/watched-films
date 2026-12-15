"use client";

import { useState } from "react";

export function RatingInput({ name, defaultValue }: { name: string; defaultValue: number | null }) {
  const [value, setValue] = useState(defaultValue ?? 0);
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div className="flex items-center gap-3">
      <input type="hidden" name={name} value={value || ""} />
      <div className="flex" onMouseLeave={() => setHover(0)}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`Rate ${n} out of 10`}
            onMouseEnter={() => setHover(n)}
            onClick={() => setValue(n === value ? 0 : n)}
            className={`px-0.5 text-2xl leading-none transition-colors ${
              n <= shown ? "text-accent" : "text-border"
            }`}
          >
            ★
          </button>
        ))}
      </div>
      <span className="w-12 text-sm tabular-nums text-muted">{shown ? `${shown}/10` : "—"}</span>
    </div>
  );
}
