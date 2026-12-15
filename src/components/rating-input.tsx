"use client";

import { useState } from "react";

export function RatingInput({ name, defaultValue }: { name: string; defaultValue: number | null }) {
  const [value, setValue] = useState(defaultValue ?? 0);
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div className="flex items-center gap-3">
      <input type="hidden" name={name} value={value || ""} />
      {/* Ten equal columns so the stars fill the width on small phones. */}
      <div className="grid max-w-xs flex-1 grid-cols-10" onMouseLeave={() => setHover(0)}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`Rate ${n} out of 10`}
            aria-pressed={n === value}
            onMouseEnter={() => setHover(n)}
            onClick={() => setValue(n === value ? 0 : n)}
            className={`py-1 text-[1.6rem] leading-none transition-transform active:scale-90 sm:text-3xl ${
              n <= shown ? "text-accent" : "text-border"
            }`}
          >
            ★
          </button>
        ))}
      </div>
      <span className="w-12 shrink-0 text-sm font-medium tabular-nums">{shown ? `${shown}/10` : "—"}</span>
    </div>
  );
}
