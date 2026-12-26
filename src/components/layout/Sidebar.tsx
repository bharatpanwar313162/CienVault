"use client";

import {
  Bookmark,
  CheckCircle2,
  Clapperboard,
  Clock3,
  Cloud,
  CloudOff,
  Download,
  Film,
  Heart,
  LayoutDashboard,
  Library,
  LogIn,
  LogOut,
  PauseCircle,
  PlayCircle,
  Settings2,
  Shuffle,
  Sparkles,
  Tv,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DashboardStats, NavSection } from "@/types/media";

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  stats: DashboardStats;
  supabaseConfigured: boolean;
  tmdbConfigured: boolean;
  userEmail: string | null;
  onOpenRandomPicker: () => void;
  onOpenImportExport: () => void;
  onOpenSetup: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  stats,
  supabaseConfigured,
  tmdbConfigured,
  userEmail,
  onOpenRandomPicker,
  onOpenImportExport,
  onOpenSetup,
  onOpenAuth,
  onSignOut,
}: SidebarProps) {
  const mainItems: Array<{
    id: NavSection;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }> = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "all", label: "All Titles", icon: Library, count: stats.totalItems },
    { id: "favorites", label: "Favourites", icon: Heart, count: stats.favoritesCount },
  ];

  const typeItems: Array<{
    id: NavSection;
    label: string;
    icon: typeof Film;
    count: number;
  }> = [
    { id: "movie", label: "Movies", icon: Film, count: stats.byContentType.movie },
    { id: "web_series", label: "Web Series", icon: Clapperboard, count: stats.byContentType.web_series },
    { id: "tv_show", label: "TV Shows", icon: Tv, count: stats.byContentType.tv_show },
    { id: "anime", label: "Anime", icon: Sparkles, count: stats.byContentType.anime },
  ];

  const statusItems: Array<{
    id: NavSection;
    label: string;
    icon: typeof CheckCircle2;
    count: number;
    accent?: string;
  }> = [
    { id: "watched", label: "Watched", icon: CheckCircle2, count: stats.byStatus.watched, accent: "text-emerald-400" },
    { id: "watching", label: "Currently Watching", icon: PlayCircle, count: stats.byStatus.watching, accent: "text-violet-400" },
    { id: "want_to_watch", label: "Want to Watch", icon: Clock3, count: stats.byStatus.want_to_watch, accent: "text-sky-400" },
    { id: "on_hold", label: "On Hold", icon: PauseCircle, count: stats.byStatus.on_hold, accent: "text-amber-400" },
    { id: "dropped", label: "Dropped", icon: XCircle, count: stats.byStatus.dropped, accent: "text-rose-400" },
  ];

  const isSynced = supabaseConfigured && Boolean(userEmail);

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.07] bg-[#0b0b12]/95 lg:flex">
      {/* Brand */}
      <div className="flex h-16 items-center gap-3 border-b border-white/[0.06] px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-lg shadow-violet-600/25">
          <Bookmark className="h-4.5 w-4.5 fill-white text-white" />
        </div>
        <div className="min-w-0">
          <div className="text-base font-bold tracking-tight text-white">
            CineVault
          </div>
          <div className="text-[11px] font-medium text-zinc-500">
            Personal Watch Tracker
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          {mainItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-gradient-to-r from-violet-600/25 to-blue-600/15 text-white ring-1 ring-violet-500/30"
                    : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-violet-300" : "text-zinc-500"
                  )}
                />
                <span className="flex-1 truncate text-left">{item.label}</span>
                {item.count !== undefined && (
                  <span
                    className={cn(
                      "rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
                      active
                        ? "bg-violet-500/25 text-violet-200"
                        : "bg-white/[0.06] text-zinc-400"
                    )}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div>
          <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Categories
          </div>
          <div className="space-y-0.5">
            {typeItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                    active
                      ? "bg-white/[0.08] text-white"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-blue-300" : "text-zinc-500"
                    )}
                  />
                  <span className="flex-1 truncate text-left">{item.label}</span>
                  <span className="text-xs text-zinc-500">{item.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Watch Status
          </div>
          <div className="space-y-0.5">
            {statusItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                    active
                      ? "bg-white/[0.08] text-white"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      item.accent ?? "text-zinc-500"
                    )}
                  />
                  <span className="flex-1 truncate text-left">{item.label}</span>
                  <span className="text-xs text-zinc-500">{item.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Tools
          </div>
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={onOpenRandomPicker}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
            >
              <Shuffle className="h-4 w-4 text-violet-400" />
              <span className="flex-1 text-left">Random Picker</span>
            </button>
            <button
              type="button"
              onClick={onOpenImportExport}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
            >
              <Download className="h-4 w-4 text-blue-400" />
              <span className="flex-1 text-left">Import / Export</span>
            </button>
            <button
              type="button"
              onClick={onOpenSetup}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
            >
              <Settings2 className="h-4 w-4 text-zinc-400" />
              <span className="flex-1 text-left">API & Sync Setup</span>
              {(!supabaseConfigured || !tmdbConfigured) && (
                <span className="h-2 w-2 rounded-full bg-amber-400" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Sync / Auth Footer */}
      <div className="border-t border-white/[0.06] p-3">
        <div
          className={cn(
            "mb-2 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs",
            isSynced
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
              : "border-amber-500/20 bg-amber-500/10 text-amber-200"
          )}
        >
          {isSynced ? (
            <Cloud className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <CloudOff className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="truncate font-medium">
            {isSynced
              ? "Cloud Sync Active"
              : supabaseConfigured
              ? "Sign in to sync"
              : "Preview Mode (Local)"}
          </span>
        </div>

        {supabaseConfigured && userEmail ? (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] px-3 py-2">
            <span className="truncate text-xs text-zinc-300" title={userEmail}>
              {userEmail}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/10 hover:text-rose-300"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={supabaseConfigured ? onOpenAuth : onOpenSetup}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/[0.06] px-3 py-2 text-xs font-semibold text-zinc-100 transition hover:bg-white/10"
          >
            <LogIn className="h-3.5 w-3.5" />
            {supabaseConfigured ? "Sign in / Register" : "Connect Supabase"}
          </button>
        )}
      </div>
    </aside>
  );
}
