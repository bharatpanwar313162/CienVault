"use client";

import { CheckCircle2, Database, Film, X, XCircle } from "lucide-react";

interface SetupModalProps {
  open: boolean;
  onClose: () => void;
  supabaseConfigured: boolean;
  tmdbConfigured: boolean;
}

export function SetupModal({
  open,
  onClose,
  supabaseConfigured,
  tmdbConfigured,
}: SetupModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-scale-in max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/12 bg-[#11111a] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="API and Sync Setup"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">API & Cloud Sync Setup</h2>
            <p className="text-xs text-zinc-400">
              Configure TMDB & Supabase in <code className="text-violet-300">.env.local</code> for live search and Android/Windows sync.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Status checklist */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
            <Film className="h-5 w-5 text-violet-400" />
            <div className="flex-1">
              <div className="text-xs font-semibold text-white">TMDB API</div>
              <div className="text-[11px] text-zinc-400">
                {tmdbConfigured ? "Connected (Live)" : "Sample Catalog Mode"}
              </div>
            </div>
            {tmdbConfigured ? (
              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
            ) : (
              <XCircle className="h-4.5 w-4.5 text-amber-400" />
            )}
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
            <Database className="h-5 w-5 text-blue-400" />
            <div className="flex-1">
              <div className="text-xs font-semibold text-white">Supabase Sync</div>
              <div className="text-[11px] text-zinc-400">
                {supabaseConfigured ? "Connected (Cloud)" : "Local Preview Mode"}
              </div>
            </div>
            {supabaseConfigured ? (
              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
            ) : (
              <XCircle className="h-4.5 w-4.5 text-amber-400" />
            )}
          </div>
        </div>

        <div className="mt-5 space-y-4 text-xs leading-relaxed text-zinc-300">
          <div className="rounded-xl border border-white/[0.08] bg-black/30 p-4">
            <div className="font-semibold text-white">1. Get a free TMDB API key</div>
            <p className="mt-1 text-zinc-400">
              Sign up at <span className="text-blue-300">themoviedb.org/settings/api</span> and copy your API Key (v3) or Read Access Token (v4). It stays strictly server-side inside <code className="text-violet-300">/api/tmdb/*</code>.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-black/30 p-4">
            <div className="font-semibold text-white">2. Create a free Supabase project</div>
            <p className="mt-1 text-zinc-400">
              Create a project at <span className="text-blue-300">supabase.com</span>, open the SQL Editor, and run <code className="text-violet-300">supabase/schema.sql</code>. This sets up the table, RLS privacy policies, and hard TMDB-ID duplicate prevention.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-black/30 p-4">
            <div className="font-semibold text-white">3. Copy keys into <code className="text-violet-300">.env.local</code></div>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-[#08080c] p-3 text-[11px] text-emerald-300">
{`TMDB_API_KEY=your_tmdb_key
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key`}
            </pre>
            <p className="mt-2 text-zinc-400">
              Restart the server (<code className="text-zinc-200">pnpm dev</code>) after updating <code className="text-violet-300">.env.local</code>. Optionally enable Google OAuth under Supabase Authentication → Providers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
