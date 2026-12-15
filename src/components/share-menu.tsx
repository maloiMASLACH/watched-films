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

export function ShareMenu({ films }: { films: ShareFilm[] }) {
  const [url, setUrl] = useState("");
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only values
    setUrl(`${window.location.origin}/share`);
    setCanNativeShare(typeof navigator.share === "function");
  }, []);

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

  const item = "flex w-full items-center rounded-md px-3 py-2 text-left text-sm hover:bg-background";

  return (
    <>
      <button
        popoverTarget="share-menu"
        className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-surface"
      >
        Share
      </button>

      <div
        id="share-menu"
        popover="auto"
        className="m-auto w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-border bg-surface p-3 text-foreground shadow-2xl backdrop:bg-black/50"
      >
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
          <a href="/share" target="_blank" className={item}>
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
          <a href="/share/films.csv" download className={item}>
            CSV <span className="ml-auto text-xs text-muted">Letterboxd import</span>
          </a>
          <a href="/share/films.json" download className={item}>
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
