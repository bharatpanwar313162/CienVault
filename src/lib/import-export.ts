import type {
  ContentType,
  MediaItem,
  NewMediaInput,
  TmdbMediaType,
  WatchStatus,
} from "@/types/media";
import { todayIsoDate } from "./utils";

export function exportToJson(items: MediaItem[]): string {
  const payload = {
    app: "CineVault",
    version: 1,
    exported_at: new Date().toISOString(),
    count: items.length,
    items: items.map((item) => ({
      tmdb_id: item.tmdb_id,
      tmdb_media_type: item.tmdb_media_type,
      content_type: item.content_type,
      title: item.title,
      original_title: item.original_title,
      overview: item.overview,
      poster_path: item.poster_path,
      backdrop_path: item.backdrop_path,
      release_year: item.release_year,
      release_date: item.release_date,
      original_language: item.original_language,
      runtime: item.runtime,
      genres: item.genres,
      networks: item.networks,
      vote_average: item.vote_average,
      status: item.status,
      is_favorite: item.is_favorite,
      personal_rating: item.personal_rating,
      personal_notes: item.personal_notes,
      watched_date: item.watched_date,
      total_seasons: item.total_seasons,
      total_episodes: item.total_episodes,
      seasons_data: item.seasons_data,
      seasons_watched: item.seasons_watched,
      episodes_watched: item.episodes_watched,
    })),
  };
  return JSON.stringify(payload, null, 2);
}

const CSV_HEADERS = [
  "tmdb_id",
  "tmdb_media_type",
  "content_type",
  "title",
  "release_year",
  "original_language",
  "status",
  "is_favorite",
  "personal_rating",
  "watched_date",
  "total_seasons",
  "seasons_watched",
  "total_episodes",
  "episodes_watched",
  "poster_path",
  "personal_notes",
] as const;

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportToCsv(items: MediaItem[]): string {
  const rows = [CSV_HEADERS.join(",")];
  for (const item of items) {
    rows.push(
      CSV_HEADERS.map((key) => escapeCsvCell(item[key])).join(",")
    );
  }
  return rows.join("\r\n");
}

export function triggerFileDownload(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildExportFilename(ext: "json" | "csv"): string {
  return `cinevault-backup-${todayIsoDate()}.${ext}`;
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      cells.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

const VALID_STATUSES: WatchStatus[] = [
  "want_to_watch",
  "watched",
  "watching",
  "on_hold",
  "dropped",
];
const VALID_CONTENT_TYPES: ContentType[] = [
  "movie",
  "web_series",
  "tv_show",
  "anime",
];
const VALID_MEDIA_TYPES: TmdbMediaType[] = ["movie", "tv"];

function normalizeRawItem(raw: Record<string, unknown>): NewMediaInput | null {
  const tmdbId = Number(raw.tmdb_id);
  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (!Number.isFinite(tmdbId) || tmdbId <= 0 || !title) return null;

  const rawMediaType = String(raw.tmdb_media_type ?? "movie");
  const mediaType: TmdbMediaType = VALID_MEDIA_TYPES.includes(
    rawMediaType as TmdbMediaType
  )
    ? (rawMediaType as TmdbMediaType)
    : "movie";

  const rawContentType = String(
    raw.content_type ?? (mediaType === "movie" ? "movie" : "web_series")
  );
  const contentType: ContentType = VALID_CONTENT_TYPES.includes(
    rawContentType as ContentType
  )
    ? (rawContentType as ContentType)
    : mediaType === "movie"
    ? "movie"
    : "web_series";

  const rawStatus = String(raw.status ?? "want_to_watch");
  const status: WatchStatus = VALID_STATUSES.includes(rawStatus as WatchStatus)
    ? (rawStatus as WatchStatus)
    : "want_to_watch";

  const parsedRating =
    raw.personal_rating === "" ||
    raw.personal_rating === null ||
    raw.personal_rating === undefined
      ? null
      : Number(raw.personal_rating);

  const personalRating =
    parsedRating !== null &&
    Number.isFinite(parsedRating) &&
    parsedRating >= 0 &&
    parsedRating <= 10
      ? Number(parsedRating.toFixed(1))
      : null;

  const releaseYearRaw = Number(raw.release_year);
  const releaseYear =
    Number.isFinite(releaseYearRaw) && releaseYearRaw > 1800
      ? releaseYearRaw
      : null;

  return {
    tmdb_id: tmdbId,
    tmdb_media_type: mediaType,
    content_type: contentType,
    title,
    original_title:
      typeof raw.original_title === "string" ? raw.original_title : null,
    overview: typeof raw.overview === "string" ? raw.overview : null,
    poster_path: typeof raw.poster_path === "string" && raw.poster_path ? raw.poster_path : null,
    backdrop_path:
      typeof raw.backdrop_path === "string" && raw.backdrop_path
        ? raw.backdrop_path
        : null,
    release_year: releaseYear,
    release_date:
      typeof raw.release_date === "string" && raw.release_date
        ? raw.release_date
        : null,
    original_language:
      typeof raw.original_language === "string" && raw.original_language
        ? raw.original_language
        : null,
    runtime:
      raw.runtime !== undefined && raw.runtime !== null && Number.isFinite(Number(raw.runtime))
        ? Number(raw.runtime)
        : null,
    genres: Array.isArray(raw.genres)
      ? raw.genres.filter((g): g is string => typeof g === "string")
      : [],
    networks: Array.isArray(raw.networks)
      ? raw.networks.filter((n): n is string => typeof n === "string")
      : [],
    vote_average:
      raw.vote_average !== undefined &&
      raw.vote_average !== null &&
      Number.isFinite(Number(raw.vote_average))
        ? Number(raw.vote_average)
        : null,
    status,
    is_favorite:
      raw.is_favorite === true || String(raw.is_favorite).toLowerCase() === "true",
    personal_rating: personalRating,
    personal_notes:
      typeof raw.personal_notes === "string" && raw.personal_notes.trim()
        ? raw.personal_notes
        : null,
    watched_date:
      typeof raw.watched_date === "string" && raw.watched_date.trim()
        ? raw.watched_date.trim()
        : null,
    total_seasons: Math.max(0, Number(raw.total_seasons) || 0),
    total_episodes: Math.max(0, Number(raw.total_episodes) || 0),
    seasons_data: Array.isArray(raw.seasons_data) ? raw.seasons_data : [],
    seasons_watched: Math.max(0, Number(raw.seasons_watched) || 0),
    episodes_watched: Math.max(0, Number(raw.episodes_watched) || 0),
  };
}

export function parseBackupFile(
  content: string,
  filename: string
): NewMediaInput[] {
  const lower = filename.toLowerCase();

  if (lower.endsWith(".json") || content.trim().startsWith("{") || content.trim().startsWith("[")) {
    const parsed = JSON.parse(content) as unknown;
    const rawList = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === "object" && "items" in parsed && Array.isArray((parsed as { items: unknown[] }).items)
      ? (parsed as { items: unknown[] }).items
      : [];

    return rawList
      .filter((r): r is Record<string, unknown> => Boolean(r) && typeof r === "object")
      .map(normalizeRawItem)
      .filter((x): x is NewMediaInput => x !== null);
  }

  // CSV parsing
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.length > 0);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const results: NewMediaInput[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    const record: Record<string, unknown> = {};
    headers.forEach((h, idx) => {
      record[h] = values[idx] ?? "";
    });
    const normalized = normalizeRawItem(record);
    if (normalized) results.push(normalized);
  }

  return results;
}
