export function TmdbAttribution() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 text-xs text-muted">
        <a
          href="https://www.themoviedb.org"
          target="_blank"
          rel="noreferrer"
          className="rounded bg-[#0d253f] px-1.5 py-0.5 font-bold text-[#01b4e4]"
        >
          TMDB
        </a>
        This product uses the TMDB API but is not endorsed or certified by TMDB.
      </div>
    </footer>
  );
}
