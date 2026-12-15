"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Disc3, Library, Play, Search, Sparkles, Upload } from "lucide-react";
import { fetchSongs } from "@/lib/api";
import { Song } from "@/types/song";
import SongCard from "@/components/SongCard";
import SongTable from "@/components/SongTable";
import { usePlayer } from "@/components/PlayerProvider";

export default function HomePage() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const player = usePlayer();

  useEffect(() => {
    fetchSongs()
      .then((data) => setSongs(data.songs))
      .catch((reason) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-[1560px] px-5 py-7 md:px-8 lg:px-10">
      <header className="flex items-center justify-between">
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">Your private collection</p><h1 className="mt-2 text-3xl font-bold tracking-[-0.035em] md:text-[44px]">Good evening</h1></div>
        <a href="/library" className="hidden items-center gap-2 rounded-full bg-[#18181a] px-4 py-2.5 text-xs font-medium text-zinc-400 hover:bg-[#242426] hover:text-white md:flex"><Search size={15} /><span>Search in library</span></a>
      </header>
      {error && <p role="alert" className="mt-8 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>}
      {loading ? (
        <div className="mt-16 h-64 animate-pulse rounded-2xl bg-white/[0.03]" />
      ) : songs.length === 0 ? (
        <section className="mt-10 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#121214]">
          <div className="grid lg:grid-cols-[1.15fr_.85fr]">
            <div className="p-7 md:p-10">
              <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-accent/10 text-accent"><Library size={22} /></div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">Start your collection</p>
              <h2 className="mt-3 max-w-lg text-3xl font-bold tracking-tight md:text-4xl">Your music deserves a home.</h2>
              <p className="mt-4 max-w-lg text-sm leading-6 text-zinc-400">Upload your first track to build a private streaming library that stays available across devices and deployments.</p>
              <a href="/admin" className="mt-7 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-bold text-black hover:bg-[#32e66e]"><Upload size={16} />Upload your first song <ArrowRight size={15} /></a>
            </div>
            <div className="relative hidden min-h-72 overflow-hidden border-l border-white/[0.06] bg-gradient-to-br from-[#183b28] via-[#131716] to-[#0d0d0f] lg:block">
              <div className="absolute -right-12 top-10 h-64 w-64 rotate-12 rounded-3xl border border-white/[0.08] bg-black/20 shadow-2xl" />
              <div className="absolute right-16 top-20 h-48 w-48 -rotate-6 rounded-2xl bg-gradient-to-br from-accent/80 to-emerald-950 shadow-[0_24px_80px_rgba(30,215,96,.16)]">
                <div className="grid h-full place-items-center"><Disc3 size={72} strokeWidth={1} className="text-black/60" /></div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="mt-9 overflow-hidden rounded-xl border border-white/[0.06] bg-gradient-to-br from-[#1d3728] via-[#15191a] to-[#111113] p-6 md:p-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-xl">
                <div className="mb-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent"><Sparkles size={14} />Curated for you</div>
                <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Your sound,<br />all in one place.</h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-zinc-400">A private collection built around the music you upload. Listen without interruptions, wherever you go.</p>
              </div>
              <button onClick={() => player.playSong(songs[0], songs)} className="flex w-fit items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-black shadow-[0_8px_28px_rgba(30,215,96,.18)] hover:scale-[1.02] hover:bg-[#32e66e]"><Play size={17} fill="currentColor" />Play collection</button>
            </div>
          </section>
          <section className="mt-10">
            <div className="mb-5 flex items-end justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600">Made for you</p><h2 className="mt-1 text-xl font-bold tracking-tight">Recently added</h2></div><a href="/library" className="text-xs font-semibold text-zinc-500 hover:text-white">Show all</a></div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{songs.slice(0, 5).map((song) => <SongCard key={song._id} song={song} queue={songs} />)}</div>
          </section>
          <section className="mt-12">
            <h2 className="mb-4 text-xl font-bold tracking-tight">All songs</h2>
            <SongTable songs={songs} />
          </section>
        </>
      )}
    </div>
  );
}
