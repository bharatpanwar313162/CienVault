"use client";

import { Check, Heart, Star, Trash2 } from "lucide-react";
import { CONTENT_TYPE_META, WATCH_STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { PosterImage } from "@/components/ui/PosterImage";
import type { MediaItem } from "@/types/media";

interface MediaCardProps {
  item: MediaItem;
  onOpen: (item: MediaItem) => void;
  onToggleWatched: (item: MediaItem) => void;
  onToggleFavorite: (item: MediaItem) => void;
  onRequestDelete: (item: MediaItem) => void;
}

export function MediaCard({
  item,
  onOpen,
  onToggleWatched,
  onToggleFavorite,
  onRequestDelete,
}: MediaCardProps) {
  const isWatched = item.status === "watched";
  const statusMeta = WATCH_STATUS_META[item.status];
  const typeMeta = CONTENT_TYPE_META[item.content_type];
  const isSeries = item.tmdb_media_type === "tv";
  const progressPct =
    isSeries && item.total_episodes > 0
      ? Math.min(100, Math.round((item.episodes_watched / item.total_episodes) * 100))
      : 0;

  return (
    <div
      onClick={() => onOpen(item)}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12121b] transition duration-200 hover:-translate-y-1 hover:border-violet-500/45 hover:shadow-xl hover:shadow-violet-950/30"
    >
      {/* Poster Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900">
        <PosterImage
          path={item.poster_path}
          title={item.title}
          mediaType={item.tmdb_media_type}
        />

        {/* Gradient scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d14] via-transparent to-black/35 opacity-90" />

        {/* Top Left: Category badge */}
        <span
          className={cn(
            "absolute left-2 top-2 rounded-lg border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md",
            typeMeta.bg,
            typeMeta.border,
            typeMeta.color
          )}
        >
          {typeMeta.label}
        </span>

        {/* Top Right: Quick Tick Mark Checkbox */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatched(item);
          }}
          title={isWatched ? "Marked as watched (click to toggle)" : "Mark as watched"}
          aria-label={isWatched ? `Mark ${item.title} as unwatched` : `Mark ${item.title} as watched`}
          className={cn(
            "absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-xl border backdrop-blur-md transition active:scale-90",
            isWatched
              ? "border-emerald-400/60 bg-emerald-500 text-white shadow-lg shadow-emerald-600/30"
              : "border-white/25 bg-black/50 text-white/60 hover:border-emerald-400/60 hover:bg-emerald-500/30 hover:text-white"
          )}
        >
          <Check className={cn("h-4 w-4", isWatched ? "stroke-[3]" : "stroke-[2.2]")} />
        </button>

        {/* Bottom Overlay: Rating & Fav */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
          {item.personal_rating !== null ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-black/75 px-2 py-0.5 text-[11px] font-bold text-amber-300 backdrop-blur-sm">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {item.personal_rating}
            </span>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(item);
              }}
              aria-label={item.is_favorite ? "Remove from favourites" : "Add to favourites"}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-lg backdrop-blur-sm transition active:scale-90",
                item.is_favorite
                  ? "bg-rose-500/25 text-rose-400"
                  : "bg-black/50 text-white/60 opacity-100 hover:text-rose-300 sm:opacity-0 sm:group-hover:opacity-100"
              )}
            >
              <Heart className={cn("h-3.5 w-3.5", item.is_favorite && "fill-rose-400")} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRequestDelete(item);
              }}
              aria-label={`Delete ${item.title}`}
              className="hidden h-7 w-7 items-center justify-center rounded-lg bg-black/50 text-white/60 backdrop-blur-sm transition hover:bg-rose-500/30 hover:text-rose-200 sm:flex sm:opacity-0 sm:group-hover:opacity-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Series Progress Strip */}
      {isSeries && item.total_episodes > 0 && (
        <div className="h-1 w-full bg-white/[0.08]">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* Meta Footer */}
      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <h3 className="truncate text-sm font-semibold text-white">
            {item.title}
          </h3>
          <div className="mt-0.5 flex items-center justify-between text-[11px] text-zinc-500">
            <span>{item.release_year ?? "TBA"}</span>
            {isSeries && item.total_seasons > 0 && (
              <span>
                S{item.seasons_watched}/{item.total_seasons} · {item.episodes_watched}/{item.total_episodes} ep
              </span>
            )}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold",
              statusMeta.bg,
              statusMeta.border,
              statusMeta.color
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dot)} />
            {statusMeta.shortLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
