"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseBlob } from "music-metadata";
import { CheckCircle2, Database, HardDrive, LogOut, Music, Pencil, Trash2, UploadCloud, X, XCircle } from "lucide-react";
import { fetchSongs } from "@/lib/api";
import { validateAudioFile, validateCoverFile } from "@/lib/validation";
import { Song } from "@/types/song";

type SongMetadata = { title: string; artist: string; album: string; genre: string };
const GENRES = [
  "Film Songs",
  "Devotional",
  "Folk",
  "Classical",
  "Melody",
  "Romance",
  "Dance",
  "Motivation",
  "Patriotic",
  "Comedy",
  "Instrumental",
  "Other",
] as const;
type UploadItem = {
  file: File;
  embeddedCover?: File;
  metadata: SongMetadata;
  duration: number;
  progress: number;
  status: "ready" | "uploading" | "success" | "error";
  message?: string;
};

function uploadDirectToB2(file: File, uploadUrl: string, onProgress: (value: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    });
    xhr.addEventListener("load", () => xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status}).`)));
    xhr.addEventListener("error", () => reject(new Error("Network error during upload.")));
    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.send(file);
  });
}

function uploadViaServer(file: File, key: string, onProgress: (value: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("file", file);
    formData.append("key", key);
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    });
    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
        return;
      }
      let message = `Server upload failed (${xhr.status}).`;
      try {
        message = JSON.parse(xhr.responseText).error || message;
      } catch {
        // Keep the HTTP status when the server did not return JSON.
      }
      reject(new Error(message));
    });
    xhr.addEventListener("error", () => reject(new Error("Network error during server upload.")));
    xhr.open("POST", "/api/upload/object");
    xhr.send(formData);
  });
}

async function uploadToB2(
  file: File,
  key: string,
  uploadUrl: string,
  onProgress: (value: number) => void,
) {
  try {
    await uploadDirectToB2(file, uploadUrl, onProgress);
  } catch {
    await uploadViaServer(file, key, onProgress);
  }
}

async function presign(kind: "audio" | "cover", file: File) {
  const response = await fetch("/api/upload/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, fileName: file.name, contentType: file.type, size: file.size }),
  });
  if (!response.ok) throw new Error((await response.json()).error || "Could not prepare upload.");
  return (await response.json()) as { key: string; uploadUrl: string };
}

export default function AdminPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [stats, setStats] = useState({ songs: 0, bytes: 0 });
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [corsMessage, setCorsMessage] = useState("");
  const [corsBusy, setCorsBusy] = useState(false);
  const [cover, setCover] = useState<File | null>(null);
  const [editingSong, setEditingSong] = useState<Song | null>(null);
  const [editMetadata, setEditMetadata] = useState({ title: "", artist: "", album: "", genre: "" });
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState("");

  async function load() {
    const [songData, statsResponse] = await Promise.all([fetchSongs(), fetch("/api/admin/stats")]);
    setSongs(songData.songs);
    if (statsResponse.ok) setStats(await statsResponse.json());
  }

  useEffect(() => {
    fetch("/api/admin/session")
      .then((response) => response.json())
      .then(async (data) => {
        if (!data.authenticated) router.replace("/login");
        else {
          setAuthorized(true);
          await load();
        }
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  async function onAudioFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    const items = await Promise.all(
      files.map(async (file) => {
        let parsed;
        try {
          parsed = await parseBlob(file);
        } catch {
          parsed = undefined;
        }
        const extractedGenre = parsed?.common.genre?.[0] || "";
        const genre = GENRES.includes(extractedGenre as (typeof GENRES)[number])
          ? extractedGenre
          : extractedGenre
            ? "Other"
            : "";
        const picture = parsed?.common.picture?.[0];
        const embeddedCover = picture
          ? new File(
              [new Uint8Array(picture.data).buffer],
              `embedded-cover-${file.name.replace(/\.[^.]+$/, "")}.${picture.format.split("/")[1] || "jpg"}`,
              { type: picture.format },
            )
          : undefined;
        return {
          file,
          embeddedCover,
          metadata: {
            title: parsed?.common.title || file.name.replace(/\.[^.]+$/, ""),
            artist: parsed?.common.artist || "",
            album: parsed?.common.album || "",
            genre,
          },
          duration: parsed?.format.duration ?? 0,
          progress: 0,
          status: "ready" as const,
        };
      }),
    );
    setUploads((current) => [...current, ...items]);
    event.target.value = "";
  }

  function updateUpload(index: number, field: keyof SongMetadata, value: string) {
    setUploads((items) =>
      items.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, metadata: { ...item.metadata, [field]: value } }
          : item,
      ),
    );
  }

  function removeUpload(index: number) {
    setUploads((items) => items.filter((_, itemIndex) => itemIndex !== index));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!uploads.length) {
      setMessage("Select at least one audio file.");
      return;
    }
    const incomplete = uploads.findIndex(({ metadata }) =>
      Object.values(metadata).some((value) => !value.trim()),
    );
    if (incomplete >= 0) {
      setMessage(`Complete the metadata for "${uploads[incomplete].file.name}".`);
      return;
    }
    setBusy(true);
    setMessage("");
    let sharedCoverKey: string | undefined;
    try {
      if (cover) {
        const coverError = validateCoverFile(cover);
        if (coverError) throw new Error(coverError);
        const coverUpload = await presign("cover", cover);
        await uploadToB2(cover, coverUpload.key, coverUpload.uploadUrl, () => undefined);
        sharedCoverKey = coverUpload.key;
      }
    } catch (error) {
      setUploads((items) =>
        items.map((item) => ({
          ...item,
          status: "error",
          message: error instanceof Error ? error.message : "Cover upload failed.",
        })),
      );
      setBusy(false);
      return;
    }

    const uploadOne = async (item: UploadItem, index: number) => {
      const validationError = validateAudioFile(item.file);
      if (validationError) {
        setUploads((items) => items.map((current, i) => i === index ? { ...current, status: "error", message: validationError } : current));
        return;
      }
      setUploads((items) => items.map((current, i) => i === index ? { ...current, status: "uploading" } : current));
      try {
        let coverKey = sharedCoverKey;
        if (!coverKey && item.embeddedCover) {
          const coverError = validateCoverFile(item.embeddedCover);
          if (coverError) throw new Error(coverError);
          const coverUpload = await presign("cover", item.embeddedCover);
          await uploadToB2(
            item.embeddedCover,
            coverUpload.key,
            coverUpload.uploadUrl,
            () => undefined,
          );
          coverKey = coverUpload.key;
        }
        const audioUpload = await presign("audio", item.file);
        await uploadToB2(item.file, audioUpload.key, audioUpload.uploadUrl, (progress) =>
          setUploads((items) => items.map((current, i) => i === index ? { ...current, progress } : current)),
        );
        const response = await fetch("/api/songs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...item.metadata,
            duration: item.duration,
            audioKey: audioUpload.key,
            coverKey,
            mimeType: item.file.type || "application/octet-stream",
            size: item.file.size,
          }),
        });
        if (!response.ok) throw new Error((await response.json()).error || "Could not save song metadata.");
        setUploads((items) => items.map((current, i) => i === index ? { ...current, progress: 100, status: "success" } : current));
      } catch (error) {
        setUploads((items) => items.map((current, i) => i === index ? { ...current, status: "error", message: error instanceof Error ? error.message : "Upload failed." } : current));
      }
    };

    const concurrency = 3;
    for (let start = 0; start < uploads.length; start += concurrency) {
      await Promise.all(
        uploads.slice(start, start + concurrency).map((item, offset) =>
          uploadOne(item, start + offset),
        ),
      );
    }
    setBusy(false);
    await load();
    setCover(null);
    setUploads((items) => items.filter((item) => item.status !== "success"));
  }

  async function removeSong(song: Song) {
    if (!window.confirm(`Delete "${song.title}" and its cloud objects?`)) return;
    const response = await fetch(`/api/songs/${song._id}`, { method: "DELETE" });
    if (!response.ok) {
      setMessage("Could not delete this song.");
      return;
    }
    await load();
  }

  async function editSong(song: Song) {
    setEditingSong(song);
    setEditMetadata({
      title: song.title,
      artist: song.artist,
      album: song.album,
      genre: song.genre,
    });
    setEditError("");
  }

  async function saveSongEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingSong) return;
    if (Object.values(editMetadata).some((value) => !value.trim())) {
      setEditError("All fields are required.");
      return;
    }
    setEditBusy(true);
    setEditError("");
    try {
      const response = await fetch(`/api/songs/${editingSong._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editMetadata.title.trim(),
          artist: editMetadata.artist.trim(),
          album: editMetadata.album.trim(),
          genre: editMetadata.genre,
        }),
      });
      if (!response.ok) throw new Error((await response.json()).error || "Could not update song.");
      await load();
      setEditingSong(null);
    } catch (error) {
      setEditError(error instanceof Error ? error.message : "Could not update song.");
    } finally {
      setEditBusy(false);
    }
  }

  async function configureCors() {
    setCorsBusy(true);
    setCorsMessage("");
    try {
      const response = await fetch("/api/admin/storage-cors", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not configure B2 CORS.");
      setCorsMessage("B2 upload and playback access is configured.");
    } catch (error) {
      setCorsMessage(error instanceof Error ? error.message : "Could not configure B2 CORS.");
    } finally {
      setCorsBusy(false);
    }
  }

  if (authorized === null) return <div className="grid min-h-[calc(100dvh-14rem)] place-items-center text-zinc-500 lg:min-h-[calc(100dvh-11rem)]">Checking access...</div>;
  if (!authorized) return null;

  return (
    <div className="relative z-10 mx-auto w-full max-w-[1500px] px-4 pb-10 pt-5 sm:px-6 md:px-8 lg:px-10 lg:pt-8">
      <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-accent">Administration</p><h1 className="mt-2 text-4xl font-bold">Music dashboard</h1></div><div className="flex items-center gap-2"><Link href="/" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-300 hover:bg-white/5">Music app</Link><button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); router.push("/login"); }} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:bg-white/5"><LogOut size={17} />Sign out</button></div></header>
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/[0.06] bg-card p-5"><Music className="text-accent" /><p className="mt-5 text-3xl font-bold">{stats.songs}</p><p className="text-sm text-zinc-500">Songs uploaded</p></div>
        <div className="rounded-xl border border-white/[0.06] bg-card p-5"><HardDrive className="text-accent" /><p className="mt-5 text-3xl font-bold">{(stats.bytes / 1024 / 1024).toFixed(1)} MB</p><p className="text-sm text-zinc-500">Storage used</p></div>
        <div className="rounded-xl border border-white/[0.06] bg-card p-5"><Database className="text-accent" /><p className="mt-5 text-3xl font-bold">B2</p><p className="text-sm text-zinc-500">Primary storage</p></div>
      </section>
      <section className="mt-4 flex flex-col gap-3 rounded-xl border border-white/[0.06] bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold">B2 browser access</h2>
          <p className="mt-1 text-xs text-zinc-500">Allow this app to upload and stream files from the private bucket.</p>
          {corsMessage && <p className={`mt-2 text-xs ${corsMessage.includes("configured") ? "text-accent" : "text-red-300"}`}>{corsMessage}</p>}
        </div>
        <button onClick={configureCors} disabled={corsBusy} className="rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/5 disabled:opacity-50">
          {corsBusy ? "Configuring..." : "Configure B2 CORS"}
        </button>
      </section>
      <section className="mt-8 rounded-2xl border border-white/[0.06] bg-card p-5 md:p-7">
        <h2 className="text-xl font-bold">Upload music</h2>
        <p className="mt-1 text-sm text-zinc-500">Files are uploaded directly to Backblaze B2.</p>
        <form onSubmit={submit} className="mt-6 space-y-5">
          <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-black/20 text-center hover:border-accent"><UploadCloud className="mb-2 text-accent" /><span className="text-sm font-medium">Choose multiple audio files</span><span className="mt-1 text-xs text-zinc-500">MP3, WAV, FLAC, AAC or M4A · 250 MB max each</span><input name="audio" type="file" accept=".mp3,.wav,.flac,.aac,.m4a,audio/*" multiple onChange={onAudioFiles} className="sr-only" /></label>
          <label className="block text-sm font-medium">Shared album artwork <span className="font-normal text-zinc-500">(optional, applied to every selected track)</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setCover(event.target.files?.[0] ?? null)} className="mt-2 block w-full text-sm text-zinc-400 file:mr-4 file:rounded-lg file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white" /></label>
          {uploads.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between"><h3 className="text-sm font-semibold">{uploads.length} tracks ready</h3><button type="button" onClick={() => setUploads([])} disabled={busy} className="text-xs text-zinc-500 hover:text-white">Clear queue</button></div>
              {uploads.map((item, index) => (
                <div key={`${item.file.name}-${index}`} className="rounded-xl border border-white/[0.07] bg-black/20 p-4">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2"><p className="truncate text-sm font-medium">{item.file.name}</p>{item.status === "success" && <CheckCircle2 size={15} className="text-accent" />}{item.status === "error" && <XCircle size={15} className="text-red-400" />}</div>
                      <p className="mt-1 text-[11px] text-zinc-600">{(item.file.size / 1024 / 1024).toFixed(1)} MB · {item.duration ? `${Math.floor(item.duration / 60)}:${Math.floor(item.duration % 60).toString().padStart(2, "0")}` : "duration unknown"}{item.embeddedCover ? " · embedded artwork found" : ""}</p>
                    </div>
                    {item.status === "ready" && <button type="button" aria-label={`Remove ${item.file.name}`} onClick={() => removeUpload(index)}><XCircle size={17} className="text-zinc-600 hover:text-white" /></button>}
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {(["title", "artist", "album"] as const).map((field) => (
                      <label key={field} className="text-[11px] font-medium capitalize text-zinc-500">{field}<input value={item.metadata[field]} disabled={busy} onChange={(event) => updateUpload(index, field, event.target.value)} required className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-black/30 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-accent disabled:opacity-60" /></label>
                    ))}
                    <label className="text-[11px] font-medium text-zinc-500">Genre
                      <select
                        value={GENRES.includes(item.metadata.genre as (typeof GENRES)[number]) ? item.metadata.genre : "Other"}
                        disabled={busy}
                        onChange={(event) => updateUpload(index, "genre", event.target.value)}
                        required
                        className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-black/30 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-accent disabled:opacity-60"
                      >
                        <option value="" disabled>Select a genre</option>
                        {GENRES.map((genre) => <option key={genre} value={genre}>{genre}</option>)}
                      </select>
                    </label>
                  </div>
                  {item.status !== "ready" && <div className="mt-3"><div className="mb-1 flex justify-between text-[11px]"><span className={item.status === "error" ? "text-red-300" : item.status === "success" ? "text-accent" : "text-zinc-500"}>{item.status === "error" ? item.message : item.status === "success" ? "Uploaded" : "Uploading..."}</span><span className="text-zinc-500">{item.progress}%</span></div><div className="h-1 rounded-full bg-white/[0.08]"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${item.progress}%` }} /></div></div>}
                </div>
              ))}
            </div>
          )}
          <button disabled={busy || !uploads.length} className="w-full rounded-lg bg-accent py-3 font-semibold text-black disabled:opacity-50">{busy ? "Uploading tracks..." : `Upload ${uploads.length || ""} ${uploads.length === 1 ? "song" : "songs"}`}</button>
        </form>
        {message && <p className="mt-4 text-sm text-red-300">{message}</p>}
      </section>
      <section className="mt-8"><h2 className="mb-4 text-xl font-bold">Library management</h2><div className="overflow-hidden rounded-xl border border-white/[0.06] bg-card">{songs.map((song) => <div key={song._id} className="flex items-center gap-4 border-b border-white/[0.05] p-4 last:border-0"><div className="h-12 w-12 shrink-0 rounded bg-zinc-800">{song.coverUrl && <img src={song.coverUrl} alt="" className="h-full w-full rounded object-cover" />}</div><div className="min-w-0 flex-1"><p className="truncate font-medium">{song.title}</p><p className="truncate text-xs text-zinc-500">{song.artist} · {song.album}</p></div><button aria-label={`Edit ${song.title}`} onClick={() => editSong(song)} className="text-zinc-400 hover:text-white"><Pencil size={17} /></button><button aria-label={`Delete ${song.title}`} onClick={() => removeSong(song)} className="text-zinc-400 hover:text-red-300"><Trash2 size={17} /></button></div>)}</div></section>
      {editingSong && (
        <div role="dialog" aria-modal="true" aria-labelledby="edit-song-title" className="fixed inset-0 z-[100] grid place-items-center bg-black/70 px-4 backdrop-blur-sm">
          <form onSubmit={saveSongEdit} className="w-full max-w-lg rounded-2xl border border-white/[0.08] bg-[#18181a] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">Edit metadata</p><h2 id="edit-song-title" className="mt-1 text-xl font-bold">Update song details</h2></div>
              <button type="button" aria-label="Close" onClick={() => setEditingSong(null)} disabled={editBusy} className="rounded-full p-2 text-zinc-500 hover:bg-white/5 hover:text-white"><X size={18} /></button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {(["title", "artist", "album"] as const).map((field) => (
                <label key={field} className="text-xs font-medium capitalize text-zinc-400">{field}<input value={editMetadata[field]} onChange={(event) => setEditMetadata((current) => ({ ...current, [field]: event.target.value }))} disabled={editBusy} required className="mt-2 w-full rounded-lg border border-white/[0.08] bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-accent" /></label>
              ))}
              <label className="text-xs font-medium text-zinc-400">Genre
                <select value={editMetadata.genre} onChange={(event) => setEditMetadata((current) => ({ ...current, genre: event.target.value }))} disabled={editBusy} required className="mt-2 w-full rounded-lg border border-white/[0.08] bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-accent">
                  {GENRES.map((genre) => <option key={genre} value={genre}>{genre}</option>)}
                </select>
              </label>
            </div>
            {editError && <p role="alert" className="mt-4 text-sm text-red-300">{editError}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingSong(null)} disabled={editBusy} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-zinc-400 hover:bg-white/5 hover:text-white">Cancel</button>
              <button type="submit" disabled={editBusy} className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-50">{editBusy ? "Saving..." : "Save changes"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
