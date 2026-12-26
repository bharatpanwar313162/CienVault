"use client";

import {
  Clock3,
  Heart,
  LayoutDashboard,
  Library,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavSection } from "@/types/media";

interface MobileNavProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onOpenSearch: () => void;
}

export function MobileNav({
  activeSection,
  onSelectSection,
  onOpenSearch,
}: MobileNavProps) {
  const navItem = (
    id: NavSection,
    label: string,
    Icon: typeof LayoutDashboard
  ) => {
    const active = activeSection === id;
    return (
      <button
        type="button"
        onClick={() => onSelectSection(id)}
        className={cn(
          "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition active:scale-95",
          active ? "text-violet-300" : "text-zinc-500"
        )}
      >
        <Icon className={cn("h-5 w-5", active && "text-violet-400")} />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <nav
      className="pb-safe fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.08] bg-[#0b0b12]/95 backdrop-blur-xl lg:hidden"
      aria-label="Mobile Navigation"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around px-2">
        {navItem("dashboard", "Home", LayoutDashboard)}
        {navItem("all", "Library", Library)}

        <div className="flex flex-1 justify-center">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search and add movie or series"
            className="-mt-5 flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/40 ring-4 ring-[#08080c] transition active:scale-95"
          >
            <Plus className="h-6 w-6" />
          </button>
        </div>

        {navItem("want_to_watch", "Watchlist", Clock3)}
        {navItem("favorites", "Favs", Heart)}
      </div>
    </nav>
  );
}
