import { AUDIO_EXTENSIONS, AUDIO_TYPES, MAX_AUDIO_BYTES, MAX_COVER_BYTES } from "@/lib/constants";

export function validateAudioFile(file: Pick<File, "name" | "type" | "size">) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (!extension || !AUDIO_EXTENSIONS.includes(extension as (typeof AUDIO_EXTENSIONS)[number])) {
    return "Choose an MP3, WAV, FLAC, AAC, or M4A file.";
  }
  if (!AUDIO_TYPES.includes(file.type as (typeof AUDIO_TYPES)[number]) && file.type !== "") {
    return "This audio format is not supported.";
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return "Audio files must be 250 MB or smaller.";
  }
  return null;
}

export function validateCoverFile(file: Pick<File, "type" | "size">) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return "Cover art must be a JPEG, PNG, or WebP image.";
  }
  if (file.size > MAX_COVER_BYTES) {
    return "Cover art must be 10 MB or smaller.";
  }
  return null;
}
