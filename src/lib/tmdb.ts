import { STREAMING_NETWORK_KEYWORDS } from "./constants";
import type {
  ContentType,
  MediaDetailsPayload,
  MediaSearchResult,
  SeasonProgress,
  TmdbMediaType,
} from "@/types/media";

const TMDB_API_BASE = "https://api.themoviedb.org/3";

function getTmdbAuth(): {
  headers: Record<string, string>;
  queryParam?: string;
} {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  const apiKey = process.env.TMDB_API_KEY;

  if (token && !token.includes("your_tmdb_v4_read_access_token")) {
    return {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    };
  }

  if (apiKey && !apiKey.includes("your_tmdb_v3_api_key")) {
    return {
      headers: { Accept: "application/json" },
      queryParam: apiKey,
    };
  }

  throw new Error("TMDB API credentials are not configured.");
}

async function tmdbFetch<T>(
  endpoint: string,
  params: Record<string, string | number | undefined> = {}
): Promise<T> {
  const auth = getTmdbAuth();
  const url = new URL(`${TMDB_API_BASE}${endpoint}`);

  if (auth.queryParam) {
    url.searchParams.set("api_key", auth.queryParam);
  }

  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") {
      url.searchParams.set(k, String(v));
    }
  }

  const res = await fetch(url.toString(), {
    headers: auth.headers,
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`TMDB request failed (${res.status}): ${body.slice(0, 200)}`);
  }

  return res.json() as Promise<T>;
}

export function inferContentType(params: {
  mediaType: TmdbMediaType;
  originalLanguage?: string | null;
  genreIds?: number[];
  genres?: string[];
  networks?: string[];
}): ContentType {
  const { mediaType, originalLanguage, genreIds = [], genres = [], networks = [] } = params;

  const isAnimation =
    genreIds.includes(16) ||
    genres.some((g) => g.toLowerCase() === "animation");
  const isJapanese = (originalLanguage ?? "").toLowerCase() === "ja";

  if (isAnimation && isJapanese) {
    return "anime";
  }

  if (mediaType === "movie") {
    return "movie";
  }

  const hasStreamingNetwork = networks.some((n) => {
    const lower = n.toLowerCase();
    return STREAMING_NETWORK_KEYWORDS.some((kw) => lower.includes(kw));
  });

  if (hasStreamingNetwork) {
    return "web_series";
  }

  return "tv_show";
}

function parseYear(dateStr: string | null | undefined): number | null {
  if (!dateStr || dateStr.length < 4) return null;
  const year = Number.parseInt(dateStr.slice(0, 4), 10);
  return Number.isFinite(year) ? year : null;
}

interface RawTmdbMultiItem {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  original_language?: string;
  genre_ids?: number[];
  vote_average?: number;
  popularity?: number;
}

export async function searchTmdb(
  query: string,
  year?: string
): Promise<MediaSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const parsedYear = year ? Number.parseInt(year, 10) : NaN;
  const hasYear = Number.isFinite(parsedYear) && parsedYear >= 1888 && parsedYear <= 2100;

  if (hasYear) {
    // Query movie and TV endpoints separately so TMDB honors the year filter accurately.
    const [movieRes, tvRes] = await Promise.all([
      tmdbFetch<{ results: RawTmdbMultiItem[] }>("/search/movie", {
        query: trimmed,
        year: parsedYear,
        include_adult: "false",
        language: "en-US",
      }),
      tmdbFetch<{ results: RawTmdbMultiItem[] }>("/search/tv", {
        query: trimmed,
        first_air_date_year: parsedYear,
        include_adult: "false",
        language: "en-US",
      }),
    ]);

    const combined: Array<RawTmdbMultiItem & { media_type: TmdbMediaType }> = [
      ...(movieRes.results ?? []).map((item) => ({
        ...item,
        media_type: "movie" as const,
      })),
      ...(tvRes.results ?? []).map((item) => ({
        ...item,
        media_type: "tv" as const,
      })),
    ];

    combined.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));

    return combined.slice(0, 18).map((item) => mapSearchItem(item, item.media_type));
  }

  const data = await tmdbFetch<{ results: RawTmdbMultiItem[] }>("/search/multi", {
    query: trimmed,
    include_adult: "false",
    language: "en-US",
  });

  const filtered = (data.results ?? []).filter(
    (item): item is RawTmdbMultiItem & { media_type: TmdbMediaType } =>
      item.media_type === "movie" || item.media_type === "tv"
  );

  return filtered.slice(0, 18).map((item) => mapSearchItem(item, item.media_type));
}

function mapSearchItem(
  item: RawTmdbMultiItem,
  mediaType: TmdbMediaType
): MediaSearchResult {
  const releaseDate =
    mediaType === "movie" ? item.release_date ?? null : item.first_air_date ?? null;
  const genreIds = item.genre_ids ?? [];

  return {
    tmdb_id: item.id,
    tmdb_media_type: mediaType,
    suggested_content_type: inferContentType({
      mediaType,
      originalLanguage: item.original_language,
      genreIds,
    }),
    title: item.title ?? item.name ?? "Untitled",
    original_title: item.original_title ?? item.original_name ?? null,
    overview: item.overview || null,
    poster_path: item.poster_path ?? null,
    backdrop_path: item.backdrop_path ?? null,
    release_year: parseYear(releaseDate),
    release_date: releaseDate,
    original_language: item.original_language ?? null,
    genre_ids: genreIds,
    vote_average:
      typeof item.vote_average === "number" && item.vote_average > 0
        ? Number(item.vote_average.toFixed(1))
        : null,
  };
}

interface RawTmdbDetails {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  original_language?: string;
  runtime?: number | null;
  episode_run_time?: number[];
  vote_average?: number;
  genres?: Array<{ id: number; name: string }>;
  networks?: Array<{ id: number; name: string }>;
  number_of_seasons?: number;
  number_of_episodes?: number;
  seasons?: Array<{
    season_number: number;
    name: string;
    episode_count: number;
    air_date: string | null;
    poster_path: string | null;
  }>;
}

export async function getTmdbDetails(
  id: number,
  mediaType: TmdbMediaType
): Promise<MediaDetailsPayload> {
  const data = await tmdbFetch<RawTmdbDetails>(`/${mediaType}/${id}`, {
    language: "en-US",
  });

  const genreNames = (data.genres ?? []).map((g) => g.name);
  const genreIds = (data.genres ?? []).map((g) => g.id);
  const networks = (data.networks ?? []).map((n) => n.name);
  const releaseDate =
    mediaType === "movie" ? data.release_date ?? null : data.first_air_date ?? null;

  // Exclude Season 0 ("Specials") unless it's the only season.
  const rawSeasons = data.seasons ?? [];
  const mainSeasons = rawSeasons.filter((s) => s.season_number > 0);
  const usableSeasons = mainSeasons.length > 0 ? mainSeasons : rawSeasons;

  const seasonsData: SeasonProgress[] =
    mediaType === "tv"
      ? usableSeasons.map((s) => ({
          season_number: s.season_number,
          name: s.name || `Season ${s.season_number}`,
          episode_count: Math.max(0, s.episode_count || 0),
          watched_episodes: 0,
          completed: false,
          air_date: s.air_date ?? null,
          poster_path: s.poster_path ?? null,
        }))
      : [];

  const totalEpisodesFromSeasons = seasonsData.reduce(
    (sum, s) => sum + s.episode_count,
    0
  );

  const runtime =
    mediaType === "movie"
      ? data.runtime ?? null
      : data.episode_run_time && data.episode_run_time.length > 0
      ? data.episode_run_time[0]
      : null;

  return {
    tmdb_id: data.id,
    tmdb_media_type: mediaType,
    suggested_content_type: inferContentType({
      mediaType,
      originalLanguage: data.original_language,
      genreIds,
      genres: genreNames,
      networks,
    }),
    title: data.title ?? data.name ?? "Untitled",
    original_title: data.original_title ?? data.original_name ?? null,
    overview: data.overview || null,
    poster_path: data.poster_path ?? null,
    backdrop_path: data.backdrop_path ?? null,
    release_year: parseYear(releaseDate),
    release_date: releaseDate,
    original_language: data.original_language ?? null,
    genre_ids: genreIds,
    vote_average:
      typeof data.vote_average === "number" && data.vote_average > 0
        ? Number(data.vote_average.toFixed(1))
        : null,
    runtime,
    genres: genreNames,
    networks,
    total_seasons:
      mediaType === "tv"
        ? seasonsData.length || data.number_of_seasons || 0
        : 0,
    total_episodes:
      mediaType === "tv"
        ? totalEpisodesFromSeasons || data.number_of_episodes || 0
        : 0,
    seasons_data: seasonsData,
  };
}
