import { isAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { deleteB2Object } from "@/lib/b2";
import { Song } from "@/models/Song";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await request.json();
  const updates = {
    title: body.title,
    artist: body.artist,
    album: body.album,
    genre: body.genre,
  };
  await connectDB();
  const song = await Song.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });
  if (!song) return NextResponse.json({ error: "Song not found." }, { status: 404 });
  return NextResponse.json({ song });
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const { id } = await context.params;
  await connectDB();
  const song = await Song.findById(id);
  if (!song) return NextResponse.json({ error: "Song not found." }, { status: 404 });
  await deleteB2Object(song.audioKey);
  if (song.coverKey) await deleteB2Object(song.coverKey);
  await song.deleteOne();
  return NextResponse.json({ ok: true });
}
