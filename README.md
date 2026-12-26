# CineVault — Personal Movie, Web Series, TV Show & Anime Tracker

A modern, responsive dark-themed personal entertainment tracker built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **TMDB API**, and **Supabase** (Postgres + Auth) so your collection syncs seamlessly across **Android** and **Windows**.

## Features

- **Dashboard & Watch Statistics**: Total movies, web series, TV shows, anime watched, watchlist count, episodes logged, average rating, interactive status/category charts, recently watched & recently added rows.
- **Smart Live Search (TMDB API)**: Debounced search suggestions displaying poster, title, release year, content type, and original language. Filter by release year and choose category (Movie / Web Series / TV Show / Anime) and status when adding.
- **Strict Duplicate Prevention**: Checked by unique `tmdb_id` + `tmdb_media_type` on the client, API route (`409 Conflict`), and Postgres `UNIQUE` constraint. Existing titles display their current watch status instead of an Add button.
- **Watched & Season Tracking**: Instant tick-mark toggle on every card/row, 5 watch statuses (`Want to Watch`, `Watched`, `Currently Watching`, `On Hold`, `Dropped`), and per-season/per-episode progress tracking for TV shows, web series, and anime.
- **Personal Notes, Ratings & Favourites**: Rate out of 10 (half-steps supported), write notes/reviews, set watched date, and bookmark favourites.
- **Collection Management**: Separate sections for all categories and statuses, sorting (alphabetical, release year, recently added, recently watched, rating, status, type), filtering, and Grid/List toggle.
- **Tools**: Random picker from your Want to Watch list, CSV & JSON export, backup import with automatic duplicate skipping, and delete confirmation modal.
- **Cross-Device Responsive UX & PWA**: Sidebar navigation & `Ctrl+K` / `/` search shortcut on Windows/desktop; touch-friendly cards, slide-out drawer, bottom navigation bar, and installable PWA manifest on Android.

## Setup Instructions

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Fill in:
- **`TMDB_API_KEY`** (or `TMDB_READ_ACCESS_TOKEN`): Free from [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api). Used strictly server-side in `src/app/api/tmdb/*` so your key is never exposed to the browser.
- **`NEXT_PUBLIC_SUPABASE_URL`** & **`NEXT_PUBLIC_SUPABASE_ANON_KEY`**: Free from [supabase.com](https://supabase.com) → Project Settings → API.

### 3. Set Up the Supabase Database
1. Open your Supabase project → **SQL Editor** → **New Query**.
2. Paste and execute [`supabase/schema.sql`](./supabase/schema.sql).
3. This creates the `media_items` table with Row Level Security (RLS) so each user's collection is completely private, automatic `updated_at` triggers, and the `UNIQUE (user_id, tmdb_id, tmdb_media_type)` constraint preventing duplicates.
4. *(Optional)* Enable **Google OAuth** in Supabase → **Authentication → Providers → Google**, and add your app's `/auth/callback` URL to Redirect URLs.

### 4. Run Locally
```bash
pnpm dev
```
Open `http://localhost:3000`.

> **Preview Mode**: Before adding `.env.local` keys, CineVault works immediately with a built-in sample search catalog and browser-local preview persistence so you can test every feature right away. As soon as your TMDB and Supabase keys are added, live TMDB search and cross-device cloud sync activate automatically.

### 5. Production Build & Deploy
Deploy directly to **Vercel**, **Netlify**, or any Node host, add the same environment variables in your host's dashboard, and install the site to your Android home screen using Chrome's **"Add to Home screen"** option.
