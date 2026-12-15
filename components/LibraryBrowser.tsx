"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, FilterX, Search, SlidersHorizontal, X } from "lucide-react";
import { fetchSongs } from "@/lib/api";
import { Song } from "@/types/song";
import SongTable from "@/components/SongTable";

type DurationFilter = "all" | "short" | "medium" | "long";
type SortFilter = "recent" | "title" | "artist" | "popular";

function Dropdown({
  label,
  value,
  onChange,
  options,
  emptyLabel,
  buttonClassName = "h-10 rounded-lg",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  emptyLabel?: string;
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const allOptions = emptyLabel ? [{ value: "", label: emptyLabel }, ...options] : options;
  const activeOption = allOptions.find((option) => option.value === value) ?? allOptions[0];

  return (
    <div ref={rootRef} className="relative min-w-0">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`flex w-full min-w-0 items-center justify-between gap-2 border bg-[#18181a] px-3.5 text-left text-sm text-zinc-200 transition hover:bg-[#242426] ${
          open ? "border-accent/50 bg-[#202024]" : "border-white/[0.08]"
        } ${buttonClassName}`}
      >
        <span className="min-w-0 flex-1 truncate">{activeOption?.label ?? ""}</span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-zinc-400 transition-transform duration-150 ${open ? "rotate-180 text-accent" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-60 overflow-y-auto rounded-xl border border-white/[0.1] bg-[#1a1a1d] p-1 shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
        >
          {allOptions.map((option) => {
            const selected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                  selected
                    ? "bg-accent/15 font-medium text-accent"
                    : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {selected && <Check size={14} className="shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function LibraryBrowser({
  initialQuery = "",
  heading = "My Library",
  description,
}: {
  initialQuery?: string;
  heading?: string;
  description?: string;
}) {
  const [songs, setSongs] = useState<Song[]>([]);
  const [query, setQuery] = useState(initialQuery);
  const [album, setAlbum] = useState("");
  const [artist, setArtist] = useState("");
  const [genre, setGenre] = useState("");
  const [duration, setDuration] = useState<DurationFilter>("all");
  const [sort, setSort] = useState<SortFilter>("recent");
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSongs()
      .then((data) => setSongs(data.songs))
      .catch((reason) => setError(reason.message));
  }, []);

  const albums = useMemo(() => [...new Set(songs.map((song) => song.album))].sort(), [songs]);
  const artists = useMemo(() => [...new Set(songs.map((song) => song.artist))].sort(), [songs]);
  const genres = useMemo(() => [...new Set(songs.map((song) => song.genre))].sort(), [songs]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const matches = songs.filter((song) => {
      const matchesQuery =
        !normalizedQuery ||
        `${song.title} ${song.artist} ${song.album} ${song.genre}`
          .toLowerCase()
          .includes(normalizedQuery);
      const matchesDuration =
        duration === "all" ||
        (duration === "short" && song.duration < 180) ||
        (duration === "medium" && song.duration >= 180 && song.duration < 360) ||
        (duration === "long" && song.duration >= 360);
      return (
        matchesQuery &&
        (!album || song.album === album) &&
        (!artist || song.artist === artist) &&
        (!genre || song.genre === genre) &&
        matchesDuration
      );
    });

    return [...matches].sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "artist") return a.artist.localeCompare(b.artist);
      if (sort === "popular") return b.plays - a.plays;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [songs, query, album, artist, genre, duration, sort]);

  const activeFilterCount = [album, artist, genre, duration !== "all"].filter(Boolean).length;
  const clearFilters = () => {
    setAlbum("");
    setArtist("");
    setGenre("");
    setDuration("all");
  };

  return (
    <div className="mx-auto max-w-[1560px] px-5 py-8 md:px-8 lg:px-10">
      <header>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
          {heading === "Search" ? "Find your sound" : "Your collection"}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.035em] md:text-[44px]">{heading}</h1>
        <p className="mt-2 text-sm text-zinc-500">
          {description ?? `${songs.length} tracks stored in your private library`}
        </p>
      </header>

      <div className="mt-7">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
          <label className="flex h-11 w-full shrink-0 items-center gap-3 rounded-xl border border-white/[0.08] bg-[#18181a] px-3.5 transition focus-within:border-accent/50 focus-within:bg-[#1f1f23] md:w-auto md:min-w-0 md:flex-1">
            <Search size={17} className="shrink-0 text-zinc-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search songs, artists, albums, genres..."
              className="min-w-0 flex-1 bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => setQuery("")}
                className="shrink-0 rounded-full p-1 text-zinc-500 hover:bg-white/[0.08] hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </label>
          <div className="flex items-center gap-2.5 md:shrink-0">
            <button
              type="button"
              onClick={() => setShowFilters((value) => !value)}
              className={`flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium whitespace-nowrap transition ${
                showFilters || activeFilterCount
                  ? "border-accent/40 bg-accent/15 text-accent"
                  : "border-white/[0.08] bg-[#18181a] text-zinc-200 hover:bg-[#242426]"
              }`}
            >
              <SlidersHorizontal size={16} className="shrink-0" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-black">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <div className="min-w-0 flex-1 md:w-44 md:flex-none">
              <Dropdown
                label="Sort songs"
                value={sort}
                onChange={(value) => setSort(value as SortFilter)}
                buttonClassName="h-11 rounded-xl font-medium"
                options={[
                  { value: "recent", label: "Recently added" },
                  { value: "popular", label: "Most played" },
                  { value: "title", label: "Title A-Z" },
                  { value: "artist", label: "Artist A-Z" },
                ]}
              />
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="mt-3 grid grid-cols-1 gap-2.5 rounded-xl border border-white/[0.07] bg-[#131315] p-3 sm:grid-cols-2 lg:grid-cols-4">
            <Dropdown
              label="Filter by artist"
              value={artist}
              onChange={setArtist}
              emptyLabel="All artists"
              options={artists.map((value) => ({ value, label: value }))}
            />
            <Dropdown
              label="Filter by album"
              value={album}
              onChange={setAlbum}
              emptyLabel="All albums"
              options={albums.map((value) => ({ value, label: value }))}
            />
            <Dropdown
              label="Filter by genre"
              value={genre}
              onChange={setGenre}
              emptyLabel="All genres"
              options={genres.map((value) => ({ value, label: value }))}
            />
            <Dropdown
              label="Filter by duration"
              value={duration}
              onChange={(value) => setDuration(value as DurationFilter)}
              options={[
                { value: "all", label: "Any duration" },
                { value: "short", label: "Under 3 minutes" },
                { value: "medium", label: "3–6 minutes" },
                { value: "long", label: "Over 6 minutes" },
              ]}
            />
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <p className="text-xs text-zinc-500">{filtered.length} {filtered.length === 1 ? "track" : "tracks"}</p>
        {(query || activeFilterCount > 0) && (
          <button onClick={() => { setQuery(""); clearFilters(); }} className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-white">
            <FilterX size={14} />Clear search
          </button>
        )}
      </div>

      {error && <p role="alert" className="mt-6 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>}
      <div className="mt-4">
        {filtered.length > 0 ? (
          <SongTable songs={filtered} />
        ) : (
          <div className="rounded-xl border border-dashed border-white/[0.08] py-20 text-center">
            <p className="font-medium text-zinc-300">No tracks match these filters</p>
            <p className="mt-2 text-sm text-zinc-600">Try clearing a filter or searching for something else.</p>
          </div>
        )}
      </div>
    </div>
  );
}
