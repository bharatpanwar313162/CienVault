import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  LANGUAGE_NAMES,
  TMDB_IMAGE_BASE,
  WATCH_STATUS_META,
} from "./constants";
import type {
  DashboardStats,
  MediaItem,
  SeasonProgress,
  SortOption,
  TmdbMediaType,
} from "@/types/media";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getTmdbImageUrl(
  path: string | null | undefined,
  size: "w185" | "w342" | "w500" | "w780" | "w1280" | "original" = "w342"
): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${TMDB_IMAGE_BASE}/${size}${path.startsWith("/") ? path : `/${path}`}`;
}

export function getLanguageName(code: string | null | undefined): string {
  if (!code) return "Unknown";
  const lower = code.toLowerCase();
  return LANGUAGE_NAMES[lower] ?? code.toUpperCase();
}

export function makeMediaKey(
  tmdbId: number,
  mediaType: TmdbMediaType
): string {
  return `${mediaType}:${tmdbId}`;
}

export function todayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatShortDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function recalculateSeasonTotals(seasons: SeasonProgress[]): {
  seasons_watched: number;
  episodes_watched: number;
  total_seasons: number;
  total_episodes: number;
} {
  let seasonsWatched = 0;
  let episodesWatched = 0;
  let totalEpisodes = 0;

  for (const s of seasons) {
    totalEpisodes += Math.max(0, s.episode_count || 0);
    episodesWatched += Math.min(
      Math.max(0, s.episode_count || 0),
      Math.max(0, s.watched_episodes || 0)
    );
    if (s.completed) seasonsWatched += 1;
  }

  return {
    seasons_watched: seasonsWatched,
    episodes_watched: episodesWatched,
    total_seasons: seasons.length,
    total_episodes: totalEpisodes,
  };
}

export function markAllSeasonsCompleted(
  seasons: SeasonProgress[],
  completed: boolean
): SeasonProgress[] {
  return seasons.map((s) => ({
    ...s,
    completed,
    watched_episodes: completed ? s.episode_count : 0,
  }));
}

export function computeDashboardStats(items: MediaItem[]): DashboardStats {
  let moviesWatched = 0;
  let webSeriesWatched = 0;
  let tvShowsWatched = 0;
  let animeWatched = 0;
  let totalWatched = 0;
  let watchlistCount = 0;
  let watchingCount = 0;
  let onHoldCount = 0;
  let droppedCount = 0;
  let favoritesCount = 0;
  let totalEpisodesWatched = 0;
  let ratingSum = 0;
  let ratedCount = 0;

  const byContentType = {
    movie: 0,
    web_series: 0,
    tv_show: 0,
    anime: 0,
  };

  for (const item of items) {
    byContentType[item.content_type] += 1;

    if (item.is_favorite) favoritesCount += 1;
    if (item.personal_rating !== null && item.personal_rating !== undefined) {
      ratingSum += Number(item.personal_rating);
      ratedCount += 1;
    }

    if (item.tmdb_media_type === "tv") {
      totalEpisodesWatched += item.episodes_watched || 0;
    }

    switch (item.status) {
      case "watched":
        totalWatched += 1;
        if (item.content_type === "movie") moviesWatched += 1;
        else if (item.content_type === "web_series") webSeriesWatched += 1;
        else if (item.content_type === "tv_show") tvShowsWatched += 1;
        else if (item.content_type === "anime") animeWatched += 1;
        break;
      case "want_to_watch":
        watchlistCount += 1;
        break;
      case "watching":
        watchingCount += 1;
        break;
      case "on_hold":
        onHoldCount += 1;
        break;
      case "dropped":
        droppedCount += 1;
        break;
    }
  }

  const recentlyWatched = [...items]
    .filter((i) => i.status === "watched")
    .sort((a, b) => {
      const dateA = a.watched_date || a.updated_at || a.created_at;
      const dateB = b.watched_date || b.updated_at || b.created_at;
      return dateB.localeCompare(dateA);
    })
    .slice(0, 8);

  const recentlyAdded = [...items]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 8);

  const totalItems = items.length;
  const completionRate =
    totalItems > 0 ? Math.round((totalWatched / totalItems) * 100) : 0;

  return {
    totalItems,
    moviesWatched,
    webSeriesWatched,
    tvShowsWatched,
    animeWatched,
    totalWatched,
    watchlistCount,
    watchingCount,
    onHoldCount,
    droppedCount,
    favoritesCount,
    totalEpisodesWatched,
    averageRating:
      ratedCount > 0 ? Number((ratingSum / ratedCount).toFixed(1)) : null,
    ratedCount,
    completionRate,
    byContentType,
    byStatus: {
      watched: totalWatched,
      watching: watchingCount,
      want_to_watch: watchlistCount,
      on_hold: onHoldCount,
      dropped: droppedCount,
    },
    recentlyWatched,
    recentlyAdded,
  };
}

export function sortMediaItems(
  items: MediaItem[],
  sortBy: SortOption
): MediaItem[] {
  const copy = [...items];
  copy.sort((a, b) => {
    switch (sortBy) {
      case "recently_added":
        return b.created_at.localeCompare(a.created_at);
      case "recently_watched": {
        const dA = a.watched_date || (a.status === "watched" ? a.updated_at : "");
        const dB = b.watched_date || (b.status === "watched" ? b.updated_at : "");
        return dB.localeCompare(dA) || b.created_at.localeCompare(a.created_at);
      }
      case "title_asc":
        return a.title.localeCompare(b.title);
      case "title_desc":
        return b.title.localeCompare(a.title);
      case "year_desc":
        return (b.release_year ?? 0) - (a.release_year ?? 0);
      case "year_asc":
        return (a.release_year ?? 9999) - (b.release_year ?? 9999);
      case "rating_desc":
        return (b.personal_rating ?? -1) - (a.personal_rating ?? -1);
      case "status":
        return (
          WATCH_STATUS_META[a.status].order - WATCH_STATUS_META[b.status].order ||
          a.title.localeCompare(b.title)
        );
      case "content_type":
        return (
          a.content_type.localeCompare(b.content_type) ||
          a.title.localeCompare(b.title)
        );
      default:
        return 0;
    }
  });
  return copy;
}

export function debounce<T extends (...args: never[]) => void>(
  fn: T,
  delayMs: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delayMs);
  };
}
