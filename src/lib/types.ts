export type PlatformStyle = "whatsapp" | "twitter" | "mix";
export type StoryLength = "pendek" | "sedang" | "panjang";
export type EndingTone = "happy" | "bittersweet" | "sad" | "twist" | "open";
export type ArtStyle =
  | "anime"
  | "webtoon"
  | "cinematic"
  | "realistic"
  | "watercolor";

export interface StoryInput {
  premise: string;
  characters: string;
  genre: string;
  platform: PlatformStyle;
  rating: string;
  language: "id" | "en";
  length: StoryLength;
  ending: EndingTone;
  artStyle: ArtStyle;
  tone: string;
  imageCount: number;
}

export interface Character {
  name: string;
  handle: string;
  role: string;
  age: string;
  bio: string;
  personality: string;
  color: string;
  emoji: string;
}

export type MessageKind =
  | "text"
  | "system"
  | "image"
  | "voice"
  | "sticker"
  | "link";

export interface ChatMessage {
  time: string;
  from: string;
  text: string;
  kind: MessageKind;
  caption?: string;
  reaction?: string;
}

export interface Tweet {
  author: string;
  handle: string;
  time: string;
  text: string;
  likes: number;
  retweets: number;
  replies: number;
  imageCaption?: string;
}

export interface Scene {
  title: string;
  summary: string;
  setting: string;
  narration: string;
  chat: ChatMessage[];
  tweets: Tweet[];
}

export interface GalleryItem {
  id: string;
  label: string;
  prompt: string;
  sceneIndex: number;
}

export interface Ending {
  title: string;
  summary: string;
  note: string;
}

export interface Story {
  id: string;
  createdAt: number;
  input: StoryInput;
  title: string;
  tagline: string;
  synopsis: string;
  genres: string[];
  tropes: string[];
  warning: string;
  universe: string;
  characters: Character[];
  scenes: Scene[];
  ending: Ending;
  cover: {
    label: string;
    prompt: string;
  };
  gallery: GalleryItem[];
  /** Map key ("cover" | gallery id) -> data URL gambar */
  images?: Record<string, string>;
}

export interface StorySummary {
  id: string;
  title: string;
  tagline: string;
  createdAt: number;
  genres: string[];
  characters: string[];
  coverThumb?: string;
}

export const GENRES = [
  "Romance",
  "Drama",
  "Komedi",
  "Thriller",
  "Fantasy",
  "Slice of Life",
  "Horror",
  "Sci-Fi",
] as const;

export const GENRE_LABELS: Record<string, string> = {
  Romance: "Romansa",
  Drama: "Drama",
  Komedi: "Komedi",
  Thriller: "Thriller",
  Fantasy: "Fantasi",
  "Slice of Life": "Slice of Life",
  Horror: "Horor",
  "Sci-Fi": "Sci-Fi",
};

export const ENDING_LABELS: Record<EndingTone, string> = {
  happy: "Happy ending",
  bittersweet: "Bittersweet",
  sad: "Sedih / heartbreak",
  twist: "Plot twist",
  open: "Open ending",
};

export const ART_STYLE_LABELS: Record<ArtStyle, string> = {
  anime: "Anime key visual",
  webtoon: "Webtoon Korea",
  cinematic: "Cinematic still",
  realistic: "Realistic photo",
  watercolor: "Watercolor",
};

export const LENGTH_LABELS: Record<StoryLength, string> = {
  pendek: "Pendek · 5 scene",
  sedang: "Sedang · 8 scene",
  panjang: "Panjang · 11 scene",
};

export const LENGTH_SCENES: Record<StoryLength, number> = {
  pendek: 5,
  sedang: 8,
  panjang: 11,
};

export function isStory(value: unknown): value is Story {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<Story>;
  return (
    typeof v.id === "string" &&
    typeof v.title === "string" &&
    Array.isArray(v.characters) &&
    Array.isArray(v.scenes)
  );
}
