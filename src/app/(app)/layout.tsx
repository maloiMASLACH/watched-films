import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { HeaderNav, TabBar } from "@/components/nav-links";
import { TmdbAttribution } from "@/components/tmdb-attribution";
import { UserMenu } from "@/components/user-menu";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur-lg">
        <nav className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Logo />
          <HeaderNav />
          <Suspense fallback={<div className="ml-auto size-8 rounded-full bg-surface" />}>
            <UserMenu />
          </Suspense>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">{children}</main>

      {/* Bottom padding keeps the footer clear of the mobile tab bar. */}
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] sm:pb-0">
        <TmdbAttribution />
      </div>
      <TabBar />
    </>
  );
}
