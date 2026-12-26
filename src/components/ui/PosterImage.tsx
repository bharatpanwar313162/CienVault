"use client";

import { useState } from "react";
import { Film, Tv } from "lucide-react";
import { cn, getTmdbImageUrl } from "@/lib/utils";
import type { TmdbMediaType } from "@/types/media";

interface PosterImageProps {
  path: string | null | undefined;
  title: string;
  mediaType?: TmdbMediaType;
  size?: "w185" | "w342" | "w500" | "w780";
  className?: string;
}

export function PosterImage({
  path,
  title,
  mediaType = "movie",
  size = "w342",
  className,
}: PosterImageProps) {
  const [failed, setFailed] = useState(false);
  const url = getTmdbImageUrl(path, size);

  if (!url || failed) {
    return (
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-violet-950/70 via-[#141420] to-blue-950/60 p-3 text-center",
          className
        )}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-violet-300/80">
          {mediaType === "tv" ? (
            <Tv className="h-5 w-5" />
          ) : (
            <Film className="h-5 w-5" />
          )}
        </div>
        <span className="line-clamp-2 text-[11px] font-medium text-zinc-400">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={title}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
