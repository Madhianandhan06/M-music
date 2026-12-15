"use client";

import { useEffect, useState } from "react";
import { fetchSongs } from "@/lib/api";
import { Song } from "@/types/song";
import SongCard from "@/components/SongCard";

export default function AlbumsPage() {
  const [songs, setSongs] = useState<Song[]>([]);
  useEffect(() => { fetchSongs().then((data) => setSongs(data.songs)); }, []);
  const albums = [...new Map(songs.map((song) => [song.album, song])).values()];
  return <div className="mx-auto max-w-[1500px] px-5 py-10 md:px-8"><h1 className="text-4xl font-bold">Albums</h1><div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{albums.map((song) => <SongCard key={song.album} song={song} queue={songs.filter((item) => item.album === song.album)} />)}</div></div>;
}
