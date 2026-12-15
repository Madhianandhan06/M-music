"use client";

import { usePlayer } from "@/components/PlayerProvider";
import SongTable from "@/components/SongTable";

export default function RecentPage() {
  const player = usePlayer();
  return <div className="mx-auto max-w-[1500px] px-5 py-10 md:px-8"><h1 className="text-4xl font-bold">Recently Played</h1><p className="mt-2 text-sm text-zinc-500">Your latest listening history</p>{player.recentlyPlayed.length ? <div className="mt-8"><SongTable songs={player.recentlyPlayed} /></div> : <p className="mt-16 text-center text-zinc-500">Songs you play will appear here.</p>}</div>;
}
