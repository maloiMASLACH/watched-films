"use client";

import { useEffect, useState } from "react";

type ShareFilm = { tmdb_id: number; title: string; year: number | null; rating: number | null };

const TITLE = "Films I've watched";

function asText(films: ShareFilm[]) {
  const lines = films.map(
    (f, i) => `${i + 1}. ${f.title}${f.year ? ` (${f.year})` : ""}${f.rating ? ` — ★ ${f.rating}/10` : ""}`,
  );
  return [`${TITLE} (${films.length})`, "", ...lines].join("\n");
}

function asMarkdown(films: ShareFilm[]) {
  const lines = films.map(
    (f) =>
      `- [${f.title}${f.year ? ` (${f.year})` : ""}](https://www.themoviedb.org/movie/${f.tmdb_id})` +
      (f.rating ? ` — ★ ${f.rating}/10` : ""),
  );
  return [`## ${TITLE}`, "", ...lines].join("\n");
}

export function ShareMenu({ films, sharePath }: { films: ShareFilm[]; sharePath: string }) {
  const [url, setUrl] = useState("");
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only values
    setUrl(`${window.location.origin}${sharePath}`);
    setCanNativeShare(typeof navigator.share === "function");
  }, [sharePath]);

  async function copy(label: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  }

  const message = `${TITLE}: ${films.length} films with my ratings`;
  const encodedUrl = encodeURIComponent(url);
  const encodedMessage = encodeURIComponent(message);

  const links = [
    { label: "Telegram", href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedMessage}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${message}\n${url}`)}` },
    { label: "X", href: `https://x.com/intent/post?text=${encodedMessage}&url=${encodedUrl}` },
    {
      label: "Email",
      href: `mailto:?subject=${encodeURIComponent(TITLE)}&body=${encodeURIComponent(`${message}\n${url}\n\n${asText(films)}`)}`,
    },
  ];

  const item = "flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm hover:bg-surface-2 sm:py-2";

  return (
    <>
      <button
        popoverTarget="share-menu"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm transition-colors hover:bg-surface"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Share
      </button>

      <div
        id="share-menu"
        popover="auto"
        className="mx-0 mb-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-2xl border border-border bg-surface p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-foreground shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm sm:m-auto sm:w-88 sm:rounded-2xl sm:pb-3"
      >
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-border sm:hidden" />
        <div className="mb-2 flex items-center justify-between px-3 pt-1">
          <h2 className="font-semibold">Share list</h2>
          <button popoverTarget="share-menu" popoverTargetAction="hide" className="text-muted" aria-label="Close">
            ✕
          </button>
        </div>

        <Section title="Link">
          <button className={item} onClick={() => copy("link", url)}>
            {copied === "link" ? "✓ Link copied" : "Copy link"}
          </button>
          {canNativeShare && (
            <button className={item} onClick={() => navigator.share({ title: TITLE, text: message, url }).catch(() => {})}>
              Share via device…
            </button>
          )}
          <a href={sharePath} target="_blank" className={item}>
            Open public page ↗
          </a>
        </Section>

        <Section title="Send to">
          <div className="grid grid-cols-2">
            {links.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className={item}>
                {l.label}
              </a>
            ))}
          </div>
        </Section>

        <Section title="Copy list">
          <button className={item} onClick={() => copy("text", asText(films))}>
            {copied === "text" ? "✓ Copied" : "As plain text"}
          </button>
          <button className={item} onClick={() => copy("markdown", asMarkdown(films))}>
            {copied === "markdown" ? "✓ Copied" : "As Markdown"}
          </button>
        </Section>

        <Section title="Download">
          <a href={`${sharePath}/films.csv`} download className={item}>
            CSV <span className="ml-auto text-xs text-muted">Letterboxd import</span>
          </a>
          <a href={`${sharePath}/films.json`} download className={item}>
            JSON
          </a>
        </Section>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-border py-2">
      <p className="px-3 pb-1 text-xs uppercase tracking-wide text-muted">{title}</p>
      {children}
    </div>
  );
}
