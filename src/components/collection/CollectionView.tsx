"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Filter,
  LayoutGrid,
  List,
  Plus,
  Search,
  X,
} from "lucide-react";
import {
  CONTENT_TYPE_LIST,
  CONTENT_TYPE_META,
  WATCH_STATUS_LIST,
  WATCH_STATUS_META,
} from "@/lib/constants";
import { cn, sortMediaItems } from "@/lib/utils";
import { MediaCard } from "./MediaCard";
import { MediaListRow } from "./MediaListRow";
import type {
  ContentType,
  MediaItem,
  NavSection,
  SortOption,
  ViewMode,
  WatchStatus,
} from "@/types/media";

interface CollectionViewProps {
  items: MediaItem[];
  activeSection: NavSection;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  onOpenSearch: () => void;
  onOpenItem: (item: MediaItem) => void;
  onToggleWatched: (item: MediaItem) => void;
  onToggleFavorite: (item: MediaItem) => void;
  onRequestDelete: (item: MediaItem) => void;
}

export function CollectionView({
  items,
  activeSection,
  viewMode,
  onChangeViewMode,
  onOpenSearch,
  onOpenItem,
  onToggleWatched,
  onToggleFavorite,
  onRequestDelete,
}: CollectionViewProps) {
  const [filterText, setFilterText] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [filterType, setFilterType] = useState<ContentType | "all">("all");
  const [filterStatus, setFilterStatus] = useState<WatchStatus | "all">("all");
  const [sortBy, setSortBy] = useState<SortOption>("recently_added");

  const filteredItems = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const yr = filterYear.trim();

    const base = items.filter((item) => {
      // Section filter
      if (activeSection === "favorites" && !item.is_favorite) return false;
      if (
        ["movie", "web_series", "tv_show", "anime"].includes(activeSection) &&
        item.content_type !== activeSection
      ) {
        return false;
      }
      if (
        ["watched", "watching", "want_to_watch", "on_hold", "dropped"].includes(
          activeSection
        ) &&
        item.status !== activeSection
      ) {
        return false;
      }

      // Inline filters
      if (filterType !== "all" && item.content_type !== filterType) return false;
      if (filterStatus !== "all" && item.status !== filterStatus) return false;
      if (yr && String(item.release_year ?? "") !== yr) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !(item.personal_notes?.toLowerCase().includes(q) ?? false) &&
        !(item.original_title?.toLowerCase().includes(q) ?? false)
      ) {
        return false;
      }

      return true;
    });

    return sortMediaItems(base, sortBy);
  }, [items, activeSection, filterText, filterYear, filterType, filterStatus, sortBy]);

  const hasExtraFilters =
    filterText !== "" ||
    filterYear !== "" ||
    filterType !== "all" ||
    filterStatus !== "all";

  const showTypeDropdown = !["movie", "web_series", "tv_show", "anime"].includes(
    activeSection
  );
  const showStatusDropdown = ![
    "watched",
    "watching",
    "want_to_watch",
    "on_hold",
    "dropped",
  ].includes(activeSection);

  return (
    <div className="animate-fade-in space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#11111a]/90 p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Local filter by title/notes */}
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter your collection by title or notes..."
              className="w-full rounded-xl border border-white/10 bg-[#171724] py-2 pl-9 pr-8 text-xs text-white placeholder-zinc-500 outline-none focus:border-violet-500/60 sm:text-sm"
            />
            {filterText && (
              <button
                type="button"
                onClick={() => setFilterText("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Year Filter */}
          <input
            type="number"
            inputMode="numeric"
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            placeholder="Year"
            className="w-20 rounded-xl border border-white/10 bg-[#171724] px-2.5 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-violet-500/60 sm:w-24 sm:text-sm"
            aria-label="Filter collection by year"
          />

          {/* Add Button */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-violet-600/20 transition hover:from-violet-500 hover:to-blue-500 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </button>
        </div>

        {/* Second Row: Dropdown Filters, Sort, View Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-zinc-500" />

            {showTypeDropdown && (
              <select
                value={filterType}
                onChange={(e) =>
                  setFilterType(e.target.value as ContentType | "all")
                }
                aria-label="Filter by content type"
                className="rounded-xl border border-white/10 bg-[#171724] px-2.5 py-1.5 text-xs font-medium text-zinc-200 outline-none focus:border-violet-500/60"
              >
                <option value="all">All Types</option>
                {CONTENT_TYPE_LIST.map((ct) => (
                  <option key={ct} value={ct}>
                    {CONTENT_TYPE_META[ct].pluralLabel}
                  </option>
                ))}
              </select>
            )}

            {showStatusDropdown && (
              <select
                value={filterStatus}
                onChange={(e) =>
                  setFilterStatus(e.target.value as WatchStatus | "all")
                }
                aria-label="Filter by watch status"
                className="rounded-xl border border-white/10 bg-[#171724] px-2.5 py-1.5 text-xs font-medium text-zinc-200 outline-none focus:border-violet-500/60"
              >
                <option value="all">All Statuses</option>
                {WATCH_STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {WATCH_STATUS_META[st].label}
                  </option>
                ))}
              </select>
            )}

            <div className="flex items-center gap-1.5">
              <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort collection"
                className="rounded-xl border border-white/10 bg-[#171724] px-2.5 py-1.5 text-xs font-medium text-zinc-200 outline-none focus:border-violet-500/60"
              >
                <option value="recently_added">Recently Added</option>
                <option value="recently_watched">Recently Watched</option>
                <option value="title_asc">Alphabetical (A–Z)</option>
                <option value="title_desc">Alphabetical (Z–A)</option>
                <option value="year_desc">Release Year (Newest)</option>
                <option value="year_asc">Release Year (Oldest)</option>
                <option value="rating_desc">Highest Rated</option>
                <option value="status">Watched Status</option>
                <option value="content_type">Content Type</option>
              </select>
            </div>

            {hasExtraFilters && (
              <button
                type="button"
                onClick={() => {
                  setFilterText("");
                  setFilterYear("");
                  setFilterType("all");
                  setFilterStatus("all");
                }}
                className="rounded-lg px-2 py-1 text-xs font-medium text-violet-300 hover:bg-violet-500/15"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">
              {filteredItems.length} {filteredItems.length === 1 ? "title" : "titles"}
            </span>
            <div className="flex items-center rounded-xl border border-white/10 bg-[#171724] p-0.5">
              <button
                type="button"
                onClick={() => onChangeViewMode("grid")}
                className={cn(
                  "rounded-lg p-1.5 transition",
                  viewMode === "grid"
                    ? "bg-violet-600 text-white"
                    : "text-zinc-400 hover:text-white"
                )}
                aria-label="Grid view"
                title="Grid view"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeViewMode("list")}
                className={cn(
                  "rounded-lg p-1.5 transition",
                  viewMode === "list"
                    ? "bg-violet-600 text-white"
                    : "text-zinc-400 hover:text-white"
                )}
                aria-label="List view"
                title="List view"
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results Grid / List */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
          <p className="text-base font-semibold text-zinc-200">
            No titles match this view
          </p>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            {hasExtraFilters
              ? "Try clearing your search or filters to see more titles."
              : "Search the movie & series database to add something to this section."}
          </p>
          <button
            type="button"
            onClick={onOpenSearch}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
          >
            <Plus className="h-4 w-4" /> Search & Add Title
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {filteredItems.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              onOpen={onOpenItem}
              onToggleWatched={onToggleWatched}
              onToggleFavorite={onToggleFavorite}
              onRequestDelete={onRequestDelete}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredItems.map((item) => (
            <MediaListRow
              key={item.id}
              item={item}
              onOpen={onOpenItem}
              onToggleWatched={onToggleWatched}
              onToggleFavorite={onToggleFavorite}
              onRequestDelete={onRequestDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
