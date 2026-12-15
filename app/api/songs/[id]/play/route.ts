import { connectDB } from "@/lib/db";
import { Song } from "@/models/Song";
import { NextRequest, NextResponse } from "next/server";

export async function POST(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  await connectDB();
  const song = await Song.findByIdAndUpdate(id, { $inc: { plays: 1 } }, { new: true });
  if (!song) return NextResponse.json({ error: "Song not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
