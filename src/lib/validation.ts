import { z } from "zod";

export const seasonProgressSchema = z.object({
  season_number: z.number().int().min(0),
  name: z.string(),
  episode_count: z.number().int().min(0),
  watched_episodes: z.number().int().min(0),
  completed: z.boolean(),
  air_date: z.string().nullable().optional().default(null),
  poster_path: z.string().nullable().optional().default(null),
});

export const createMediaSchema = z.object({
  tmdb_id: z.number().int().positive(),
  tmdb_media_type: z.enum(["movie", "tv"]),
  content_type: z.enum(["movie", "web_series", "tv_show", "anime"]),
  title: z.string().min(1).max(500),
  original_title: z.string().nullable().optional().default(null),
  overview: z.string().nullable().optional().default(null),
  poster_path: z.string().nullable().optional().default(null),
  backdrop_path: z.string().nullable().optional().default(null),
  release_year: z.number().int().min(1800).max(2100).nullable().optional().default(null),
  release_date: z.string().nullable().optional().default(null),
  original_language: z.string().nullable().optional().default(null),
  runtime: z.number().int().min(0).nullable().optional().default(null),
  genres: z.array(z.string()).optional().default([]),
  networks: z.array(z.string()).optional().default([]),
  vote_average: z.number().min(0).max(10).nullable().optional().default(null),
  status: z
    .enum(["want_to_watch", "watched", "watching", "on_hold", "dropped"])
    .optional()
    .default("want_to_watch"),
  is_favorite: z.boolean().optional().default(false),
  personal_rating: z.number().min(0).max(10).nullable().optional().default(null),
  personal_notes: z.string().nullable().optional().default(null),
  watched_date: z.string().nullable().optional().default(null),
  total_seasons: z.number().int().min(0).optional().default(0),
  total_episodes: z.number().int().min(0).optional().default(0),
  seasons_data: z.array(seasonProgressSchema).optional().default([]),
  seasons_watched: z.number().int().min(0).optional().default(0),
  episodes_watched: z.number().int().min(0).optional().default(0),
});

export const updateMediaSchema = z.object({
  content_type: z.enum(["movie", "web_series", "tv_show", "anime"]).optional(),
  status: z
    .enum(["want_to_watch", "watched", "watching", "on_hold", "dropped"])
    .optional(),
  is_favorite: z.boolean().optional(),
  personal_rating: z.number().min(0).max(10).nullable().optional(),
  personal_notes: z.string().nullable().optional(),
  watched_date: z.string().nullable().optional(),
  total_seasons: z.number().int().min(0).optional(),
  total_episodes: z.number().int().min(0).optional(),
  seasons_data: z.array(seasonProgressSchema).optional(),
  seasons_watched: z.number().int().min(0).optional(),
  episodes_watched: z.number().int().min(0).optional(),
});
