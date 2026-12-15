import Image from "next/image";
import { posterUrl, type PosterSize } from "@/lib/tmdb";

export function Poster({
  path,
  title,
  size = "w342",
  sizes,
  priority,
}: {
  path: string | null;
  title: string;
  size?: PosterSize;
  sizes: string;
  priority?: boolean;
}) {
  const src = posterUrl(path, size);

  return (
    <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-surface">
      {src ? (
        <Image src={src} alt={title} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center p-3 text-center text-sm text-muted">
          {title}
        </div>
      )}
    </div>
  );
}
