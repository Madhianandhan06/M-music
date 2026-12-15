"use client";

import {
  Disc3,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useState } from "react";
import { usePlayer } from "./PlayerProvider";

function formatTime(value: number) {
  if (!Number.isFinite(value)) return "0:00";
  const minutes = Math.floor(value / 60);
  return `${minutes}:${Math.floor(value % 60).toString().padStart(2, "0")}`;
}

export default function MusicPlayer() {
  const player = usePlayer();
  const [showQueue, setShowQueue] = useState(false);
  const song = player.current;

  if (!song) {
    return (
      <div className="fixed inset-x-0 bottom-14 z-50 h-[72px] border-t border-white/[0.08] bg-[#0b0b0c]/95 backdrop-blur-2xl md:h-[84px] lg:bottom-0">
        <div className="grid h-full w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 md:grid-cols-[minmax(200px,1fr)_minmax(280px,1.5fr)_minmax(180px,1fr)] md:gap-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-white/[0.06] bg-white/[0.04] text-zinc-500 md:h-12 md:w-12">
              <Disc3 size={20} strokeWidth={1.6} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-zinc-300">Select a track to begin</p>
              <p className="truncate text-[11px] text-zinc-500">Pick any song from your library</p>
            </div>
          </div>

          <div className="hidden flex-col items-center gap-1.5 md:flex">
            <div className="flex items-center gap-4 text-zinc-600">
              <button type="button" disabled aria-label="Shuffle" className="cursor-not-allowed opacity-50">
                <Shuffle size={17} />
              </button>
              <button type="button" disabled aria-label="Previous" className="cursor-not-allowed opacity-50">
                <SkipBack size={20} />
              </button>
              <button
                type="button"
                disabled
                aria-label="Play"
                className="cursor-not-allowed rounded-full bg-white/15 p-2.5 text-zinc-500"
              >
                <Play size={18} fill="currentColor" />
              </button>
              <button type="button" disabled aria-label="Next" className="cursor-not-allowed opacity-50">
                <SkipForward size={20} />
              </button>
              <button type="button" disabled aria-label="Repeat" className="cursor-not-allowed opacity-50">
                <Repeat size={17} />
              </button>
            </div>
            <div className="flex w-full max-w-md items-center gap-2 text-[10px] tabular-nums text-zinc-600">
              <span>0:00</span>
              <div className="h-1 flex-1 rounded-full bg-white/[0.08]" />
              <span>0:00</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 text-zinc-600">
            <button type="button" disabled aria-label="Queue" className="hidden cursor-not-allowed opacity-50 md:block">
              <ListMusic size={19} />
            </button>
            <button type="button" disabled aria-label="Volume" className="hidden cursor-not-allowed opacity-50 md:block">
              <Volume2 size={19} />
            </button>
            <div className="hidden h-1 w-20 rounded-full bg-white/[0.08] md:block lg:w-24" />
            <button
              type="button"
              disabled
              aria-label="Play"
              className="grid h-10 w-10 cursor-not-allowed place-items-center rounded-full bg-white/10 text-zinc-500 md:hidden"
            >
              <Play size={17} fill="currentColor" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalDuration = player.duration || song.duration || 1;
  const progressPercent = Math.min(100, Math.max(0, (player.currentTime / totalDuration) * 100));

  return (
    <>
      <div className="fixed inset-x-0 bottom-14 z-50 h-[72px] border-t border-white/[0.08] bg-[#0b0b0c]/95 backdrop-blur-2xl md:h-[84px] lg:bottom-0">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-white/[0.06] md:hidden">
          <div className="h-full bg-accent transition-[width] duration-150" style={{ width: `${progressPercent}%` }} />
        </div>

        <div className="grid h-full w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 md:grid-cols-[minmax(200px,1fr)_minmax(280px,1.5fr)_minmax(180px,1fr)] md:gap-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {song.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={song.coverUrl} alt="" className="h-11 w-11 shrink-0 rounded-md object-cover shadow-lg md:h-12 md:w-12" />
            ) : (
              <div className="h-11 w-11 shrink-0 rounded-md bg-gradient-to-br from-accent to-emerald-900 md:h-12 md:w-12" />
            )}
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold">{song.title}</p>
              <p className="truncate text-[11px] text-zinc-500">{song.artist}</p>
            </div>
          </div>

          <div className="hidden flex-col items-center gap-1.5 md:flex">
            <div className="flex items-center gap-4">
              <button type="button" aria-label="Shuffle" onClick={player.toggleShuffle} className={player.shuffle ? "text-accent" : "text-zinc-500 hover:text-white"}>
                <Shuffle size={17} />
              </button>
              <button type="button" aria-label="Previous" onClick={player.previous} className="text-zinc-300 hover:text-white">
                <SkipBack size={20} />
              </button>
              <button type="button" aria-label={player.isPlaying ? "Pause" : "Play"} onClick={player.togglePlay} className="rounded-full bg-white p-2.5 text-black hover:scale-105">
                {player.isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
              </button>
              <button type="button" aria-label="Next" onClick={player.next} className="text-zinc-300 hover:text-white">
                <SkipForward size={20} />
              </button>
              <button type="button" aria-label="Repeat" onClick={player.cycleRepeat} className={player.repeat !== "off" ? "text-accent" : "text-zinc-500 hover:text-white"}>
                {player.repeat === "one" ? <Repeat1 size={17} /> : <Repeat size={17} />}
              </button>
            </div>
            <div className="flex w-full max-w-md items-center gap-2 text-[10px] tabular-nums text-zinc-400">
              <span>{formatTime(player.currentTime)}</span>
              <input
                aria-label="Seek"
                type="range"
                min={0}
                max={totalDuration}
                step={0.1}
                value={player.currentTime}
                onChange={(event) => player.seek(Number(event.target.value))}
                className="min-w-0 flex-1 accent-lime-300"
              />
              <span>{formatTime(player.duration || song.duration)}</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 sm:gap-3">
            <button
              type="button"
              aria-label="Queue"
              onClick={() => setShowQueue((open) => !open)}
              className={`p-1 ${showQueue ? "text-accent" : "text-zinc-500 hover:text-white"}`}
            >
              <ListMusic size={19} />
            </button>
            <button
              type="button"
              aria-label={player.volume ? "Mute" : "Unmute"}
              onClick={() => player.setVolume(player.volume ? 0 : 0.8)}
              className="p-1 text-zinc-300 hover:text-white"
            >
              {player.volume ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
            <input
              aria-label="Volume"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={player.volume}
              onChange={(event) => player.setVolume(Number(event.target.value))}
              className="hidden w-20 md:block lg:w-24"
            />
            <button
              type="button"
              aria-label={player.isPlaying ? "Pause" : "Play"}
              onClick={player.togglePlay}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-black md:hidden"
            >
              {player.isPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
            </button>
          </div>
        </div>
      </div>

      {showQueue && (
        <aside className="fixed bottom-[136px] right-3 z-[65] w-[calc(100%-1.5rem)] max-w-80 rounded-xl border border-white/[0.08] bg-[#18181a] p-4 shadow-2xl md:bottom-[148px] md:right-4 lg:bottom-[92px]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Queue</h2>
            <button type="button" aria-label="Close queue" onClick={() => setShowQueue(false)} className="text-zinc-400 hover:text-white">
              <X size={18} />
            </button>
          </div>
          <div className="max-h-[min(20rem,45dvh)] space-y-1.5 overflow-y-auto">
            {player.queue.map((item) => (
              <div key={item._id} className={`flex items-center gap-3 rounded-lg p-2 hover:bg-white/5 ${item._id === song._id ? "bg-white/[0.06]" : ""}`}>
                <button type="button" onClick={() => player.playSong(item, player.queue)} className="min-w-0 flex-1 text-left">
                  <p className={`truncate text-sm ${item._id === song._id ? "font-medium text-accent" : ""}`}>{item.title}</p>
                  <p className="truncate text-xs text-zinc-500">{item.artist}</p>
                </button>
                <button type="button" aria-label={`Remove ${item.title}`} onClick={() => player.removeFromQueue(item._id)} className="text-zinc-500 hover:text-white">
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </aside>
      )}
    </>
  );
}
