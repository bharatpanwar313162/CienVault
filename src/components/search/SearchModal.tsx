"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import {
  CONTENT_TYPE_LIST,
  CONTENT_TYPE_META,
  WATCH_STATUS_LIST,
  WATCH_STATUS_META,
} from "@/lib/constants";
import { cn, getLanguageName, makeMediaKey } from "@/lib/utils";
import { PosterImage } from "@/components/ui/PosterImage";
import type {
  ContentType,
  MediaDetailsPayload,
  MediaItem,
  MediaSearchResult,
  WatchStatus,
} from "@/types/media";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  existingByKey: Map<string, MediaItem>;
  tmdbConfigured: boolean;
  onAddMedia: (
    details: MediaDetailsPayload,
    options: { status: WatchStatus; contentType: ContentType }
  ) => Promise<boolean>;
  onDuplicateAttempt: (existing: MediaItem) => void;
  onOpenExisting: (item: MediaItem) => void;
}

export function SearchModal({
  open,
  onClose,
  existingByKey,
  tmdbConfigured,
  onAddMedia,
  onDuplicateAttempt,
  onOpenExisting,
}: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [results, setResults] = useState<MediaSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<"tmdb" | "public" | "fallback">(
    tmdbConfigured ? "tmdb" : "public"
  );
  const [addingKey, setAddingKey] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] =
    useState<WatchStatus>("want_to_watch");
  const [overrideType, setOverrideType] = useState<Record<string, ContentType>>(
    {}
  );

  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setError(null);
    }
  }, [open]);

  // Escape key closes modal
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  // Live debounced search
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setError(null);
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ query: trimmed });
        if (year.trim()) params.set("year", year.trim());
        const res = await fetch(`/api/tmdb/search?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Search failed. Please try again.");
          setResults([]);
        } else {
          setResults(data.results ?? []);
          setSource(data.source ?? "tmdb");
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Unable to reach movie database. Check your connection.");
        }
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query, year, open, tmdbConfigured]);

  const handleSelectAdd = async (result: MediaSearchResult) => {
    const key = makeMediaKey(result.tmdb_id, result.tmdb_media_type);
    const existing = existingByKey.get(key);
    if (existing) {
      onDuplicateAttempt(existing);
      return;
    }

    setAddingKey(key);
    try {
      const res = await fetch(
        `/api/tmdb/details?id=${result.tmdb_id}&type=${result.tmdb_media_type}`
      );
      const data = await res.json();
      const apiDetails: MediaDetailsPayload | null =
        res.ok && data.details ? (data.details as MediaDetailsPayload) : null;

      const details: MediaDetailsPayload = apiDetails
        ? {
            ...apiDetails,
            // Preserve the sharper poster/year/overview from search if details lacked any field
            poster_path: result.poster_path ?? apiDetails.poster_path,
            backdrop_path: apiDetails.backdrop_path ?? result.backdrop_path,
            overview: apiDetails.overview ?? result.overview,
            release_year: apiDetails.release_year ?? result.release_year,
            original_language:
              apiDetails.original_language ?? result.original_language,
            vote_average: apiDetails.vote_average ?? result.vote_average,
          }
        : {
            ...result,
            runtime: null,
            genres: [],
            networks: [],
            total_seasons: 0,
            total_episodes: 0,
            seasons_data: [],
          };

      const contentType =
        overrideType[key] ?? details.suggested_content_type ?? result.suggested_content_type;

      await onAddMedia(details, { status: selectedStatus, contentType });
    } catch {
      setError("Could not load details for that title. Please try again.");
    } finally {
      setAddingKey(null);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 p-3 pt-6 backdrop-blur-sm sm:p-6 sm:pt-12"
      onClick={onClose}
    >
      <div
        className="animate-scale-in flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#101018] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Search movies and TV series"
      >
        {/* Top Search Inputs */}
        <div className="border-b border-white/[0.08] p-4">
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-violet-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a title (e.g. Breaking Bad, Inception, Attack on Titan)..."
                className="w-full rounded-xl border border-white/10 bg-[#171724] py-3 pl-11 pr-9 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <input
              type="number"
              inputMode="numeric"
              min="1888"
              max="2100"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Year"
              className="w-22 rounded-xl border border-white/10 bg-[#171724] px-3 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500/60 sm:w-24"
              aria-label="Filter by release year"
            />

            <button
              type="button"
              onClick={onClose}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/10 hover:text-white"
              aria-label="Close search"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Default status + data source badge */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-zinc-500">
                Add as:
              </span>
              {WATCH_STATUS_LIST.map((st) => {
                const meta = WATCH_STATUS_META[st];
                const active = selectedStatus === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedStatus(st)}
                    className={cn(
                      "rounded-lg border px-2 py-1 text-[11px] font-medium transition",
                      active
                        ? cn(meta.bg, meta.border, meta.color)
                        : "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:text-zinc-200"
                    )}
                  >
                    {meta.shortLabel}
                  </button>
                );
              })}
            </div>

            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
                source === "tmdb"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : source === "public"
                  ? "bg-sky-500/15 text-sky-300"
                  : "bg-amber-500/15 text-amber-300"
              )}
            >
              <Sparkles className="h-3 w-3" />
              {source === "tmdb"
                ? "Live TMDB API"
                : source === "public"
                ? "Live Internet Search"
                : "Offline Sample Catalog"}
            </span>
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-4">
          {source === "fallback" && (
            <div className="mb-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200">
              Could not reach live movie databases right now. Showing offline sample titles. Add your <code className="rounded bg-black/30 px-1">TMDB_API_KEY</code> in <code className="rounded bg-black/30 px-1">.env.local</code> for direct TMDB access.
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-zinc-400">
              <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
              <span className="text-sm">Searching titles...</span>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-center text-sm text-rose-200">
              {error}
            </div>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Search className="h-8 w-8 text-zinc-600" />
              <p className="mt-2 text-sm font-medium text-zinc-300">
                {query.trim()
                  ? `No results found for "${query}"`
                  : "Start typing to search movies, web series, TV shows & anime"}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Try &ldquo;Breaking Bad&rdquo;, &ldquo;Inception&rdquo;, &ldquo;Dark&rdquo;, or &ldquo;Attack on Titan&rdquo;
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {results.map((item) => {
                const key = makeMediaKey(item.tmdb_id, item.tmdb_media_type);
                const existing = existingByKey.get(key);
                const isAdding = addingKey === key;
                const chosenType =
                  overrideType[key] ?? item.suggested_content_type;
                const statusMeta = existing
                  ? WATCH_STATUS_META[existing.status]
                  : null;

                return (
                  <div
                    key={key}
                    className={cn(
                      "flex flex-col gap-3 rounded-2xl border p-3 transition sm:flex-row sm:items-center",
                      existing
                        ? "border-emerald-500/25 bg-emerald-500/[0.04]"
                        : "border-white/[0.08] bg-white/[0.03] hover:border-violet-500/35 hover:bg-white/[0.05]"
                    )}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <div className="h-20 w-14 shrink-0 overflow-hidden rounded-xl bg-zinc-900 shadow">
                        <PosterImage
                          path={item.poster_path}
                          title={item.title}
                          mediaType={item.tmdb_media_type}
                          size="w185"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="truncate text-sm font-semibold text-white">
                            {item.title}
                          </h4>
                          {item.release_year && (
                            <span className="rounded-md bg-white/[0.08] px-1.5 py-0.5 text-[11px] font-medium text-zinc-300">
                              {item.release_year}
                            </span>
                          )}
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                          <span className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-300">
                            {item.tmdb_media_type === "movie" ? "Movie" : "TV Series"}
                          </span>
                          {item.original_language && (
                            <span className="inline-flex items-center gap-1 text-[11px]">
                              <Globe className="h-3 w-3 text-zinc-500" />
                              {getLanguageName(item.original_language)}
                            </span>
                          )}
                          {item.vote_average !== null && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-amber-300">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              {item.vote_average}
                            </span>
                          )}
                        </div>

                        {item.overview && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-500">
                            {item.overview}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right Actions: Duplicate Detection OR Add Controls */}
                    <div className="flex shrink-0 items-center justify-end gap-2 sm:flex-col sm:items-end">
                      {existing && statusMeta ? (
                        <>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold",
                              statusMeta.bg,
                              statusMeta.border,
                              statusMeta.color
                            )}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {statusMeta.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onOpenExisting(existing);
                              onClose();
                            }}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-400 transition hover:bg-white/10 hover:text-white"
                          >
                            Open Entry <ExternalLink className="h-3 w-3" />
                          </button>
                        </>
                      ) : (
                        <>
                          <select
                            value={chosenType}
                            onChange={(e) =>
                              setOverrideType((prev) => ({
                                ...prev,
                                [key]: e.target.value as ContentType,
                              }))
                            }
                            aria-label={`Category for ${item.title}`}
                            className="rounded-xl border border-white/10 bg-[#171724] px-2.5 py-1.5 text-xs font-medium text-zinc-200 outline-none focus:border-violet-500/60"
                          >
                            {CONTENT_TYPE_LIST.map((ct) => (
                              <option key={ct} value={ct}>
                                {CONTENT_TYPE_META[ct].label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={isAdding}
                            onClick={() => handleSelectAdd(item)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-violet-600/20 transition hover:from-violet-500 hover:to-blue-500 disabled:opacity-60"
                          >
                            {isAdding ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Plus className="h-3.5 w-3.5" />
                            )}
                            {isAdding ? "Adding..." : "Add to Library"}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
