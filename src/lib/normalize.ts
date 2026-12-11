import type {
  ChatMessage,
  Character,
  GalleryItem,
  MessageKind,
  Scene,
  Story,
  StoryInput,
  Tweet,
} from "./types";

const FALLBACK_COLORS = [
  "#8B5CF6",
  "#F472B6",
  "#22D3EE",
  "#F59E0B",
  "#34D399",
  "#FB7185",
  "#60A5FA",
  "#A3E635",
];

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function num(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : fallback;
}

function color(value: unknown, index: number): string {
  const v = text(value);
  return /^#[0-9a-fA-F]{6}$/.test(v)
    ? v
    : FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

function slug(value: string, fallback: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || fallback
  );
}

function normalizeMessage(raw: unknown): ChatMessage | null {
  if (!raw || typeof raw !== "object") return null;
  const m = raw as Record<string, unknown>;
  const content = text(m.text);
  if (!content) return null;

  const kinds: MessageKind[] = [
    "text",
    "system",
    "image",
    "voice",
    "sticker",
    "link",
  ];
  const kind = kinds.includes(m.kind as MessageKind)
    ? (m.kind as MessageKind)
    : "text";

  return {
    time: text(m.time, "20.00").slice(0, 12),
    from: text(m.from, "system"),
    text: content,
    kind,
    caption: text(m.caption) || undefined,
    reaction: text(m.reaction) || undefined,
  };
}

function normalizeTweet(raw: unknown, index: number): Tweet | null {
  if (!raw || typeof raw !== "object") return null;
  const t = raw as Record<string, unknown>;
  const content = text(t.text);
  if (!content) return null;
  return {
    author: text(t.author, "Warga Timeline"),
    handle: text(t.handle, `wargatimeline${index + 1}`).replace(/^@/, ""),
    time: text(t.time, "1j"),
    text: content.slice(0, 320),
    likes: num(t.likes, 12),
    retweets: num(t.retweets, 3),
    replies: num(t.replies, 1),
    imageCaption: text(t.imageCaption) || undefined,
  };
}

function normalizeScene(raw: unknown, index: number): Scene | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as Record<string, unknown>;
  const title = text(s.title, `Scene ${index + 1}`);
  const chat = Array.isArray(s.chat)
    ? s.chat.map(normalizeMessage).filter((m): m is ChatMessage => Boolean(m))
    : [];
  const tweets = Array.isArray(s.tweets)
    ? s.tweets
        .map((t, i) => normalizeTweet(t, i))
        .filter((t): t is Tweet => Boolean(t))
    : [];

  return {
    title,
    summary: text(s.summary, "Scene tanpa ringkasan."),
    setting: text(s.setting, "Waktu dan tempat tidak disebutkan."),
    narration: text(s.narration, text(s.summary, "")),
    chat,
    tweets,
  };
}

export function normalizeStory(
  raw: unknown,
  input: StoryInput,
  id: string,
  createdAt: number,
): Story {
  const r = (raw ?? {}) as Record<string, unknown>;

  const charactersRaw = Array.isArray(r.characters) ? r.characters : [];
  const characters: Character[] = charactersRaw
    .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === "object"))
    .slice(0, 6)
    .map((c, i) => ({
      name: text(c.name, `Karakter ${i + 1}`).slice(0, 30),
      handle:
        text(c.handle, `karakter${i + 1}`)
          .replace(/^@/, "")
          .replace(/[^a-zA-Z0-9_]/g, "")
          .slice(0, 24) || `karakter${i + 1}`,
      role: text(c.role, i === 0 ? "Tokoh utama" : "Tokoh pendukung"),
      age: text(c.age, "—"),
      bio: text(c.bio),
      personality: text(c.personality),
      color: color(c.color, i),
      emoji: text(c.emoji, "✨").slice(0, 4),
    }));

  if (characters.length === 0) {
    characters.push({
      name: "Alya",
      handle: "alya",
      role: "Tokoh utama",
      age: "—",
      bio: "Tokoh utama cerita.",
      personality: "Penasaran dan hangat.",
      color: FALLBACK_COLORS[0],
      emoji: "✨",
    });
  }

  const scenesRaw = Array.isArray(r.scenes) ? r.scenes : [];
  const scenes = scenesRaw
    .map((s, i) => normalizeScene(s, i))
    .filter((s): s is Scene => Boolean(s));

  if (scenes.length === 0) {
    scenes.push({
      title: "Awal Pertemuan",
      summary: text(r.synopsis, "Cerita dimulai."),
      setting: "Suatu sore.",
      narration: text(r.synopsis, "Cerita dimulai."),
      chat: [],
      tweets: [],
    });
  }

  const validNames = new Set(characters.map((c) => c.name));

  // Rapikan referensi nama yang tidak dikenal agar chat tetap bisa dirender.
  for (const scene of scenes) {
    for (const msg of scene.chat) {
      if (msg.kind !== "system" && !validNames.has(msg.from)) {
        msg.from = characters[0].name;
      }
    }
    for (const tweet of scene.tweets) {
      if (!validNames.has(tweet.author) && tweet.author !== "Warga Timeline") {
        tweet.author = "Warga Timeline";
      }
    }
  }

  const galleryRaw = Array.isArray(r.gallery) ? r.gallery : [];
  const gallery: GalleryItem[] = galleryRaw
    .filter((g): g is Record<string, unknown> => Boolean(g && typeof g === "object"))
    .slice(0, 5)
    .map((g, i) => {
      const sceneIndex = Math.min(
        scenes.length - 1,
        Math.max(0, num(g.sceneIndex, 0)),
      );
      const label = text(g.label, `Adegan ${i + 1}`);
      return {
        id: slug(text(g.id, `adegan-${i + 1}`), `adegan-${i + 1}`),
        label,
        prompt: text(g.prompt, text(r.coverPrompt, "")),
        sceneIndex,
      };
    })
    .filter((g) => Boolean(g.prompt));

  return {
    id,
    createdAt,
    input,
    title: text(r.title, "AU Tanpa Judul").slice(0, 120),
    tagline: text(r.tagline),
    synopsis: text(r.synopsis),
    genres: (Array.isArray(r.genres) ? r.genres : [input.genre])
      .map((g) => text(g))
      .filter(Boolean)
      .slice(0, 4),
    tropes: (Array.isArray(r.tropes) ? r.tropes : [])
      .map((t) => text(t))
      .filter(Boolean)
      .slice(0, 5),
    warning: text(r.warning, "Tidak ada"),
    universe: text(r.universe, input.premise),
    characters,
    scenes,
    ending: {
      title: text(
        (r.ending as Record<string, unknown> | undefined)?.title,
        "Ending",
      ),
      summary: text(
        (r.ending as Record<string, unknown> | undefined)?.summary,
        "Cerita selesai.",
      ),
      note: text(
        (r.ending as Record<string, unknown> | undefined)?.note,
        "Terima kasih sudah membaca.",
      ),
    },
    cover: {
      label: text(r.coverLabel, "Sampul AU"),
      prompt: text(r.coverPrompt, "cinematic cover art, no text"),
    },
    gallery,
  };
}
