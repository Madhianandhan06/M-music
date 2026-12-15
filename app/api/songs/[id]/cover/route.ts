import { connectDB } from "@/lib/db";
import { createPresignedDownloadUrl } from "@/lib/b2";
import { Song } from "@/models/Song";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  await connectDB();
  const song = await Song.findById(id).select("coverKey").lean();
  if (!song?.coverKey) {
    return NextResponse.json({ error: "Cover art not found." }, { status: 404 });
  }

  const downloadUrl = await createPresignedDownloadUrl(song.coverKey);
  return NextResponse.redirect(downloadUrl, 307);
}
