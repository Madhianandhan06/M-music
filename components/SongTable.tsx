"use client";

import { Clock3, Heart, Pause, Play } from "lucide-react";
import { Song } from "@/types/song";
import { usePlayer } from "./PlayerProvider";

function formatDuration(value: number) {
  const minutes = Math.floor(value / 60);
  return `${minutes}:${Math.floor(value % 60).toString().padStart(2, "0")}`;
}

export default function SongTable({ songs }: { songs: Song[] }) {
  const player = usePlayer();
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full table-fixed text-left">
        <thead className="border-b border-white/[0.08] text-[10px] uppercase tracking-[0.12em] text-zinc-600">
          <tr>
            <th className="w-10 px-2 py-3 font-medium sm:w-12 sm:px-3">#</th>
            <th className="py-3 pr-3 font-medium">Title</th>
            <th className="hidden w-[26%] py-3 pr-3 font-medium sm:table-cell">Album</th>
            <th className="hidden w-[16%] py-3 pr-3 font-medium md:table-cell">Genre</th>
            <th className="w-14 py-3 text-right font-medium sm:w-16">
              <Clock3 size={14} className="ml-auto" />
            </th>
            <th className="w-10 px-2 py-3 sm:w-12 sm:px-3" />
          </tr>
        </thead>
        <tbody>
          {songs.map((song, index) => {
            const active = player.current?._id === song._id;
            const isFavorite = player.favoriteIds.includes(song._id);
            return (
              <tr key={song._id} className="group border-b border-white/[0.035] text-sm transition hover:bg-white/[0.045]">
                <td className="px-2 py-3 sm:px-3">
                  <button
                    type="button"
                    onClick={() => player.playSong(song, songs)}
                    aria-label={active && player.isPlaying ? "Pause" : "Play"}
                  >
                    <span className="group-hover:hidden">{index + 1}</span>
                    <span className="hidden group-hover:block">{active && player.isPlaying ? <Pause size={15} /> : <Play size={15} />}</span>
                  </button>
                </td>
                <td className="py-3 pr-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {song.coverUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={song.coverUrl} alt="" className="h-10 w-10 shrink-0 rounded object-cover" />
                    ) : (
                      <div className="h-10 w-10 shrink-0 rounded bg-zinc-800" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`truncate ${active ? "font-medium text-accent" : "font-medium"}`}>{song.title}</p>
                      <p className="truncate text-xs text-zinc-500">
                        <span className="sm:hidden">{song.artist} · {song.album}</span>
                        <span className="hidden sm:inline">{song.artist}</span>
                      </p>
                    </div>
                  </div>
                </td>
                <td className="hidden truncate py-3 pr-3 text-zinc-400 sm:table-cell">{song.album}</td>
                <td className="hidden truncate py-3 pr-3 text-zinc-400 md:table-cell">{song.genre}</td>
                <td className="py-3 text-right tabular-nums text-zinc-400">{formatDuration(song.duration)}</td>
                <td className="px-2 py-3 text-right text-zinc-500 sm:px-3">
                  <button
                    type="button"
                    aria-label={`${isFavorite ? "Remove" : "Add"} ${song.title} ${isFavorite ? "from" : "to"} favorites`}
                    onClick={() => player.toggleFavorite(song._id)}
                    className={isFavorite ? "text-accent" : "hover:text-white"}
                  >
                    <Heart size={16} fill={isFavorite ? "currentColor" : "none"} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
