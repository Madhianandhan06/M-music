import { Song } from "@/types/song";

export async function fetchSongs(params?: URLSearchParams) {
  const query = params?.toString();
  const response = await fetch(`/api/songs${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not load the music library.");
  return (await response.json()) as { songs: Song[] };
}
