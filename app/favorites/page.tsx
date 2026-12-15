"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { usePlayer } from "@/components/PlayerProvider";
import SongTable from "@/components/SongTable";
import { fetchSongs } from "@/lib/api";
import { Song } from "@/types/song";

export default function FavoritesPage() {
  const player = usePlayer();
  const [songs, setSongs] = useState<Song[]>([]);
  useEffect(() => { fetchSongs().then((data) => setSongs(data.songs)); }, []);
  const favorites = songs.filter((song) => player.favoriteIds.includes(song._id));
  return <div className="mx-auto max-w-[1500px] px-5 py-10 md:px-8"><h1 className="text-4xl font-bold">Favorites</h1>{favorites.length ? <div className="mt-8"><SongTable songs={favorites} /></div> : <div className="mt-16 text-center text-zinc-500"><Heart className="mx-auto mb-4" /><p>Favorite songs will appear here.</p></div>}</div>;
}
