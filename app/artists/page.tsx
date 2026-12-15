"use client";

import { useEffect, useState } from "react";
import { fetchSongs } from "@/lib/api";
import { Song } from "@/types/song";

export default function ArtistsPage() {
  const [songs, setSongs] = useState<Song[]>([]);
  useEffect(() => { fetchSongs().then((data) => setSongs(data.songs)); }, []);
  const artists = [...new Set(songs.map((song) => song.artist))];
  return <div className="mx-auto max-w-[1500px] px-5 py-10 md:px-8"><h1 className="text-4xl font-bold">Artists</h1><div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{artists.map((artist) => <div key={artist} className="rounded-xl border border-white/[0.06] bg-card p-5"><div className="mb-4 h-24 rounded-lg bg-gradient-to-br from-zinc-700 to-zinc-950" /><h2 className="font-semibold">{artist}</h2><p className="text-sm text-zinc-500">{songs.filter((song) => song.artist === artist).length} tracks</p></div>)}</div></div>;
}
