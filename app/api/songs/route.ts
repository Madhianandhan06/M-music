import { connectDB } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { Song } from "@/models/Song";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  await connectDB();
  const { searchParams } = request.nextUrl;
  const query = searchParams.get("q")?.trim();
  const album = searchParams.get("album");
  const genre = searchParams.get("genre");
  const sort = searchParams.get("sort");
  const filter: Record<string, unknown> = {};
  if (query) filter.$text = { $search: query };
  if (album) filter.album = album;
  if (genre) filter.genre = genre;

  const songs = await Song.find(filter)
    .sort(sort === "popular" ? { plays: -1 } : { createdAt: -1 })
    .limit(200)
    .lean();
  return NextResponse.json({ songs });
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const body = await request.json();
  const required = ["title", "artist", "album", "genre", "audioKey", "mimeType"];
  if (required.some((field) => typeof body[field] !== "string" || !body[field].trim())) {
    return NextResponse.json({ error: "Missing required song metadata." }, { status: 400 });
  }
  if (!body.audioKey.startsWith("audio/")) {
    return NextResponse.json({ error: "Invalid storage key." }, { status: 400 });
  }
  if (!Number.isFinite(Number(body.duration)) || Number(body.duration) < 0) {
    return NextResponse.json({ error: "Invalid duration." }, { status: 400 });
  }
  await connectDB();
  const song = await Song.create({
    title: body.title.trim(),
    artist: body.artist.trim(),
    album: body.album.trim(),
    genre: body.genre.trim(),
    duration: Number(body.duration),
    audioKey: body.audioKey,
    coverKey: body.coverKey?.startsWith("cover/") ? body.coverKey : undefined,
    mimeType: body.mimeType,
    size: Number(body.size),
  });
  song.playbackUrl = `/api/songs/${song._id}/stream`;
  if (song.coverKey) song.coverUrl = `/api/songs/${song._id}/cover`;
  await song.save();
  return NextResponse.json({ song }, { status: 201 });
}
