import { inferContentType } from "./tmdb";
import { getFallbackDetails, searchFallbackCatalog } from "./sample-catalog";
import type {
  MediaDetailsPayload,
  MediaSearchResult,
  SeasonProgress,
  TmdbMediaType,
} from "@/types/media";

const IMDB_ID_OFFSET = 900_000_000;
const TVMAZE_ID_OFFSET = 800_000_000;

function imdbIdToNumeric(imdbId: string | null | undefined): number | null {
  if (!imdbId || !/^tt\d+$/i.test(imdbId)) return null;
  const num = Number.parseInt(imdbId.slice(2), 10);
  if (!Number.isFinite(num) || num <= 0 || num > 1_000_000_000) return null;
  return IMDB_ID_OFFSET + num;
}

function numericToImdbId(id: number): string | null {
  if (id <= IMDB_ID_OFFSET || id >= 2_000_000_000) return null;
  const raw = String(id - IMDB_ID_OFFSET).padStart(7, "0");
  return `tt${raw}`;
}

function stripHtml(html: string | null | undefined): string | null {
  if (!html) return null;
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return text || null;
}

function languageToIso(lang: string | null | undefined): string | null {
  if (!lang) return null;
  const lower = lang.toLowerCase();
  const map: Record<string, string> = {
    english: "en",
    japanese: "ja",
    korean: "ko",
    hindi: "hi",
    spanish: "es",
    french: "fr",
    german: "de",
    italian: "it",
    portuguese: "pt",
    chinese: "zh",
    mandarin: "zh",
    cantonese: "zh",
    russian: "ru",
    turkish: "tr",
    swedish: "sv",
    danish: "da",
    norwegian: "no",
    dutch: "nl",
    polish: "pl",
    thai: "th",
    indonesian: "id",
    arabic: "ar",
    tamil: "ta",
    telugu: "te",
    malayalam: "ml",
    bengali: "bn",
    marathi: "mr",
    punjabi: "pa",
  };
  return map[lower] ?? lower.slice(0, 2);
}

interface ImdbSuggestionItem {
  id: string;
  l: string;
  q?: string;
  qid?: string;
  y?: number;
  s?: string;
  i?: {
    imageUrl?: string;
    width?: number;
    height?: number;
  };
}

interface TvMazeSearchEntry {
  score: number;
  show: TvMazeShow;
}

interface TvMazeShow {
  id: number;
  name: string;
  type?: string;
  language?: string | null;
  genres?: string[];
  averageRuntime?: number | null;
  runtime?: number | null;
  premiered?: string | null;
  rating?: { average?: number | null };
  network?: { name?: string } | null;
  webChannel?: { name?: string } | null;
  externals?: { imdb?: string | null };
  image?: { medium?: string; original?: string } | null;
  summary?: string | null;
  _embedded?: {
    seasons?: Array<{
      id: number;
      number: number;
      name?: string;
      episodeOrder?: number | null;
      premiereDate?: string | null;
      image?: { medium?: string; original?: string } | null;
    }>;
  };
}

const VALID_IMDB_QIDS = new Set([
  "movie",
  "tvSeries",
  "tvMiniSeries",
  "tvMovie",
  "tvSpecial",
]);

function imdbPosterThumbnail(url: string | undefined): string | null {
  if (!url) return null;
  // Use a fast medium portrait crop instead of huge 2048px files for smooth mobile loading
  return url.replace(/\._V1_.*\.jpg$/i, "._V1_UX342_.jpg");
}

async function fetchImdbSuggestions(query: string): Promise<MediaSearchResult[]> {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];
  const firstChar = trimmed[0].match(/[a-z0-9]/) ? trimmed[0] : "_";
  const url = `https://v3.sg.media-imdb.com/suggestion/${firstChar}/${encodeURIComponent(trimmed)}.json`;

  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0" },
    next: { revalidate: 300 },
  });
  if (!res.ok) return [];

  const data = (await res.json()) as { d?: ImdbSuggestionItem[] };
  const items = data.d ?? [];

  const results: MediaSearchResult[] = [];
  for (const item of items) {
    if (!item.qid || !VALID_IMDB_QIDS.has(item.qid)) continue;
    const numericId = imdbIdToNumeric(item.id);
    if (!numericId) continue;

    const isTv = item.qid === "tvSeries" || item.qid === "tvMiniSeries" || item.qid === "tvSpecial";
    const mediaType: TmdbMediaType = isTv ? "tv" : "movie";
    const year = typeof item.y === "number" && item.y > 1800 ? item.y : null;

    results.push({
      tmdb_id: numericId,
      tmdb_media_type: mediaType,
      suggested_content_type:
        item.qid === "tvMiniSeries"
          ? "web_series"
          : mediaType === "movie"
          ? "movie"
          : "tv_show",
      title: item.l,
      original_title: item.l,
      overview: item.s ? `Starring: ${item.s}` : null,
      poster_path: imdbPosterThumbnail(item.i?.imageUrl),
      backdrop_path: item.i?.imageUrl ?? null,
      release_year: year,
      release_date: year ? `${year}-01-01` : null,
      original_language: null,
      genre_ids: [],
      vote_average: null,
    });
  }

  return results;
}

async function fetchTvMazeSearch(query: string): Promise<MediaSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const url = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(trimmed)}`;

  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) return [];

  const entries = (await res.json()) as TvMazeSearchEntry[];

  return entries.slice(0, 12).map((entry) => {
    const show = entry.show;
    const imdbNumeric = imdbIdToNumeric(show.externals?.imdb);
    const id = imdbNumeric ?? TVMAZE_ID_OFFSET + show.id;
    const langIso = languageToIso(show.language);
    const genres = show.genres ?? [];
    const networks = [show.network?.name, show.webChannel?.name].filter(
      (n): n is string => Boolean(n)
    );
    const year = show.premiered ? Number.parseInt(show.premiered.slice(0, 4), 10) : null;

    return {
      tmdb_id: id,
      tmdb_media_type: "tv" as const,
      suggested_content_type: inferContentType({
        mediaType: "tv",
        originalLanguage: langIso,
        genres,
        networks,
      }),
      title: show.name,
      original_title: show.name,
      overview: stripHtml(show.summary),
      poster_path: show.image?.medium ?? show.image?.original ?? null,
      backdrop_path: show.image?.original ?? show.image?.medium ?? null,
      release_year: Number.isFinite(year) ? year : null,
      release_date: show.premiered ?? null,
      original_language: langIso,
      genre_ids: [],
      vote_average:
        typeof show.rating?.average === "number"
          ? Number(show.rating.average.toFixed(1))
          : null,
    };
  });
}

export async function searchPublicCatalog(
  query: string,
  year?: string
): Promise<{ results: MediaSearchResult[]; source: "public" | "fallback" }> {
  const trimmed = query.trim();
  if (!trimmed) return { results: [], source: "public" };

  const [imdbSettled, tvMazeSettled] = await Promise.allSettled([
    fetchImdbSuggestions(trimmed),
    fetchTvMazeSearch(trimmed),
  ]);

  const imdbResults = imdbSettled.status === "fulfilled" ? imdbSettled.value : [];
  const tvResults = tvMazeSettled.status === "fulfilled" ? tvMazeSettled.value : [];

  if (imdbResults.length === 0 && tvResults.length === 0) {
    // Only fall back to bundled sample catalog if both public APIs fail completely
    const bothFailed =
      imdbSettled.status === "rejected" && tvMazeSettled.status === "rejected";
    if (bothFailed) {
      return { results: searchFallbackCatalog(trimmed, year), source: "fallback" };
    }
    return { results: [], source: "public" };
  }

  // Merge by unique numeric ID, letting TVMaze enrich IMDb TV series with synopsis, language, rating & network category
  const merged = new Map<number, MediaSearchResult>();

  for (const item of imdbResults) {
    merged.set(item.tmdb_id, item);
  }

  for (const tv of tvResults) {
    const existing = merged.get(tv.tmdb_id);
    if (existing) {
      merged.set(tv.tmdb_id, {
        ...existing,
        suggested_content_type: tv.suggested_content_type,
        overview: tv.overview ?? existing.overview,
        original_language: tv.original_language ?? existing.original_language,
        vote_average: tv.vote_average ?? existing.vote_average,
        release_date: tv.release_date ?? existing.release_date,
        poster_path: existing.poster_path ?? tv.poster_path,
        backdrop_path: tv.backdrop_path ?? existing.backdrop_path,
      });
    } else {
      merged.set(tv.tmdb_id, tv);
    }
  }

  const parsedYear = year ? Number.parseInt(year, 10) : NaN;
  const hasYear = Number.isFinite(parsedYear) && parsedYear >= 1888 && parsedYear <= 2100;

  let finalResults = Array.from(merged.values());
  if (hasYear) {
    finalResults = finalResults.filter((r) => r.release_year === parsedYear);
  }

  return { results: finalResults.slice(0, 18), source: "public" };
}

export async function getPublicDetails(
  id: number,
  mediaType: TmdbMediaType
): Promise<MediaDetailsPayload | null> {
  // Check built-in sample catalog first for legacy sample IDs (< 800M)
  if (id < TVMAZE_ID_OFFSET) {
    return getFallbackDetails(id, mediaType);
  }

  if (mediaType === "tv") {
    try {
      let show: TvMazeShow | null = null;
      if (id >= TVMAZE_ID_OFFSET && id < IMDB_ID_OFFSET) {
        const tvMazeId = id - TVMAZE_ID_OFFSET;
        const res = await fetch(
          `https://api.tvmaze.com/shows/${tvMazeId}?embed=seasons`,
          { next: { revalidate: 300 } }
        );
        if (res.ok) show = (await res.json()) as TvMazeShow;
      } else {
        const imdbId = numericToImdbId(id);
        if (imdbId) {
          const lookup = await fetch(
            `https://api.tvmaze.com/lookup/shows?imdb=${imdbId}`,
            { next: { revalidate: 300 } }
          );
          if (lookup.ok) {
            const matched = (await lookup.json()) as TvMazeShow;
            const fullRes = await fetch(
              `https://api.tvmaze.com/shows/${matched.id}?embed=seasons`,
              { next: { revalidate: 300 } }
            );
            if (fullRes.ok) show = (await fullRes.json()) as TvMazeShow;
          }
        }
      }

      if (show) {
        const rawSeasons = show._embedded?.seasons ?? [];
        const seasonsData: SeasonProgress[] = rawSeasons
          .filter((s) => s.number > 0)
          .map((s) => ({
            season_number: s.number,
            name: s.name ? `Season ${s.number}: ${s.name}` : `Season ${s.number}`,
            episode_count: Math.max(0, s.episodeOrder ?? 0),
            watched_episodes: 0,
            completed: false,
            air_date: s.premiereDate ?? null,
            poster_path: s.image?.medium ?? null,
          }));

        const totalEpisodes = seasonsData.reduce(
          (sum, s) => sum + s.episode_count,
          0
        );
        const langIso = languageToIso(show.language);
        const genres = show.genres ?? [];
        const networks = [show.network?.name, show.webChannel?.name].filter(
          (n): n is string => Boolean(n)
        );
        const year = show.premiered
          ? Number.parseInt(show.premiered.slice(0, 4), 10)
          : null;

        return {
          tmdb_id: id,
          tmdb_media_type: "tv",
          suggested_content_type: inferContentType({
            mediaType: "tv",
            originalLanguage: langIso,
            genres,
            networks,
          }),
          title: show.name,
          original_title: show.name,
          overview: stripHtml(show.summary),
          poster_path: show.image?.medium ?? show.image?.original ?? null,
          backdrop_path: show.image?.original ?? show.image?.medium ?? null,
          release_year: Number.isFinite(year) ? year : null,
          release_date: show.premiered ?? null,
          original_language: langIso,
          genre_ids: [],
          genres,
          networks,
          runtime: show.averageRuntime ?? show.runtime ?? null,
          vote_average:
            typeof show.rating?.average === "number"
              ? Number(show.rating.average.toFixed(1))
              : null,
          total_seasons: seasonsData.length,
          total_episodes: totalEpisodes,
          seasons_data: seasonsData,
        };
      }
    } catch {
      // Fall through cleanly so the client keeps the search result metadata
    }
  }

  return null;
}
