"use client";

import { Disc3, MoreHorizontal, Play } from "lucide-react";
import { Song } from "@/types/song";
import { usePlayer } from "./PlayerProvider";

export default function SongCard({
  song,
  queue,
  horizontal = false,
}: {
  song: Song;
  queue: Song[];
  horizontal?: boolean;
}) {
  const player = usePlayer();
  return (
    <article className={`group min-w-0 rounded-lg bg-[#18181a] p-3 transition duration-300 hover:bg-[#242426] ${horizontal ? "flex items-center gap-3 sm:block" : ""}`}>
      <button onClick={() => player.playSong(song, queue)} className={`relative block overflow-hidden rounded-md shadow-[0_8px_24px_rgba(0,0,0,.32)] ${horizontal ? "h-24 w-24 shrink-0 sm:h-auto sm:w-full" : "w-full"}`}>
        {song.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={song.coverUrl} alt={`${song.album} artwork`} className={`object-cover ${horizontal ? "h-full w-full sm:aspect-square sm:h-auto sm:w-full" : "aspect-square w-full"}`} />
        ) : (
          <div className={`bg-gradient-to-br from-[#263329] via-[#171918] to-[#0d0d0e] ${horizontal ? "h-full w-full sm:aspect-square sm:h-auto sm:w-full" : "aspect-square w-full"}`}>
            <span className="grid h-full place-items-center text-white/20"><Disc3 size={56} strokeWidth={1.2} /></span>
          </div>
        )}
        <span className="absolute bottom-3 right-3 grid h-12 w-12 translate-y-3 place-items-center rounded-full bg-accent text-black opacity-0 shadow-[0_8px_24px_rgba(0,0,0,.45)] transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <Play size={18} fill="currentColor" />
        </span>
      </button>
      <div className={`flex min-w-0 items-start justify-between gap-2 ${horizontal ? "flex-1 sm:mt-3" : "mt-3"}`}>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold tracking-tight">{song.title}</h3>
          <p className="mt-1 truncate text-xs leading-5 text-zinc-500">{song.artist} · {song.album}</p>
        </div>
        <button aria-label={`More options for ${song.title}`} className="text-zinc-500"><MoreHorizontal size={17} /></button>
      </div>
    </article>
  );
}
