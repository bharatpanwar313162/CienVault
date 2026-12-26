export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      key &&
      url.startsWith("http") &&
      !url.includes("your-project-ref") &&
      !key.includes("your_supabase_anon_key")
  );
}

export function isTmdbConfigured(): boolean {
  const apiKey = process.env.TMDB_API_KEY;
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  const hasApiKey = Boolean(apiKey && !apiKey.includes("your_tmdb_v3_api_key"));
  const hasToken = Boolean(
    token && !token.includes("your_tmdb_v4_read_access_token")
  );
  return hasApiKey || hasToken;
}
