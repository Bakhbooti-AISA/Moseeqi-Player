export type ResolvedTrack = {
  id: string;
  title: string;
  author: string | null;
  lengthSeconds: number;
  thumbnail: string | null;
  audioUrl: string;
  mimeType: string | null;
  audioBitrate: number | null;
  container: string | null;
  originalUrl: string;
};
export type Playlist = {
  id: string;
  name: string;
  urls: string[];
};
