"use client";

import { useMemo, useState } from "react";
import { Check, Play, Shuffle, Star, X } from "lucide-react";
import { CONTENT_TYPE_LIST, CONTENT_TYPE_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { PosterImage } from "@/components/ui/PosterImage";
import type { ContentType, MediaItem } from "@/types/media";

interface RandomPickerModalProps {
  open: boolean;
  onClose: () => void;
  items: MediaItem[];
  onOpenItem: (item: MediaItem) => void;
  onMarkWatching: (item: MediaItem) => void;
}

export function RandomPickerModal({
  open,
  onClose,
  items,
  onOpenItem,
  onMarkWatching,
}: RandomPickerModalProps) {
  const [filterType, setFilterType] = useState<ContentType | "all">("all");
  const [picked, setPicked] = useState<MediaItem | null>(null);
  const [spinning, setSpinning] = useState(false);

  const pool = useMemo(
    () =>
      items.filter(
        (i) =>
          i.status === "want_to_watch" &&
          (filterType === "all" || i.content_type === filterType)
      ),
    [items, filterType]
  );

  const handleSpin = () => {
    if (pool.length === 0) {
      setPicked(null);
      return;
    }
    setSpinning(true);
    let ticks = 0;
    const interval = setInterval(() => {
      const idx = Math.floor(Math.random() * pool.length);
      setPicked(pool[idx]);
      ticks += 1;
      if (ticks >= 10) {
        clearInterval(interval);
        setSpinning(false);
      }
    }, 65);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-scale-in w-full max-w-md rounded-2xl border border-white/12 bg-[#11111a] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Random Watchlist Picker"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Random Picker</h2>
            <p className="text-xs text-zinc-400">
              Can&apos;t decide? Let CineVault pick from your Watchlist.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Category filter pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setFilterType("all");
              setPicked(null);
            }}
            className={cn(
              "rounded-lg border px-2.5 py-1 text-xs font-medium transition",
              filterType === "all"
                ? "border-violet-500/40 bg-violet-500/20 text-violet-200"
                : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
            )}
          >
            All ({items.filter((i) => i.status === "want_to_watch").length})
          </button>
          {CONTENT_TYPE_LIST.map((ct) => {
            const count = items.filter(
              (i) => i.status === "want_to_watch" && i.content_type === ct
            ).length;
            return (
              <button
                key={ct}
                type="button"
                onClick={() => {
                  setFilterType(ct);
                  setPicked(null);
                }}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-xs font-medium transition",
                  filterType === ct
                    ? "border-violet-500/40 bg-violet-500/20 text-violet-200"
                    : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                )}
              >
                {CONTENT_TYPE_META[ct].label} ({count})
              </button>
            );
          })}
        </div>

        {/* Result display */}
        <div className="mt-5 flex min-h-52 flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-black/30 p-5 text-center">
          {pool.length === 0 ? (
            <p className="text-sm text-zinc-400">
              No titles in your Want to Watch list for this category yet.
            </p>
          ) : picked ? (
            <div className="flex w-full items-center gap-4 text-left">
              <div className="h-32 w-22 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-zinc-900 shadow-xl">
                <PosterImage
                  path={picked.poster_path}
                  title={picked.title}
                  mediaType={picked.tmdb_media_type}
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="rounded-md bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                  {CONTENT_TYPE_META[picked.content_type].label}
                </span>
                <h3 className="mt-1.5 text-base font-bold text-white">
                  {picked.title}
                </h3>
                <div className="mt-1 flex items-center gap-2 text-xs text-zinc-400">
                  <span>{picked.release_year ?? "TBA"}</span>
                  {picked.vote_average !== null && (
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {picked.vote_average}
                    </span>
                  )}
                </div>
                {picked.overview && (
                  <p className="mt-2 line-clamp-2 text-xs text-zinc-500">
                    {picked.overview}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-zinc-400">
              <Shuffle className="h-8 w-8 text-violet-400/70" />
              <p className="text-sm">
                Ready to choose from <strong className="text-white">{pool.length}</strong> watchlist{" "}
                {pool.length === 1 ? "title" : "titles"}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={pool.length === 0 || spinning}
            onClick={handleSpin}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-blue-500 disabled:opacity-50"
          >
            <Shuffle className={cn("h-4 w-4", spinning && "animate-spin")} />
            {picked ? "Pick Again" : "Pick Random Title"}
          </button>

          {picked && !spinning && (
            <>
              <button
                type="button"
                onClick={() => {
                  onMarkWatching(picked);
                  onClose();
                }}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
              >
                <Play className="h-3.5 w-3.5" /> Start
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenItem(picked);
                  onClose();
                }}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
              >
                <Check className="h-3.5 w-3.5" /> Details
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
