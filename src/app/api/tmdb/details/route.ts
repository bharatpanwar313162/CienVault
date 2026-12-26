import { NextRequest, NextResponse } from "next/server";
import { isTmdbConfigured } from "@/lib/env";
import { getTmdbDetails } from "@/lib/tmdb";
import { getPublicDetails } from "@/lib/public-search";
import type { TmdbMediaType } from "@/types/media";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const idRaw = searchParams.get("id");
  const typeRaw = searchParams.get("type");

  const id = Number(idRaw);
  const mediaType: TmdbMediaType = typeRaw === "tv" ? "tv" : "movie";

  if (!Number.isFinite(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid media id" }, { status: 400 });
  }

  if (!isTmdbConfigured()) {
    const details = await getPublicDetails(id, mediaType);
    if (!details) {
      return NextResponse.json(
        { details: null, source: "public" },
        { status: 200 }
      );
    }
    return NextResponse.json({ details, source: "public" });
  }

  try {
    const details = await getTmdbDetails(id, mediaType);
    return NextResponse.json({ details, source: "tmdb" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load title details from TMDB.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
