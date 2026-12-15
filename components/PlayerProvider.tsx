"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Song } from "@/types/song";

type RepeatMode = "off" | "all" | "one";

type PlayerContextValue = {
  queue: Song[];
  current?: Song;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  shuffle: boolean;
  repeat: RepeatMode;
  favoriteIds: string[];
  recentlyPlayed: Song[];
  playSong: (song: Song, queue?: Song[]) => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  next: () => void;
  previous: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  removeFromQueue: (id: string) => void;
  toggleFavorite: (id: string) => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [queue, setQueue] = useState<Song[]>([]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>([]);
  const current = queue[index];

  useEffect(() => {
    try {
      setFavoriteIds(JSON.parse(localStorage.getItem("m-music-favorites") ?? "[]"));
      setRecentlyPlayed(JSON.parse(localStorage.getItem("m-music-recent") ?? "[]"));
    } catch {
      localStorage.removeItem("m-music-favorites");
      localStorage.removeItem("m-music-recent");
    }
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.volume = volume;
    audioRef.current = audio;
    const onTime = () => setCurrentTime(audio.currentTime);
    const onDuration = () => setDuration(audio.duration || 0);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      if (repeat === "one") {
        audio.currentTime = 0;
        void audio.play();
      } else if (repeat === "all" || index < queue.length - 1) {
        setIndex((value) => (shuffle ? Math.floor(Math.random() * queue.length) : (value + 1) % queue.length));
      }
    };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("durationchange", onDuration);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("durationchange", onDuration);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
    };
  }, [index, queue.length, repeat, shuffle]);

  useEffect(() => {
    if (!current || !audioRef.current) return;
    const audio = audioRef.current;
    if (audio.src !== current.playbackUrl) {
      audio.src = current.playbackUrl;
      audio.load();
      void audio.play().catch(() => setIsPlaying(false));
      void fetch(`/api/songs/${current._id}/play`, { method: "POST" });
    }
  }, [current]);

  const playSong = (song: Song, nextQueue = queue) => {
    const next = nextQueue.length ? nextQueue : [song];
    setQueue(next);
    setIndex(Math.max(0, next.findIndex((item) => item._id === song._id)));
    setRecentlyPlayed((items) => {
      const updated = [song, ...items.filter((item) => item._id !== song._id)].slice(0, 50);
      localStorage.setItem("m-music-recent", JSON.stringify(updated));
      return updated;
    });
  };

  const next = () => {
    if (!queue.length) return;
    setIndex((value) =>
      shuffle ? Math.floor(Math.random() * queue.length) : (value + 1) % queue.length,
    );
  };
  const previous = () => {
    if (!queue.length) return;
    setIndex((value) =>
      shuffle ? Math.floor(Math.random() * queue.length) : (value - 1 + queue.length) % queue.length,
    );
  };
  const seek = (time: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };
  const setPlayerVolume = (value: number) => {
    setVolume(value);
    if (audioRef.current) audioRef.current.volume = value;
  };
  const togglePlay = () => {
    if (!audioRef.current || !current) return;
    if (audioRef.current.paused) void audioRef.current.play().catch(() => setIsPlaying(false));
    else audioRef.current.pause();
  };
  const removeFromQueue = (id: string) => {
    setQueue((items) => {
      const nextItems = items.filter((item) => item._id !== id);
      if (index >= nextItems.length) setIndex(Math.max(0, nextItems.length - 1));
      return nextItems;
    });
  };
  const toggleFavorite = (id: string) => {
    setFavoriteIds((items) => {
      const updated = items.includes(id) ? items.filter((item) => item !== id) : [...items, id];
      localStorage.setItem("m-music-favorites", JSON.stringify(updated));
      return updated;
    });
  };

  const value = useMemo(
    () => ({
      queue,
      current,
      isPlaying,
      currentTime,
      duration,
      volume,
      shuffle,
      repeat,
      favoriteIds,
      recentlyPlayed,
      playSong,
      togglePlay,
      seek,
      setVolume: setPlayerVolume,
      next,
      previous,
      toggleShuffle: () => setShuffle((value) => !value),
      cycleRepeat: () =>
        setRepeat((value) => (value === "off" ? "all" : value === "all" ? "one" : "off")),
      removeFromQueue,
      toggleFavorite,
    }),
    [queue, current, isPlaying, currentTime, duration, volume, shuffle, repeat, favoriteIds, recentlyPlayed, index],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) throw new Error("usePlayer must be used within PlayerProvider.");
  return context;
}
