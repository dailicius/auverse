import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import {
  DEFAULT_TEXT_MODEL,
  configuredTextModel,
  isModelUnavailable,
} from "@/lib/models";
import { normalizeStory } from "@/lib/normalize";
import { buildPrompt } from "@/lib/prompt";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { storySchema } from "@/lib/schema";
import type { StoryInput } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const SELECTABLE: Record<string, string[]> = {
  platform: ["whatsapp", "twitter", "mix"],
  language: ["id", "en"],
  length: ["pendek", "sedang", "panjang"],
  ending: ["happy", "bittersweet", "sad", "twist", "open"],
  artStyle: ["anime", "webtoon", "cinematic", "realistic", "watercolor"],
};

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function parseInput(body: unknown): StoryInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;

  const premise =
    typeof b.premise === "string" ? b.premise.trim().slice(0, 1200) : "";
  if (premise.length < 10) return null;

  const pick = (key: keyof typeof SELECTABLE, fallback: string) => {
    const value = b[key];
    return typeof value === "string" && SELECTABLE[key].includes(value)
      ? value
      : fallback;
  };

  const imageCount = Number(b.imageCount);

  return {
    premise,
    characters:
      typeof b.characters === "string" ? b.characters.trim().slice(0, 500) : "",
    genre:
      typeof b.genre === "string" && b.genre.trim()
        ? b.genre.trim().slice(0, 40)
        : "Romance",
    platform: pick("platform", "mix") as StoryInput["platform"],
    rating:
      typeof b.rating === "string" && b.rating.trim()
        ? b.rating.trim().slice(0, 20)
        : "13+",
    language: pick("language", "id") as StoryInput["language"],
    length: pick("length", "sedang") as StoryInput["length"],
    ending: pick("ending", "bittersweet") as StoryInput["ending"],
    artStyle: pick("artStyle", "cinematic") as StoryInput["artStyle"],
    tone:
      typeof b.tone === "string" ? b.tone.trim().slice(0, 160) : "",
    imageCount: [0, 3, 5].includes(imageCount) ? imageCount : 3,
  };
}

function friendlyError(error: unknown): { message: string; status: number } {
  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();

  if (lower.includes("api key") || lower.includes("api_key")) {
    return {
      message:
        "GEMINI_API_KEY belum diset atau tidak valid. Salin .env.example menjadi .env.local lalu isi API key dari aistudio.google.com/apikey.",
      status: 500,
    };
  }
  if (lower.includes("429") || lower.includes("quota") || lower.includes("rate")) {
    return {
      message:
        "Kuota Gemini sedang penuh atau terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.",
      status: 429,
    };
  }
  if (lower.includes("503") || lower.includes("overload") || lower.includes("unavailable")) {
    return {
      message:
        "Server Gemini sedang sibuk. Coba lagi dalam beberapa detik.",
      status: 503,
    };
  }
  if (lower.includes("safety") || lower.includes("blocked")) {
    return {
      message:
        "Cerita terblokir filter keamanan Gemini. Coba ubah ide atau turunkan rating konten.",
      status: 400,
    };
  }
  if (
    lower.includes("no longer available") ||
    lower.includes("not found") ||
    lower.includes("404")
  ) {
    return {
      message:
        `Model teks Gemini sudah tidak tersedia untuk API key ini. Set GEMINI_TEXT_MODEL=${DEFAULT_TEXT_MODEL} di Vercel, lalu redeploy.`,
      status: 400,
    };
  }
  if (lower.includes("max_tokens") || lower.includes("token")) {
    return {
      message:
        "Cerita terlalu panjang untuk sekali generate. Coba pilih panjang 'Pendek' lalu lanjutkan.",
      status: 400,
    };
  }
  return {
    message:
      "Gagal membuat cerita. Cek koneksi dan API key, lalu coba lagi. " +
      (message ? `Detail: ${message.slice(0, 180)}` : ""),
    status: 500,
  };
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return bad(
      "Server belum dikonfigurasi: GEMINI_API_KEY tidak ditemukan. Tambahkan environment variable tersebut di Vercel atau .env.local.",
      500,
    );
  }

  const limit = rateLimit(clientKey(request, "generate"), 6, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Terlalu banyak permintaan. Coba lagi dalam ${limit.retryAfter} detik.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return bad("Format permintaan tidak valid.");
  }

  const input = parseInput(body);
  if (!input) {
    return bad("Tulis ide cerita minimal 10 karakter.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    let model = configuredTextModel();

    const requestStory = () =>
      ai.models.generateContent({
        model,
        contents: buildPrompt(input),
        config: {
          systemInstruction:
            "Kamu adalah AUverse, penulis cerita AU senior yang piawai menulis dialog chat, cuitan Twitter, dan narasi emosional. Kamu selalu mengikuti schema JSON dan tidak pernah menambahkan markdown.",
          responseMimeType: "application/json",
          responseSchema: storySchema,
          temperature: 1.05,
          topP: 0.95,
          maxOutputTokens: 20000,
        },
      });

    let response;
    try {
      response = await requestStory();
    } catch (error) {
      if (isModelUnavailable(error) && model !== DEFAULT_TEXT_MODEL) {
        console.warn(
          `[generate] model "${model}" tidak tersedia, fallback ke "${DEFAULT_TEXT_MODEL}"`,
        );
        model = DEFAULT_TEXT_MODEL;
        response = await requestStory();
      } else {
        throw error;
      }
    }

    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason === "MAX_TOKENS") {
      return bad(
        "Cerita kepotong karena terlalu panjang. Pilih panjang 'Pendek' atau 'Sedang' lalu coba lagi.",
        502,
      );
    }

    const raw = response.text;
    if (!raw) {
      return bad("Gemini tidak mengembalikan cerita. Coba lagi.", 502);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return bad("Format cerita dari Gemini tidak valid. Coba generate ulang.", 502);
    }

    const id = crypto.randomUUID();
    const story = normalizeStory(parsed, input, id, Date.now());
    return NextResponse.json(story);
  } catch (error) {
    console.error("[generate]", error);
    const { message, status } = friendlyError(error);
    return bad(message, status);
  }
}
