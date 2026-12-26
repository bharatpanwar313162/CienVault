import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { makeMediaKey } from "@/lib/utils";
import { createMediaSchema } from "@/lib/validation";

const importPayloadSchema = z.object({
  items: z.array(createMediaSchema).max(2000),
});

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = importPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid import file payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { data: existingRows, error: fetchError } = await supabase
    .from("media_items")
    .select("tmdb_id, tmdb_media_type")
    .eq("user_id", user.id);

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  const existingKeys = new Set(
    (existingRows ?? []).map((r) =>
      makeMediaKey(r.tmdb_id, r.tmdb_media_type as "movie" | "tv")
    )
  );

  const seenInBatch = new Set<string>();
  const toInsert = [];
  let skippedDuplicates = 0;

  for (const item of parsed.data.items) {
    const key = makeMediaKey(item.tmdb_id, item.tmdb_media_type);
    if (existingKeys.has(key) || seenInBatch.has(key)) {
      skippedDuplicates += 1;
      continue;
    }
    seenInBatch.add(key);
    toInsert.push({ ...item, user_id: user.id });
  }

  if (toInsert.length === 0) {
    return NextResponse.json({
      imported: [],
      addedCount: 0,
      skippedDuplicates,
    });
  }

  const { data: inserted, error: insertError } = await supabase
    .from("media_items")
    .insert(toInsert)
    .select("*");

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  return NextResponse.json({
    imported: inserted ?? [],
    addedCount: inserted?.length ?? 0,
    skippedDuplicates,
  });
}
