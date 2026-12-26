"use client";

import {
  Bookmark,
  Download,
  Menu,
  Search,
  Settings2,
  Shuffle,
} from "lucide-react";
import type { NavSection } from "@/types/media";

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: "Dashboard",
  all: "All Titles",
  movie: "Movies",
  web_series: "Web Series",
  tv_show: "TV Shows",
  anime: "Anime",
  watched: "Watched",
  watching: "Currently Watching",
  want_to_watch: "Want to Watch",
  on_hold: "On Hold",
  dropped: "Dropped",
  favorites: "Favourites",
};

interface HeaderProps {
  activeSection: NavSection;
  onOpenSearch: () => void;
  onOpenRandomPicker: () => void;
  onOpenImportExport: () => void;
  onOpenSetup: () => void;
  onOpenMobileMenu: () => void;
  tmdbConfigured: boolean;
  supabaseConfigured: boolean;
}

export function Header({
  activeSection,
  onOpenSearch,
  onOpenRandomPicker,
  onOpenImportExport,
  onOpenSetup,
  onOpenMobileMenu,
  tmdbConfigured,
  supabaseConfigured,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/[0.07] bg-[#09090f]/85 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 transition hover:bg-white/10 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>

        <div className="flex items-center gap-2 lg:hidden">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-blue-600">
            <Bookmark className="h-3.5 w-3.5 fill-white text-white" />
          </div>
        </div>

        <h1 className="truncate text-lg font-bold tracking-tight text-white sm:text-xl">
          {SECTION_TITLES[activeSection]}
        </h1>
      </div>

      {/* Desktop Keyboard-Friendly Search Bar */}
      <button
        type="button"
        onClick={onOpenSearch}
        className="group hidden w-full max-w-md items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-left text-sm text-zinc-400 transition hover:border-violet-500/40 hover:bg-white/[0.07] md:flex"
      >
        <Search className="h-4 w-4 text-zinc-400 transition group-hover:text-violet-400" />
        <span className="flex-1 truncate">
          Search movies, web series, TV shows, anime...
        </span>
        <kbd className="rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400">
          Ctrl K
        </kbd>
      </button>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:from-violet-500 hover:to-blue-500 active:scale-95 md:hidden"
          aria-label="Search titles"
        >
          <Search className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onOpenRandomPicker}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:border-violet-500/40 hover:bg-violet-500/15 hover:text-violet-200"
          title="Random picker from Watchlist"
          aria-label="Random picker"
        >
          <Shuffle className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onOpenImportExport}
          className="hidden h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:border-blue-500/40 hover:bg-blue-500/15 hover:text-blue-200 sm:flex"
          title="Import / Export backup"
          aria-label="Import or Export"
        >
          <Download className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onOpenSetup}
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/10 hover:text-white lg:hidden"
          title="API & Sync Setup"
          aria-label="Setup"
        >
          <Settings2 className="h-4 w-4" />
          {(!tmdbConfigured || !supabaseConfigured) && (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-400" />
          )}
        </button>
      </div>
    </header>
  );
}
