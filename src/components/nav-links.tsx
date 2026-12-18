"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const LINKS = [
  { href: "/", label: "My films", icon: GridIcon, match: (p: string) => p === "/" || p.startsWith("/films") },
  { href: "/search", label: "Add film", icon: PlusIcon, match: (p: string) => p.startsWith("/search") },
  { href: "/import", label: "Import", icon: ImportIcon, match: (p: string) => p.startsWith("/import") },
];

// The pathname is request data on dynamic routes, so the links first render
// without highlighting in the static shell and the active state streams in.
function withPathname(View: (props: { pathname: string }) => React.ReactNode) {
  function Active() {
    return <View pathname={usePathname()} />;
  }
  return function Nav() {
    return (
      <Suspense fallback={<View pathname="" />}>
        <Active />
      </Suspense>
    );
  };
}

// Desktop: inline links in the header.
export const HeaderNav = withPathname(function HeaderNavView({ pathname }) {
  return (
    <div className="hidden items-center gap-1 sm:flex">
      {LINKS.map(({ href, label, match }) => (
        <Link
          key={href}
          href={href}
          className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
            match(pathname) ? "bg-surface text-foreground" : "text-muted hover:text-foreground"
          }`}
        >
          {label}
        </Link>
      ))}
    </div>
  );
});

// Mobile: fixed tab bar at the bottom, above the home indicator.
export const TabBar = withPathname(function TabBarView({ pathname }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg sm:hidden">
      <div className="grid grid-cols-3">
        {LINKS.map(({ href, label, icon: Icon, match }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
              match(pathname) ? "text-accent" : "text-muted"
            }`}
          >
            <Icon />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
});

function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="3.5" y="3.5" width="7" height="9" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="9" rx="1.5" />
      <rect x="3.5" y="15.5" width="7" height="5" rx="1.5" />
      <rect x="13.5" y="15.5" width="7" height="5" rx="1.5" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8v8M8 12h8" strokeLinecap="round" />
    </svg>
  );
}

function ImportIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 15.5v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
