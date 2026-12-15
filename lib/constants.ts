export const AUDIO_TYPES = [
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/flac",
  "audio/x-flac",
  "audio/aac",
  "audio/mp4",
  "audio/x-m4a",
] as const;

export const AUDIO_EXTENSIONS = ["mp3", "wav", "flac", "aac", "m4a"] as const;
export const MAX_AUDIO_BYTES = 250 * 1024 * 1024;
export const MAX_COVER_BYTES = 10 * 1024 * 1024;
