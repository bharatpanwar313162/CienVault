"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clapperboard,
  Clock3,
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
  X,
  XCircle,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { WATCH_STATUS_META } from "@/lib/constants";
import {
  cn,
  computeDashboardStats,
  makeMediaKey,
  markAllSeasonsCompleted,
  recalculateSeasonTotals,
  todayIsoDate,
} from "@/lib/utils";
import { Sidebar } from "./layout/Sidebar";
import { Header } from "./layout/Header";
import { MobileNav } from "./layout/MobileNav";
import { DashboardView } from "./dashboard/DashboardView";
import { CollectionView } from "./collection/CollectionView";
import { SearchModal } from "./search/SearchModal";
import { DetailDrawer } from "./detail/DetailDrawer";
import { RandomPickerModal } from "./modals/RandomPickerModal";
import { ImportExportModal } from "./modals/ImportExportModal";
import { SetupModal } from "./modals/SetupModal";
import { AuthModal } from "./modals/AuthModal";
import { ConfirmModal } from "./ui/ConfirmModal";
import { ToastContainer, type ToastMessage, type ToastType } from "./ui/Toast";
import type {
  AppConfigStatus,
  ContentType,
  MediaDetailsPayload,
  MediaItem,
  NavSection,
  NewMediaInput,
  UpdateMediaInput,
  ViewMode,
  WatchStatus,
} from "@/types/media";

const PREVIEW_STORAGE_KEY = "cinevault_preview_collection_v1";

interface CineVaultAppProps {
  initialConfig: AppConfigStatus;
  initialUserEmail: string | null;
  initialItems: MediaItem[];
}

export function CineVaultApp({
  initialConfig,
  initialUserEmail,
  initialItems,
}: CineVaultAppProps) {
  const [items, setItems] = useState<MediaItem[]>(initialItems);
  const [userEmail, setUserEmail] = useState<string | null>(initialUserEmail);
  const [activeSection, setActiveSection] = useState<NavSection>("dashboard");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<MediaItem | null>(null);

  // Modals
  const [searchOpen, setSearchOpen] = useState(false);
  const [randomPickerOpen, setRandomPickerOpen] = useState(false);
  const [importExportOpen, setImportExportOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isCloudMode = initialConfig.supabaseConfigured && Boolean(userEmail);

  const pushToast = useCallback((message: string, type: ToastType = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  // Load preview-mode browser data ONLY when Supabase is not configured yet
  useEffect(() => {
    if (!initialConfig.supabaseConfigured) {
      try {
        const raw = localStorage.getItem(PREVIEW_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as MediaItem[];
          if (Array.isArray(parsed)) setItems(parsed);
        }
      } catch {
        // ignore invalid storage payload
      }
    }
  }, [initialConfig.supabaseConfigured]);

  // Save preview-mode changes ONLY when Supabase is not configured
  const persistLocalPreview = useCallback(
    (next: MediaItem[]) => {
      if (!initialConfig.supabaseConfigured) {
        try {
          localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
      }
    },
    [initialConfig.supabaseConfigured]
  );

  // Fetch user collection from Supabase API
  const refreshFromCloud = useCallback(async () => {
    if (!initialConfig.supabaseConfigured) return;
    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUserEmail(user?.email ?? null);

      if (!user) {
        setItems([]);
        return;
      }

      const res = await fetch("/api/media");
      if (res.ok) {
        const data = await res.json();
        setItems(data.items ?? []);
      }
    } catch {
      pushToast("Could not sync with Supabase.", "error");
    }
  }, [initialConfig.supabaseConfigured, pushToast]);

  // Keyboard shortcut: Ctrl+K / Cmd+K or "/" opens search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (!isTyping && e.key === "/" && !searchOpen) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  const stats = useMemo(() => computeDashboardStats(items), [items]);

  const existingByKey = useMemo(() => {
    const map = new Map<string, MediaItem>();
    for (const item of items) {
      map.set(makeMediaKey(item.tmdb_id, item.tmdb_media_type), item);
    }
    return map;
  }, [items]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) ?? null,
    [items, selectedItemId]
  );

  // Add new title (strict TMDB-ID duplicate prevention)
  const handleAddMedia = useCallback(
    async (
      details: MediaDetailsPayload,
      options: { status: WatchStatus; contentType: ContentType }
    ): Promise<boolean> => {
      const key = makeMediaKey(details.tmdb_id, details.tmdb_media_type);
      if (existingByKey.has(key)) {
        pushToast("This title is already in your collection.", "warning");
        return false;
      }

      if (initialConfig.supabaseConfigured && !userEmail) {
        pushToast("Please sign in to save titles to your cloud collection.", "warning");
        setAuthOpen(true);
        return false;
      }

      const isWatched = options.status === "watched";
      const seasonsData =
        details.tmdb_media_type === "tv" && isWatched
          ? markAllSeasonsCompleted(details.seasons_data, true)
          : details.seasons_data;
      const totals =
        details.tmdb_media_type === "tv"
          ? recalculateSeasonTotals(seasonsData)
          : {
              seasons_watched: 0,
              episodes_watched: 0,
              total_seasons: 0,
              total_episodes: 0,
            };

      const payload: NewMediaInput = {
        tmdb_id: details.tmdb_id,
        tmdb_media_type: details.tmdb_media_type,
        content_type: options.contentType,
        title: details.title,
        original_title: details.original_title,
        overview: details.overview,
        poster_path: details.poster_path,
        backdrop_path: details.backdrop_path,
        release_year: details.release_year,
        release_date: details.release_date,
        original_language: details.original_language,
        runtime: details.runtime,
        genres: details.genres,
        networks: details.networks,
        vote_average: details.vote_average,
        status: options.status,
        is_favorite: false,
        personal_rating: null,
        personal_notes: null,
        watched_date: isWatched ? todayIsoDate() : null,
        total_seasons:
          details.tmdb_media_type === "tv"
            ? totals.total_seasons || details.total_seasons
            : 0,
        total_episodes:
          details.tmdb_media_type === "tv"
            ? totals.total_episodes || details.total_episodes
            : 0,
        seasons_data: seasonsData,
        seasons_watched: totals.seasons_watched,
        episodes_watched: totals.episodes_watched,
      };

      if (isCloudMode) {
        const res = await fetch("/api/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (res.status === 409) {
          pushToast("This title is already in your collection.", "warning");
          return false;
        }
        if (!res.ok) {
          pushToast(data.error ?? "Failed to add title.", "error");
          return false;
        }
        setItems((prev) => [data.item as MediaItem, ...prev]);
      } else {
        const now = new Date().toISOString();
        const localItem: MediaItem = {
          ...payload,
          id:
            typeof crypto !== "undefined" && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random()}`,
          created_at: now,
          updated_at: now,
        };
        setItems((prev) => {
          const next = [localItem, ...prev];
          persistLocalPreview(next);
          return next;
        });
      }

      pushToast(
        `Added "${details.title}" to ${WATCH_STATUS_META[options.status].label}.`,
        "success"
      );
      return true;
    },
    [
      existingByKey,
      initialConfig.supabaseConfigured,
      isCloudMode,
      persistLocalPreview,
      pushToast,
      userEmail,
    ]
  );

  // Update item (optimistic + cloud sync)
  const handleUpdateMedia = useCallback(
    async (id: string, patch: UpdateMediaInput) => {
      const previous = items;
      const now = new Date().toISOString();
      const optimistic = items.map((item) =>
        item.id === id ? { ...item, ...patch, updated_at: now } : item
      );
      setItems(optimistic);

      if (isCloudMode) {
        try {
          const res = await fetch(`/api/media/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(patch),
          });
          if (!res.ok) {
            setItems(previous);
            const data = await res.json().catch(() => ({}));
            pushToast(data.error ?? "Failed to save changes.", "error");
            return;
          }
          const data = await res.json();
          if (data.item) {
            setItems((curr) =>
              curr.map((it) => (it.id === id ? (data.item as MediaItem) : it))
            );
          }
        } catch {
          setItems(previous);
          pushToast("Network error while saving changes.", "error");
        }
      } else {
        persistLocalPreview(optimistic);
      }
    },
    [isCloudMode, items, persistLocalPreview, pushToast]
  );

  const handleToggleWatched = useCallback(
    async (item: MediaItem) => {
      const nextStatus: WatchStatus =
        item.status === "watched" ? "want_to_watch" : "watched";
      const patch: UpdateMediaInput = { status: nextStatus };

      if (nextStatus === "watched") {
        patch.watched_date = item.watched_date ?? todayIsoDate();
        if (item.tmdb_media_type === "tv" && item.seasons_data.length > 0) {
          const completedSeasons = markAllSeasonsCompleted(item.seasons_data, true);
          const totals = recalculateSeasonTotals(completedSeasons);
          patch.seasons_data = completedSeasons;
          patch.seasons_watched = totals.seasons_watched;
          patch.episodes_watched = totals.episodes_watched;
          patch.total_seasons = totals.total_seasons;
          patch.total_episodes = totals.total_episodes;
        }
      }

      await handleUpdateMedia(item.id, patch);
      pushToast(
        nextStatus === "watched"
          ? `Marked "${item.title}" as Watched.`
          : `Moved "${item.title}" back to Want to Watch.`,
        nextStatus === "watched" ? "success" : "info"
      );
    },
    [handleUpdateMedia, pushToast]
  );

  const handleToggleFavorite = useCallback(
    async (item: MediaItem) => {
      await handleUpdateMedia(item.id, { is_favorite: !item.is_favorite });
      pushToast(
        !item.is_favorite
          ? `Added "${item.title}" to Favourites.`
          : `Removed "${item.title}" from Favourites.`,
        "info"
      );
    },
    [handleUpdateMedia, pushToast]
  );

  const handleConfirmDelete = useCallback(async () => {
    const target = pendingDelete;
    if (!target) return;
    setPendingDelete(null);

    const previous = items;
    const next = items.filter((i) => i.id !== target.id);
    setItems(next);
    if (selectedItemId === target.id) setSelectedItemId(null);

    if (isCloudMode) {
      try {
        const res = await fetch(`/api/media/${target.id}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          setItems(previous);
          pushToast("Could not delete title.", "error");
          return;
        }
      } catch {
        setItems(previous);
        pushToast("Network error while deleting title.", "error");
        return;
      }
    } else {
      persistLocalPreview(next);
    }

    pushToast(`Removed "${target.title}" from your collection.`, "info");
  }, [
    isCloudMode,
    items,
    pendingDelete,
    persistLocalPreview,
    pushToast,
    selectedItemId,
  ]);

  const handleImportItems = useCallback(
    async (
      parsed: NewMediaInput[]
    ): Promise<{ addedCount: number; skippedDuplicates: number }> => {
      if (isCloudMode) {
        const res = await fetch("/api/media/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: parsed }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Import failed");
        const imported = (data.imported ?? []) as MediaItem[];
        setItems((prev) => [...imported, ...prev]);
        return {
          addedCount: data.addedCount ?? imported.length,
          skippedDuplicates: data.skippedDuplicates ?? 0,
        };
      }

      const existingKeys = new Set(
        items.map((i) => makeMediaKey(i.tmdb_id, i.tmdb_media_type))
      );
      const added: MediaItem[] = [];
      let skippedDuplicates = 0;
      const now = new Date().toISOString();

      for (const entry of parsed) {
        const key = makeMediaKey(entry.tmdb_id, entry.tmdb_media_type);
        if (existingKeys.has(key)) {
          skippedDuplicates += 1;
          continue;
        }
        existingKeys.add(key);
        added.push({
          ...entry,
          id:
            typeof crypto !== "undefined" && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random()}`,
          created_at: now,
          updated_at: now,
        });
      }

      if (added.length > 0) {
        setItems((prev) => {
          const next = [...added, ...prev];
          persistLocalPreview(next);
          return next;
        });
      }

      return { addedCount: added.length, skippedDuplicates };
    },
    [isCloudMode, items, persistLocalPreview]
  );

  const handleSignOut = async () => {
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      setUserEmail(null);
      setItems([]);
      pushToast("Signed out successfully.", "info");
    } catch {
      pushToast("Failed to sign out.", "error");
    }
  };

  const mobileSections: Array<{
    id: NavSection;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }> = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "all", label: "All Titles", icon: Library, count: stats.totalItems },
    { id: "movie", label: "Movies", icon: Film, count: stats.byContentType.movie },
    { id: "web_series", label: "Web Series", icon: Clapperboard, count: stats.byContentType.web_series },
    { id: "tv_show", label: "TV Shows", icon: Tv, count: stats.byContentType.tv_show },
    { id: "anime", label: "Anime", icon: Sparkles, count: stats.byContentType.anime },
    { id: "watched", label: "Watched", icon: CheckCircle2, count: stats.byStatus.watched },
    { id: "watching", label: "Currently Watching", icon: PlayCircle, count: stats.byStatus.watching },
    { id: "want_to_watch", label: "Want to Watch", icon: Clock3, count: stats.byStatus.want_to_watch },
    { id: "on_hold", label: "On Hold", icon: PauseCircle, count: stats.byStatus.on_hold },
    { id: "dropped", label: "Dropped", icon: XCircle, count: stats.byStatus.dropped },
    { id: "favorites", label: "Favourites", icon: Heart, count: stats.favoritesCount },
  ];

  return (
    <div className="flex min-h-dvh w-full">
      {/* Desktop Sidebar */}
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        stats={stats}
        supabaseConfigured={initialConfig.supabaseConfigured}
        tmdbConfigured={initialConfig.tmdbConfigured}
        userEmail={userEmail}
        onOpenRandomPicker={() => setRandomPickerOpen(true)}
        onOpenImportExport={() => setImportExportOpen(true)}
        onOpenSetup={() => setSetupOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        onSignOut={handleSignOut}
      />

      {/* Mobile Slide-Out Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="flex h-full w-72 max-w-[82vw] flex-col border-r border-white/10 bg-[#0d0d15] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-base font-bold text-white">CineVault</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto">
              {mobileSections.map((sec) => {
                const Icon = sec.icon;
                const active = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(sec.id);
                      setMobileMenuOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                      active
                        ? "bg-violet-600/25 text-white"
                        : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 text-left">{sec.label}</span>
                    {sec.count !== undefined && (
                      <span className="text-xs text-zinc-500">{sec.count}</span>
                    )}
                  </button>
                );
              })}

              <div className="my-3 h-px bg-white/[0.07]" />

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setRandomPickerOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/[0.05]"
              >
                <Shuffle className="h-4 w-4 text-violet-400" />
                Random Picker
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setImportExportOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/[0.05]"
              >
                <Download className="h-4 w-4 text-blue-400" />
                Import / Export
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSetupOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/[0.05]"
              >
                <Settings2 className="h-4 w-4 text-zinc-400" />
                API & Sync Setup
              </button>
            </div>

            <div className="mt-3 border-t border-white/[0.07] pt-3">
              {initialConfig.supabaseConfigured && userEmail ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleSignOut();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/[0.06] py-2.5 text-xs font-semibold text-rose-300"
                >
                  <LogOut className="h-4 w-4" /> Sign out ({userEmail})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (initialConfig.supabaseConfigured) setAuthOpen(true);
                    else setSetupOpen(true);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-2.5 text-xs font-semibold text-white"
                >
                  <LogIn className="h-4 w-4" />
                  {initialConfig.supabaseConfigured
                    ? "Sign in / Register"
                    : "Connect Supabase"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeSection={activeSection}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenRandomPicker={() => setRandomPickerOpen(true)}
          onOpenImportExport={() => setImportExportOpen(true)}
          onOpenSetup={() => setSetupOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          tmdbConfigured={initialConfig.tmdbConfigured}
          supabaseConfigured={initialConfig.supabaseConfigured}
        />

        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 pb-28 pt-5 sm:px-6 lg:pb-10">
          {activeSection === "dashboard" ? (
            <DashboardView
              stats={stats}
              onSelectSection={setActiveSection}
              onOpenSearch={() => setSearchOpen(true)}
              onOpenRandomPicker={() => setRandomPickerOpen(true)}
              onOpenItem={(item) => setSelectedItemId(item.id)}
              onToggleWatched={handleToggleWatched}
              supabaseConfigured={initialConfig.supabaseConfigured}
              tmdbConfigured={initialConfig.tmdbConfigured}
              userEmail={userEmail}
              onOpenSetup={() => setSetupOpen(true)}
              onOpenAuth={() => setAuthOpen(true)}
            />
          ) : (
            <CollectionView
              items={items}
              activeSection={activeSection}
              viewMode={viewMode}
              onChangeViewMode={setViewMode}
              onOpenSearch={() => setSearchOpen(true)}
              onOpenItem={(item) => setSelectedItemId(item.id)}
              onToggleWatched={handleToggleWatched}
              onToggleFavorite={handleToggleFavorite}
              onRequestDelete={setPendingDelete}
            />
          )}
        </main>
      </div>

      {/* Android Bottom Navigation */}
      <MobileNav
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {/* Smart TMDB Search Modal */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        existingByKey={existingByKey}
        tmdbConfigured={initialConfig.tmdbConfigured}
        onAddMedia={handleAddMedia}
        onDuplicateAttempt={() =>
          pushToast("This title is already in your collection.", "warning")
        }
        onOpenExisting={(existing) => setSelectedItemId(existing.id)}
      />

      {/* Title Detail & Season Tracker Drawer */}
      <DetailDrawer
        item={selectedItem}
        onClose={() => setSelectedItemId(null)}
        onUpdate={handleUpdateMedia}
        onRequestDelete={setPendingDelete}
      />

      {/* Random Watchlist Picker */}
      <RandomPickerModal
        open={randomPickerOpen}
        onClose={() => setRandomPickerOpen(false)}
        items={items}
        onOpenItem={(item) => setSelectedItemId(item.id)}
        onMarkWatching={(item) => {
          handleUpdateMedia(item.id, { status: "watching" });
          pushToast(`Moved "${item.title}" to Currently Watching.`, "success");
        }}
      />

      {/* Import / Export Modal */}
      <ImportExportModal
        open={importExportOpen}
        onClose={() => setImportExportOpen(false)}
        items={items}
        onImportItems={handleImportItems}
      />

      {/* API & Supabase Setup Guide */}
      <SetupModal
        open={setupOpen}
        onClose={() => setSetupOpen(false)}
        supabaseConfigured={initialConfig.supabaseConfigured}
        tmdbConfigured={initialConfig.tmdbConfigured}
      />

      {/* Auth Modal */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => {
          refreshFromCloud();
          pushToast("Signed in! Your collection is now synced.", "success");
        }}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmModal
        open={Boolean(pendingDelete)}
        title={`Remove "${pendingDelete?.title ?? ""}"?`}
        description="This will permanently delete this title along with your personal notes, rating, and season progress from your collection."
        confirmLabel="Remove Title"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      {/* Toast Notifications */}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
