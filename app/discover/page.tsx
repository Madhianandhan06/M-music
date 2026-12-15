"use client";

import { useEffect, useState } from "react";
import { fetchSongs } from "@/lib/api";
import { Song } from "@/types/song";
import SongCard from "@/components/SongCard";

export default function DiscoverPage() {
  const [songs, setSongs] = useState<Song[]>([]);
  useEffect(() => { fetchSongs(new URLSearchParams({ sort: "popular" })).then((data) => setSongs(data.songs)); }, []);
  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 pb-10 pt-6 sm:px-6 md:px-8 lg:px-10 lg:pt-8">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">Explore</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Discover</h1>
      <p className="mt-2 text-sm text-zinc-500">Explore your collection by popularity.</p>
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-5">
        {songs.map((song) => <SongCard key={song._id} song={song} queue={songs} horizontal />)}
      </div>
    </div>
  );
}
