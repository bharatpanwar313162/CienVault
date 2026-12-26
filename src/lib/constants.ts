import type { ContentType, WatchStatus } from "@/types/media";

export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export const STREAMING_NETWORK_KEYWORDS = [
  "netflix",
  "prime video",
  "amazon",
  "disney+",
  "disney plus",
  "hulu",
  "apple tv+",
  "max",
  "hbo max",
  "hotstar",
  "jiocinema",
  "sonyliv",
  "zee5",
  "paramount+",
  "peacock",
  "crunchyroll",
  "mubi",
  "youtube",
  "viki",
  "stan",
];

export const WATCH_STATUS_META: Record<
  WatchStatus,
  {
    label: string;
    shortLabel: string;
    color: string;
    bg: string;
    border: string;
    dot: string;
    hex: string;
    order: number;
  }
> = {
  want_to_watch: {
    label: "Want to Watch",
    shortLabel: "Watchlist",
    color: "text-sky-300",
    bg: "bg-sky-500/15",
    border: "border-sky-500/30",
    dot: "bg-sky-400",
    hex: "#38bdf8",
    order: 2,
  },
  watching: {
    label: "Currently Watching",
    shortLabel: "Watching",
    color: "text-violet-300",
    bg: "bg-violet-500/15",
    border: "border-violet-500/30",
    dot: "bg-violet-400",
    hex: "#a78bfa",
    order: 1,
  },
  watched: {
    label: "Watched",
    shortLabel: "Watched",
    color: "text-emerald-300",
    bg: "bg-emerald-500/15",
    border: "border-emerald-500/30",
    dot: "bg-emerald-400",
    hex: "#34d399",
    order: 0,
  },
  on_hold: {
    label: "On Hold",
    shortLabel: "On Hold",
    color: "text-amber-300",
    bg: "bg-amber-500/15",
    border: "border-amber-500/30",
    dot: "bg-amber-400",
    hex: "#fbbf24",
    order: 3,
  },
  dropped: {
    label: "Dropped",
    shortLabel: "Dropped",
    color: "text-rose-300",
    bg: "bg-rose-500/15",
    border: "border-rose-500/30",
    dot: "bg-rose-400",
    hex: "#fb7185",
    order: 4,
  },
};

export const WATCH_STATUS_LIST: WatchStatus[] = [
  "want_to_watch",
  "watched",
  "watching",
  "on_hold",
  "dropped",
];

export const CONTENT_TYPE_META: Record<
  ContentType,
  {
    label: string;
    pluralLabel: string;
    color: string;
    bg: string;
    border: string;
    hex: string;
  }
> = {
  movie: {
    label: "Movie",
    pluralLabel: "Movies",
    color: "text-blue-300",
    bg: "bg-blue-500/15",
    border: "border-blue-500/30",
    hex: "#60a5fa",
  },
  web_series: {
    label: "Web Series",
    pluralLabel: "Web Series",
    color: "text-violet-300",
    bg: "bg-violet-500/15",
    border: "border-violet-500/30",
    hex: "#a78bfa",
  },
  tv_show: {
    label: "TV Show",
    pluralLabel: "TV Shows",
    color: "text-cyan-300",
    bg: "bg-cyan-500/15",
    border: "border-cyan-500/30",
    hex: "#22d3ee",
  },
  anime: {
    label: "Anime",
    pluralLabel: "Anime",
    color: "text-fuchsia-300",
    bg: "bg-fuchsia-500/15",
    border: "border-fuchsia-500/30",
    hex: "#e879f9",
  },
};

export const CONTENT_TYPE_LIST: ContentType[] = [
  "movie",
  "web_series",
  "tv_show",
  "anime",
];

export const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  ja: "Japanese",
  ko: "Korean",
  es: "Spanish",
  fr: "French",
  de: "German",
  it: "Italian",
  pt: "Portuguese",
  zh: "Chinese",
  ta: "Tamil",
  te: "Telugu",
  ml: "Malayalam",
  kn: "Kannada",
  bn: "Bengali",
  mr: "Marathi",
  pa: "Punjabi",
  ru: "Russian",
  tr: "Turkish",
  sv: "Swedish",
  da: "Danish",
  no: "Norwegian",
  nl: "Dutch",
  pl: "Polish",
  th: "Thai",
  id: "Indonesian",
  ar: "Arabic",
};
