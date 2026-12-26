import { NextRequest, NextResponse } from "next/server";
import { isTmdbConfigured } from "@/lib/env";
import { searchTmdb } from "@/lib/tmdb";
import { searchPublicCatalog } from "@/lib/public-search";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query") ?? "";
  const year = searchParams.get("year") ?? undefined;

  if (!query.trim()) {
    return NextResponse.json({
      results: [],
      source: isTmdbConfigured() ? "tmdb" : "public",
    });
  }

  if (!isTmdbConfigured()) {
    const { results, source } = await searchPublicCatalog(query, year);
    return NextResponse.json({ results, source });
  }

  try {
    const results = await searchTmdb(query, year);
    return NextResponse.json({ results, source: "tmdb" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to search TMDB.";
    return NextResponse.json(
      { error: message, results: [], source: "tmdb" },
      { status: 502 }
    );
  }
}
