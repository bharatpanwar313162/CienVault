"use client";

import {
  ArrowRight,
  Check,
  Clapperboard,
  Clock3,
  Film,
  Heart,
  Plus,
  Shuffle,
  Sparkles,
  Star,
  Tv,
  AlertCircle,
} from "lucide-react";
import { CONTENT_TYPE_META, WATCH_STATUS_META } from "@/lib/constants";
import { cn, formatShortDate } from "@/lib/utils";
import { PosterImage } from "@/components/ui/PosterImage";
import { StatsCharts } from "./StatsCharts";
import type { DashboardStats, MediaItem, NavSection } from "@/types/media";

interface DashboardViewProps {
  stats: DashboardStats;
  onSelectSection: (section: NavSection) => void;
  onOpenSearch: () => void;
  onOpenRandomPicker: () => void;
  onOpenItem: (item: MediaItem) => void;
  onToggleWatched: (item: MediaItem) => void;
  supabaseConfigured: boolean;
  tmdbConfigured: boolean;
  userEmail: string | null;
  onOpenSetup: () => void;
  onOpenAuth: () => void;
}

export function DashboardView({
  stats,
  onSelectSection,
  onOpenSearch,
  onOpenRandomPicker,
  onOpenItem,
  onToggleWatched,
  supabaseConfigured,
  tmdbConfigured,
  userEmail,
  onOpenSetup,
  onOpenAuth,
}: DashboardViewProps) {
  const kpiCards = [
    {
      label: "Movies Watched",
      value: stats.moviesWatched,
      icon: Film,
      color: "from-blue-500/20 to-blue-600/5 border-blue-500/20 text-blue-300",
      iconBg: "bg-blue-500/20 text-blue-300",
      section: "movie" as NavSection,
    },
    {
      label: "Web Series Watched",
      value: stats.webSeriesWatched,
      icon: Clapperboard,
      color: "from-violet-500/20 to-violet-600/5 border-violet-500/20 text-violet-300",
      iconBg: "bg-violet-500/20 text-violet-300",
      section: "web_series" as NavSection,
    },
    {
      label: "TV Shows Watched",
      value: stats.tvShowsWatched,
      icon: Tv,
      color: "from-cyan-500/20 to-cyan-600/5 border-cyan-500/20 text-cyan-300",
      iconBg: "bg-cyan-500/20 text-cyan-300",
      section: "tv_show" as NavSection,
    },
    {
      label: "Anime Watched",
      value: stats.animeWatched,
      icon: Sparkles,
      color: "from-fuchsia-500/20 to-fuchsia-600/5 border-fuchsia-500/20 text-fuchsia-300",
      iconBg: "bg-fuchsia-500/20 text-fuchsia-300",
      section: "anime" as NavSection,
    },
    {
      label: "Watchlist Items",
      value: stats.watchlistCount,
      icon: Clock3,
      color: "from-sky-500/20 to-sky-600/5 border-sky-500/20 text-sky-300",
      iconBg: "bg-sky-500/20 text-sky-300",
      section: "want_to_watch" as NavSection,
    },
  ];

  const needsBanner = !supabaseConfigured || !tmdbConfigured || (supabaseConfigured && !userEmail);

  return (
    <div className="animate-fade-in space-y-6">
      {/* Compact Setup / Sync Banner when keys aren't configured yet */}
      {needsBanner && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 via-violet-500/10 to-transparent p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div className="text-sm">
              <div className="font-semibold text-amber-100">
                {!supabaseConfigured || !tmdbConfigured
                  ? "Running in Preview Mode — connect your keys for live search & multi-device sync"
                  : "Sign in to sync your collection across Android & Windows"}
              </div>
              <p className="mt-0.5 text-xs text-zinc-300">
                {!tmdbConfigured && "Live public search is active (add TMDB_API_KEY optionally for richer TMDB metadata). "}
                {!supabaseConfigured && "Missing Supabase env variables (changes saved locally in this browser until connected)."}
                {supabaseConfigured && !userEmail && "Your Supabase database is ready. Sign in or create an account to enable private cloud sync."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={supabaseConfigured && !userEmail ? onOpenAuth : onOpenSetup}
            className="shrink-0 rounded-xl bg-amber-500/20 px-3.5 py-2 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/30 transition hover:bg-amber-500/30"
          >
            {supabaseConfigured && !userEmail ? "Sign In" : "Setup Guide"}
          </button>
        </div>
      )}

      {/* Hero Welcome Row */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#161326] via-[#11111c] to-[#0d1524] p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-blue-600/15 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
              Personal Entertainment Hub
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {stats.totalWatched} titles watched
              <span className="text-zinc-500"> · {stats.totalItems} total</span>
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-zinc-400">
              Track movies, web series, TV shows & anime with live posters, season progress, ratings, and instant duplicate protection.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-blue-500 active:scale-95"
            >
              <Plus className="h-4 w-4" />
              Add Title
            </button>
            <button
              type="button"
              onClick={onOpenRandomPicker}
              className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-zinc-100 transition hover:bg-white/10 active:scale-95"
            >
              <Shuffle className="h-4 w-4 text-violet-300" />
              Pick For Me
            </button>
          </div>
        </div>
      </div>

      {/* 5 Main KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onSelectSection(card.section)}
              className={cn(
                "group rounded-2xl border bg-gradient-to-br p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.99]",
                card.color
              )}
            >
              <div className="flex items-center justify-between">
                <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", card.iconBg)}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <ArrowRight className="h-4 w-4 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-70" />
              </div>
              <div className="mt-3 text-3xl font-bold tracking-tight text-white">
                {card.value}
              </div>
              <div className="mt-0.5 text-xs font-medium text-zinc-400">
                {card.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Secondary Quick Stats Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-white/[0.07] bg-[#11111a]/80 px-4 py-3">
          <div className="text-[11px] font-medium text-zinc-500">Currently Watching</div>
          <div className="mt-1 text-lg font-bold text-violet-300">{stats.watchingCount}</div>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#11111a]/80 px-4 py-3">
          <div className="text-[11px] font-medium text-zinc-500">Episodes Logged</div>
          <div className="mt-1 text-lg font-bold text-blue-300">{stats.totalEpisodesWatched}</div>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#11111a]/80 px-4 py-3">
          <div className="text-[11px] font-medium text-zinc-500">Average Rating</div>
          <div className="mt-1 flex items-center gap-1.5 text-lg font-bold text-amber-300">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {stats.averageRating !== null ? `${stats.averageRating}/10` : "—"}
          </div>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#11111a]/80 px-4 py-3">
          <div className="text-[11px] font-medium text-zinc-500">Favourites</div>
          <div className="mt-1 flex items-center gap-1.5 text-lg font-bold text-rose-300">
            <Heart className="h-4 w-4 fill-rose-400 text-rose-400" />
            {stats.favoritesCount}
          </div>
        </div>
      </div>

      {/* Overall Statistics Charts */}
      <StatsCharts stats={stats} />

      {/* Recently Watched Row */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">Recently Watched</h3>
          <button
            type="button"
            onClick={() => onSelectSection("watched")}
            className="flex items-center gap-1 text-xs font-medium text-violet-300 transition hover:text-violet-200"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {stats.recentlyWatched.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center">
            <Film className="h-8 w-8 text-zinc-600" />
            <p className="mt-2 text-sm font-medium text-zinc-300">
              No watched titles yet
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Tick a title as watched to see it appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {stats.recentlyWatched.slice(0, 6).map((item) => (
              <div
                key={item.id}
                onClick={() => onOpenItem(item)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12121b] transition hover:-translate-y-0.5 hover:border-violet-500/40"
              >
                <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900">
                  <PosterImage
                    path={item.poster_path}
                    title={item.title}
                    mediaType={item.tmdb_media_type}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWatched(item);
                    }}
                    title="Mark as unwatched"
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-md transition hover:bg-emerald-400"
                  >
                    <Check className="h-4 w-4 stroke-[3]" />
                  </button>
                  {item.personal_rating !== null && (
                    <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold text-amber-300 backdrop-blur-sm">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {item.personal_rating}
                    </div>
                  )}
                </div>
                <div className="p-2.5">
                  <div className="truncate text-xs font-semibold text-white">
                    {item.title}
                  </div>
                  <div className="mt-0.5 flex items-center justify-between text-[11px] text-zinc-500">
                    <span>{CONTENT_TYPE_META[item.content_type].label}</span>
                    <span>{formatShortDate(item.watched_date)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recently Added Row */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">Recently Added</h3>
          <button
            type="button"
            onClick={() => onSelectSection("all")}
            className="flex items-center gap-1 text-xs font-medium text-blue-300 transition hover:text-blue-200"
          >
            Browse library <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {stats.recentlyAdded.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center">
            <p className="text-sm font-medium text-zinc-300">
              Your collection is empty
            </p>
            <button
              type="button"
              onClick={onOpenSearch}
              className="mt-3 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
            >
              Search & Add First Title
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.recentlyAdded.slice(0, 4).map((item) => {
              const sMeta = WATCH_STATUS_META[item.status];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenItem(item)}
                  className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#12121b] p-2.5 text-left transition hover:border-violet-500/40 hover:bg-[#171724]"
                >
                  <div className="h-16 w-11 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                    <PosterImage
                      path={item.poster_path}
                      title={item.title}
                      mediaType={item.tmdb_media_type}
                      size="w185"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-white">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-500">
                      {item.release_year ?? "TBA"} · {CONTENT_TYPE_META[item.content_type].label}
                    </div>
                    <span
                      className={cn(
                        "mt-1.5 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold",
                        sMeta.bg,
                        sMeta.border,
                        sMeta.color
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 rounded-full", sMeta.dot)} />
                      {sMeta.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
