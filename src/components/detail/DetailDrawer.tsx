"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  Check,
  CheckCheck,
  Clock,
  Globe,
  Heart,
  Minus,
  Plus,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  CONTENT_TYPE_LIST,
  CONTENT_TYPE_META,
  WATCH_STATUS_LIST,
  WATCH_STATUS_META,
} from "@/lib/constants";
import {
  cn,
  getLanguageName,
  getTmdbImageUrl,
  markAllSeasonsCompleted,
  recalculateSeasonTotals,
  todayIsoDate,
} from "@/lib/utils";
import { PosterImage } from "@/components/ui/PosterImage";
import type {
  ContentType,
  MediaItem,
  SeasonProgress,
  UpdateMediaInput,
  WatchStatus,
} from "@/types/media";

interface DetailDrawerProps {
  item: MediaItem | null;
  onClose: () => void;
  onUpdate: (id: string, patch: UpdateMediaInput) => Promise<void>;
  onRequestDelete: (item: MediaItem) => void;
}

export function DetailDrawer({
  item,
  onClose,
  onUpdate,
  onRequestDelete,
}: DetailDrawerProps) {
  const [notes, setNotes] = useState("");
  const [notesDirty, setNotesDirty] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);

  const itemId = item?.id;
  const itemNotes = item?.personal_notes ?? "";

  useEffect(() => {
    if (itemId) {
      setNotes(itemNotes);
      setNotesDirty(false);
    }
  }, [itemId, itemNotes]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const isSeries = item.tmdb_media_type === "tv";
  const backdropUrl = getTmdbImageUrl(item.backdrop_path, "w780");
  const totalEpisodes = item.total_episodes || 0;
  const watchedEpisodes = item.episodes_watched || 0;
  const progressPct =
    totalEpisodes > 0
      ? Math.min(100, Math.round((watchedEpisodes / totalEpisodes) * 100))
      : 0;

  const handleStatusChange = async (status: WatchStatus) => {
    const patch: UpdateMediaInput = { status };
    if (status === "watched" && !item.watched_date) {
      patch.watched_date = todayIsoDate();
    }
    if (status === "watched" && isSeries && item.seasons_data.length > 0) {
      const allCompleted = markAllSeasonsCompleted(item.seasons_data, true);
      const totals = recalculateSeasonTotals(allCompleted);
      patch.seasons_data = allCompleted;
      patch.seasons_watched = totals.seasons_watched;
      patch.episodes_watched = totals.episodes_watched;
      patch.total_seasons = totals.total_seasons;
      patch.total_episodes = totals.total_episodes;
    }
    await onUpdate(item.id, patch);
  };

  const handleToggleSeason = async (seasonNumber: number) => {
    const updatedSeasons: SeasonProgress[] = item.seasons_data.map((s) => {
      if (s.season_number !== seasonNumber) return s;
      const nextCompleted = !s.completed;
      return {
        ...s,
        completed: nextCompleted,
        watched_episodes: nextCompleted ? s.episode_count : 0,
      };
    });
    const totals = recalculateSeasonTotals(updatedSeasons);
    const allDone =
      updatedSeasons.length > 0 && updatedSeasons.every((s) => s.completed);
    const anyProgress = totals.episodes_watched > 0;

    const patch: UpdateMediaInput = {
      seasons_data: updatedSeasons,
      ...totals,
    };

    if (allDone && item.status !== "watched") {
      patch.status = "watched";
      patch.watched_date = item.watched_date ?? todayIsoDate();
    } else if (!allDone && anyProgress && item.status === "want_to_watch") {
      patch.status = "watching";
    }

    await onUpdate(item.id, patch);
  };

  const handleAdjustSeasonEpisodes = async (
    seasonNumber: number,
    delta: number
  ) => {
    const updatedSeasons: SeasonProgress[] = item.seasons_data.map((s) => {
      if (s.season_number !== seasonNumber) return s;
      const nextEp = Math.max(
        0,
        Math.min(s.episode_count, (s.watched_episodes || 0) + delta)
      );
      return {
        ...s,
        watched_episodes: nextEp,
        completed: s.episode_count > 0 && nextEp >= s.episode_count,
      };
    });
    const totals = recalculateSeasonTotals(updatedSeasons);
    const allDone =
      updatedSeasons.length > 0 && updatedSeasons.every((s) => s.completed);

    const patch: UpdateMediaInput = {
      seasons_data: updatedSeasons,
      ...totals,
    };
    if (allDone && item.status !== "watched") {
      patch.status = "watched";
      patch.watched_date = item.watched_date ?? todayIsoDate();
    } else if (!allDone && totals.episodes_watched > 0 && item.status === "want_to_watch") {
      patch.status = "watching";
    }

    await onUpdate(item.id, patch);
  };

  const handleMarkAllSeasons = async (completed: boolean) => {
    const updatedSeasons = markAllSeasonsCompleted(item.seasons_data, completed);
    const totals = recalculateSeasonTotals(updatedSeasons);
    const patch: UpdateMediaInput = {
      seasons_data: updatedSeasons,
      ...totals,
    };
    if (completed) {
      patch.status = "watched";
      patch.watched_date = item.watched_date ?? todayIsoDate();
    }
    await onUpdate(item.id, patch);
  };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      await onUpdate(item.id, { personal_notes: notes.trim() || null });
      setNotesDirty(false);
    } finally {
      setSavingNotes(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        className="animate-slide-in-right flex h-full w-full max-w-xl flex-col overflow-hidden border-l border-white/10 bg-[#0f0f17] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`${item.title} details`}
      >
        {/* Backdrop Header */}
        <div className="relative h-44 shrink-0 overflow-hidden bg-gradient-to-br from-violet-950 via-[#12121f] to-blue-950">
          {backdropUrl && (
            <img
              src={backdropUrl}
              alt=""
              className="h-full w-full object-cover opacity-50"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f17] via-[#0f0f17]/40 to-black/30" />

          <div className="absolute right-4 top-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdate(item.id, { is_favorite: !item.is_favorite })}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl border backdrop-blur-md transition",
                item.is_favorite
                  ? "border-rose-500/40 bg-rose-500/25 text-rose-300"
                  : "border-white/15 bg-black/45 text-zinc-200 hover:bg-white/15"
              )}
              title={item.is_favorite ? "Remove from favourites" : "Add to favourites"}
              aria-label="Toggle favourite"
            >
              <Heart
                className={cn("h-4 w-4", item.is_favorite && "fill-rose-400 text-rose-400")}
              />
            </button>
            <button
              type="button"
              onClick={() => onRequestDelete(item)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black/45 text-zinc-300 backdrop-blur-md transition hover:border-rose-500/40 hover:bg-rose-500/20 hover:text-rose-300"
              title="Delete from collection"
              aria-label="Delete title"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black/45 text-zinc-200 backdrop-blur-md transition hover:bg-white/15"
              aria-label="Close drawer"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 pb-10">
          {/* Poster & Core Meta */}
          <div className="-mt-16 relative flex gap-4">
            <div className="h-36 w-24 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-zinc-900 shadow-2xl">
              <PosterImage
                path={item.poster_path}
                title={item.title}
                mediaType={item.tmdb_media_type}
              />
            </div>
            <div className="min-w-0 flex-1 pt-12">
              <h2 className="text-xl font-bold leading-tight text-white">
                {item.title}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                {item.release_year && <span>{item.release_year}</span>}
                {item.runtime && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {item.runtime} min{isSeries ? "/ep" : ""}
                  </span>
                )}
                {item.original_language && (
                  <span className="inline-flex items-center gap-1">
                    <Globe className="h-3 w-3" />
                    {getLanguageName(item.original_language)}
                  </span>
                )}
                {item.vote_average !== null && (
                  <span className="inline-flex items-center gap-1 font-medium text-amber-300">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {item.vote_average} TMDB
                  </span>
                )}
              </div>
              {item.genres.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {item.genres.slice(0, 4).map((g) => (
                    <span
                      key={g}
                      className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] text-zinc-300"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {item.overview && (
            <p className="text-sm leading-relaxed text-zinc-400">
              {item.overview}
            </p>
          )}

          {/* Watch Status Selector */}
          <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Watch Status
              </span>
              <span className="text-[11px] text-zinc-500">
                TMDB ID: {item.tmdb_id}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {WATCH_STATUS_LIST.map((st) => {
                const meta = WATCH_STATUS_META[st];
                const active = item.status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(st)}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                      active
                        ? cn(meta.bg, meta.border, meta.color)
                        : "border-white/[0.07] bg-white/[0.03] text-zinc-400 hover:bg-white/[0.07] hover:text-white"
                    )}
                  >
                    <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                    <span className="truncate">{meta.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Category Override & Date Watched */}
            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-zinc-500">
                  Category
                </span>
                <select
                  value={item.content_type}
                  onChange={(e) =>
                    onUpdate(item.id, {
                      content_type: e.target.value as ContentType,
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#171724] px-3 py-2 text-xs font-medium text-white outline-none focus:border-violet-500/60"
                >
                  {CONTENT_TYPE_LIST.map((ct) => (
                    <option key={ct} value={ct}>
                      {CONTENT_TYPE_META[ct].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="flex items-center gap-1 text-[11px] font-medium text-zinc-500">
                  <Calendar className="h-3 w-3" /> Date Watched
                </span>
                <input
                  type="date"
                  value={item.watched_date ?? ""}
                  onChange={(e) =>
                    onUpdate(item.id, {
                      watched_date: e.target.value || null,
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#171724] px-3 py-2 text-xs font-medium text-white outline-none focus:border-violet-500/60 [color-scheme:dark]"
                />
              </label>
            </div>
          </div>

          {/* TV / Web Series / Anime Season & Episode Tracking */}
          {isSeries && (
            <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Seasons & Episodes Progress
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {item.seasons_watched}/{item.total_seasons} seasons ·{" "}
                    {watchedEpisodes}/{totalEpisodes} episodes watched ({progressPct}%)
                  </p>
                </div>

                {item.seasons_data.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleMarkAllSeasons(true)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                    >
                      <CheckCheck className="h-3.5 w-3.5" /> Complete All
                    </button>
                    {item.episodes_watched > 0 && (
                      <button
                        type="button"
                        onClick={() => handleMarkAllSeasons(false)}
                        className="rounded-lg bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-400 transition hover:bg-white/10 hover:text-white"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Progress Bar */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {item.seasons_data.length === 0 ? (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <label className="space-y-1">
                    <span className="text-[11px] text-zinc-500">Seasons Watched / Total</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        value={item.seasons_watched}
                        onChange={(e) =>
                          onUpdate(item.id, {
                            seasons_watched: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#171724] px-2.5 py-1.5 text-xs text-white"
                      />
                      <span className="text-zinc-500">/</span>
                      <input
                        type="number"
                        min={0}
                        value={item.total_seasons}
                        onChange={(e) =>
                          onUpdate(item.id, {
                            total_seasons: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#171724] px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-zinc-500">Episodes Watched / Total</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        value={item.episodes_watched}
                        onChange={(e) =>
                          onUpdate(item.id, {
                            episodes_watched: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#171724] px-2.5 py-1.5 text-xs text-white"
                      />
                      <span className="text-zinc-500">/</span>
                      <input
                        type="number"
                        min={0}
                        value={item.total_episodes}
                        onChange={(e) =>
                          onUpdate(item.id, {
                            total_episodes: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#171724] px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                  </label>
                </div>
              ) : (
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {item.seasons_data.map((season) => (
                    <div
                      key={season.season_number}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition",
                        season.completed
                          ? "border-emerald-500/25 bg-emerald-500/[0.06]"
                          : "border-white/[0.07] bg-white/[0.02]"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleSeason(season.season_number)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <span
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
                            season.completed
                              ? "border-emerald-400 bg-emerald-500 text-white"
                              : "border-white/25 bg-transparent text-transparent"
                          )}
                        >
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white">
                            {season.name}
                          </div>
                          <div className="text-[11px] text-zinc-500">
                            {season.watched_episodes}/{season.episode_count} episodes
                            {season.air_date ? ` · ${season.air_date.slice(0, 4)}` : ""}
                          </div>
                        </div>
                      </button>

                      {/* Quick Episode +/- Controls */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleAdjustSeasonEpisodes(season.season_number, -1)
                          }
                          disabled={season.watched_episodes <= 0}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/10 disabled:opacity-30"
                          aria-label={`Decrease watched episodes for ${season.name}`}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold text-zinc-200">
                          {season.watched_episodes}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleAdjustSeasonEpisodes(season.season_number, 1)
                          }
                          disabled={season.watched_episodes >= season.episode_count}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/10 disabled:opacity-30"
                          aria-label={`Increase watched episodes for ${season.name}`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Personal Rating out of 10 */}
          <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Personal Rating
              </span>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-base font-bold text-amber-300">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {item.personal_rating !== null ? `${item.personal_rating}/10` : "Unrated"}
                </span>
                {item.personal_rating !== null && (
                  <button
                    type="button"
                    onClick={() => onUpdate(item.id, { personal_rating: null })}
                    className="text-[11px] text-zinc-500 hover:text-zinc-200"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-10 gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                const active =
                  item.personal_rating !== null && item.personal_rating >= num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => onUpdate(item.id, { personal_rating: num })}
                    className={cn(
                      "rounded-lg py-1.5 text-xs font-bold transition",
                      active
                        ? "bg-amber-500/25 text-amber-300 ring-1 ring-amber-400/40"
                        : "bg-white/[0.04] text-zinc-500 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    {num}
                  </button>
                );
              })}
            </div>

            <input
              type="range"
              min="0"
              max="10"
              step="0.5"
              value={item.personal_rating ?? 0}
              onChange={(e) => {
                const val = Number(e.target.value);
                onUpdate(item.id, { personal_rating: val > 0 ? val : null });
              }}
              className="w-full accent-violet-500"
              aria-label="Fine tune rating out of 10"
            />
          </div>

          {/* Personal Notes & Review */}
          <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Personal Notes & Review
              </span>
              {notesDirty && (
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                  className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-violet-500 disabled:opacity-60"
                >
                  <Save className="h-3 w-3" />
                  {savingNotes ? "Saving..." : "Save Notes"}
                </button>
              )}
            </div>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setNotesDirty(true);
              }}
              onBlur={() => {
                if (notesDirty) handleSaveNotes();
              }}
              placeholder="Write your thoughts, favorite moments, or who recommended it..."
              className="w-full resize-none rounded-xl border border-white/10 bg-[#171724] p-3 text-sm leading-relaxed text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-violet-500/60"
            />
          </div>
        </div>
      </aside>
    </div>
  );
}
