export type TmdbMediaType = "movie" | "tv";

export type ContentType = "movie" | "web_series" | "tv_show" | "anime";

export type WatchStatus =
  | "want_to_watch"
  | "watched"
  | "watching"
  | "on_hold"
  | "dropped";

export interface SeasonProgress {
  season_number: number;
  name: string;
  episode_count: number;
  watched_episodes: number;
  completed: boolean;
  air_date: string | null;
  poster_path: string | null;
}

export interface MediaItem {
  id: string;
  user_id?: string;
  tmdb_id: number;
  tmdb_media_type: TmdbMediaType;
  content_type: ContentType;
  title: string;
  original_title: string | null;
  overview: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  release_year: number | null;
  release_date: string | null;
  original_language: string | null;
  runtime: number | null;
  genres: string[];
  networks: string[];
  vote_average: number | null;
  status: WatchStatus;
  is_favorite: boolean;
  personal_rating: number | null;
  personal_notes: string | null;
  watched_date: string | null;
  total_seasons: number;
  total_episodes: number;
  seasons_data: SeasonProgress[];
  seasons_watched: number;
  episodes_watched: number;
  created_at: string;
  updated_at: string;
}

export interface MediaSearchResult {
  tmdb_id: number;
  tmdb_media_type: TmdbMediaType;
  suggested_content_type: ContentType;
  title: string;
  original_title: string | null;
  overview: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  release_year: number | null;
  release_date: string | null;
  original_language: string | null;
  genre_ids: number[];
  vote_average: number | null;
}

export interface MediaDetailsPayload extends MediaSearchResult {
  runtime: number | null;
  genres: string[];
  networks: string[];
  total_seasons: number;
  total_episodes: number;
  seasons_data: SeasonProgress[];
}

export type NewMediaInput = Omit<
  MediaItem,
  "id" | "user_id" | "created_at" | "updated_at"
>;

export type UpdateMediaInput = Partial<
  Pick<
    MediaItem,
    | "content_type"
    | "status"
    | "is_favorite"
    | "personal_rating"
    | "personal_notes"
    | "watched_date"
    | "total_seasons"
    | "total_episodes"
    | "seasons_data"
    | "seasons_watched"
    | "episodes_watched"
  >
>;

export type NavSection =
  | "dashboard"
  | "all"
  | "movie"
  | "web_series"
  | "tv_show"
  | "anime"
  | "watched"
  | "watching"
  | "want_to_watch"
  | "on_hold"
  | "dropped"
  | "favorites";

export type SortOption =
  | "recently_added"
  | "recently_watched"
  | "title_asc"
  | "title_desc"
  | "year_desc"
  | "year_asc"
  | "rating_desc"
  | "status"
  | "content_type";

export type ViewMode = "grid" | "list";

export interface AppConfigStatus {
  supabaseConfigured: boolean;
  tmdbConfigured: boolean;
}

export interface DashboardStats {
  totalItems: number;
  moviesWatched: number;
  webSeriesWatched: number;
  tvShowsWatched: number;
  animeWatched: number;
  totalWatched: number;
  watchlistCount: number;
  watchingCount: number;
  onHoldCount: number;
  droppedCount: number;
  favoritesCount: number;
  totalEpisodesWatched: number;
  averageRating: number | null;
  ratedCount: number;
  completionRate: number;
  byContentType: {
    movie: number;
    web_series: number;
    tv_show: number;
    anime: number;
  };
  byStatus: {
    watched: number;
    watching: number;
    want_to_watch: number;
    on_hold: number;
    dropped: number;
  };
  recentlyWatched: MediaItem[];
  recentlyAdded: MediaItem[];
}
