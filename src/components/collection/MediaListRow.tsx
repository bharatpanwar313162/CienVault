"use client";

import { Check, Heart, Star, Trash2 } from "lucide-react";
import { CONTENT_TYPE_META, WATCH_STATUS_META } from "@/lib/constants";
import { cn, formatShortDate } from "@/lib/utils";
import { PosterImage } from "@/components/ui/PosterImage";
import type { MediaItem } from "@/types/media";

interface MediaListRowProps {
  item: MediaItem;
  onOpen: (item: MediaItem) => void;
  onToggleWatched: (item: MediaItem) => void;
  onToggleFavorite: (item: MediaItem) => void;
  onRequestDelete: (item: MediaItem) => void;
}

export function MediaListRow({
  item,
  onOpen,
  onToggleWatched,
  onToggleFavorite,
  onRequestDelete,
}: MediaListRowProps) {
  const isWatched = item.status === "watched";
  const statusMeta = WATCH_STATUS_META[item.status];
  const typeMeta = CONTENT_TYPE_META[item.content_type];
  const isSeries = item.tmdb_media_type === "tv";

  return (
    <div
      onClick={() => onOpen(item)}
      className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#12121b] p-2.5 transition hover:border-violet-500/40 hover:bg-[#171724] sm:gap-4 sm:p-3"
    >
      {/* Tick Checkbox */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleWatched(item);
        }}
        title={isWatched ? "Mark as unwatched" : "Mark as watched"}
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition active:scale-90",
          isWatched
            ? "border-emerald-400 bg-emerald-500 text-white"
            : "border-white/20 bg-white/[0.04] text-transparent hover:border-emerald-400/60"
        )}
      >
        <Check className="h-4 w-4 stroke-[3]" />
      </button>

      {/* Poster Thumbnail */}
      <div className="h-16 w-11 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
        <PosterImage
          path={item.poster_path}
          title={item.title}
          mediaType={item.tmdb_media_type}
          size="w185"
        />
      </div>

      {/* Title & Metadata */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-sm font-semibold text-white">
            {item.title}
          </h3>
          <span className="text-xs text-zinc-500">
            {item.release_year ?? "TBA"}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "rounded-md border px-1.5 py-0.5 text-[10px] font-semibold",
              typeMeta.bg,
              typeMeta.border,
              typeMeta.color
            )}
          >
            {typeMeta.label}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold",
              statusMeta.bg,
              statusMeta.border,
              statusMeta.color
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dot)} />
            {statusMeta.label}
          </span>
          {isSeries && item.total_seasons > 0 && (
            <span className="text-[11px] text-zinc-400">
              {item.seasons_watched}/{item.total_seasons} seasons · {item.episodes_watched}/{item.total_episodes} ep
            </span>
          )}
          {item.watched_date && (
            <span className="hidden text-[11px] text-zinc-500 md:inline">
              Watched {formatShortDate(item.watched_date)}
            </span>
          )}
        </div>
      </div>

      {/* Rating */}
      <div className="hidden w-16 shrink-0 items-center justify-end gap-1 text-xs font-semibold text-amber-300 sm:flex">
        {item.personal_rating !== null ? (
          <>
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {item.personal_rating}
          </>
        ) : (
          <span className="text-zinc-600">—</span>
        )}
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(item);
          }}
          aria-label="Toggle favourite"
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-white/10",
            item.is_favorite ? "text-rose-400" : "text-zinc-500 hover:text-rose-300"
          )}
        >
          <Heart className={cn("h-4 w-4", item.is_favorite && "fill-rose-400")} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRequestDelete(item);
          }}
          aria-label={`Delete ${item.title}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-rose-500/15 hover:text-rose-300"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
