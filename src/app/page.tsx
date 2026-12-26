import { isSupabaseConfigured, isTmdbConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CineVaultApp } from "@/components/CineVaultApp";
import type { MediaItem } from "@/types/media";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabaseConfigured = isSupabaseConfigured();
  const tmdbConfigured = isTmdbConfigured();

  let userEmail: string | null = null;
  let initialItems: MediaItem[] = [];

  if (supabaseConfigured) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        userEmail = user.email ?? null;
        const { data } = await supabase
          .from("media_items")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
        initialItems = (data ?? []) as MediaItem[];
      }
    } catch {
      // Gracefully render shell if Supabase is unreachable during load
    }
  }

  return (
    <CineVaultApp
      initialConfig={{ supabaseConfigured, tmdbConfigured }}
      initialUserEmail={userEmail}
      initialItems={initialItems}
    />
  );
}
