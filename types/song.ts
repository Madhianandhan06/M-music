export type Song = {
  _id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number;
  audioKey: string;
  playbackUrl: string;
  coverUrl?: string;
  coverKey?: string;
  mimeType: string;
  size: number;
  plays: number;
  createdAt: string;
};
