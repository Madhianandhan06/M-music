import mongoose, { InferSchemaType, Model } from "mongoose";

const songSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    artist: { type: String, required: true, trim: true, index: true },
    album: { type: String, required: true, trim: true, index: true },
    genre: { type: String, required: true, trim: true, index: true },
    duration: { type: Number, required: true, min: 0 },
    audioKey: { type: String, required: true, unique: true },
    playbackUrl: { type: String },
    coverUrl: { type: String },
    coverKey: { type: String },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    plays: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

songSchema.index({ title: "text", artist: "text", album: "text", genre: "text" });

export type SongDocument = InferSchemaType<typeof songSchema>;

export const Song =
  (mongoose.models.Song as Model<SongDocument>) ??
  mongoose.model<SongDocument>("Song", songSchema);
