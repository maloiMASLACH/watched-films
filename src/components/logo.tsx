import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 text-lg font-semibold tracking-tight">
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG */}
      <img src="/icon.svg" alt="" width={28} height={28} className="size-7" />
      Films
    </Link>
  );
}
