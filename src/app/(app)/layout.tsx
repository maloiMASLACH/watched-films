import Link from "next/link";
import { TmdbAttribution } from "@/components/tmdb-attribution";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            🎬 Films
          </Link>
          <Link href="/" className="text-sm text-muted hover:text-foreground">
            My films
          </Link>
          <Link href="/search" className="text-sm text-muted hover:text-foreground">
            Add film
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>

      <TmdbAttribution />
    </>
  );
}
