import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import {
  DEFAULT_IMAGE_MODEL,
  configuredImageModel,
  isModelUnavailable,
} from "@/lib/models";
import sharp from "sharp";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const ALLOWED_RATIOS = ["1:1", "3:4", "4:5", "16:9", "9:16"];

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface ImageBytes {
  base64: string;
  mimeType: string;
}

function extractImage(response: {
  candidates?: Array<{
    content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> };
    finishReason?: string;
  }>;
  generatedImages?: Array<{ image?: { imageBytes?: string; mimeType?: string } }>;
}): ImageBytes | null {
  const parts = response.candidates?.[0]?.content?.parts ?? [];
  for (const part of parts) {
    if (part.inlineData?.data) {
      return {
        base64: part.inlineData.data,
        mimeType: part.inlineData.mimeType || "image/png",
      };
    }
  }

  const generated = response.generatedImages?.[0]?.image;
  if (generated?.imageBytes) {
    return {
      base64: generated.imageBytes,
      mimeType: generated.mimeType || "image/png",
    };
  }

  return null;
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return bad(
      "Server belum dikonfigurasi: GEMINI_API_KEY tidak ditemukan.",
      500,
    );
  }

  const limit = rateLimit(clientKey(request, "image"), 30, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Terlalu banyak permintaan gambar. Coba lagi dalam ${limit.retryAfter} detik.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return bad("Format permintaan tidak valid.");
  }

  const b = (body ?? {}) as Record<string, unknown>;
  const rawPrompt = typeof b.prompt === "string" ? b.prompt.trim() : "";
  if (rawPrompt.length < 8) {
    return bad("Prompt gambar terlalu pendek.");
  }
  if (rawPrompt.length > 4000) {
    return bad("Prompt gambar terlalu panjang (maksimal 4000 karakter).");
  }

  const aspectRatio =
    typeof b.aspectRatio === "string" && ALLOWED_RATIOS.includes(b.aspectRatio)
      ? b.aspectRatio
      : "3:4";

  const prompt = `${rawPrompt}

High quality, cohesive character design, strong storytelling, beautiful lighting.
IMPORTANT: absolutely no text, no letters, no captions, no watermark, no logo, no user interface.`;

  let activeModel = configuredImageModel();

  try {
    const ai = new GoogleGenAI({ apiKey });

    const isImageConfigError = (error: unknown) => {
      const message = (
        error instanceof Error ? error.message : String(error)
      ).toLowerCase();
      // Sebagian model gambar lama tidak mengenal imageConfig.
      return message.includes("image") && message.includes("config");
    };

    const callWithFallback = async (withConfig: boolean) => {
      try {
        return await ai.models.generateContent({
          model: activeModel,
          contents: prompt,
          config: withConfig
            ? { imageConfig: { aspectRatio } }
            : undefined,
        });
      } catch (error) {
        if (
          isModelUnavailable(error) &&
          activeModel !== DEFAULT_IMAGE_MODEL
        ) {
          console.warn(
            `[image] model "${activeModel}" tidak tersedia, fallback ke "${DEFAULT_IMAGE_MODEL}"`,
          );
          activeModel = DEFAULT_IMAGE_MODEL;
          return callWithFallback(withConfig);
        }
        if (withConfig && isImageConfigError(error)) {
          return callWithFallback(false);
        }
        throw error;
      }
    };

    let response = await callWithFallback(true);

    let image = extractImage(response);

    // Fallback: minta output gambar secara eksplisit.
    if (!image) {
      await sleep(400);
      const retry = await ai.models.generateContent({
        model: activeModel,
        contents: prompt,
        config: {
          responseModalities: ["TEXT", "IMAGE"],
          imageConfig: { aspectRatio },
        },
      });
      image = extractImage(retry);
    }

    if (!image) {
      const text = response.text?.slice(0, 200);
      return bad(
        "Gemini tidak menghasilkan gambar. Coba ubah prompt atau generate ulang." +
          (text ? ` (${text})` : ""),
        502,
      );
    }

    const source = Buffer.from(image.base64, "base64");
    let output: Buffer;
    try {
      output = await sharp(source)
        .rotate()
        .resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 84, mozjpeg: true })
        .toBuffer();
    } catch {
      output = source;
    }

    const mimeType = output === source ? image.mimeType : "image/jpeg";
    const dataUrl = `data:${mimeType};base64,${output.toString("base64")}`;

    return NextResponse.json(
      { dataUrl, bytes: output.byteLength },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[image]", error);
    const message = error instanceof Error ? error.message : String(error);
    const lower = message.toLowerCase();

    if (lower.includes("429") || lower.includes("quota")) {
      return NextResponse.json(
        {
          error:
            "Kuota gambar Gemini habis atau sedang dibatasi. Tunggu 1–2 menit lalu coba lagi. Kalau tetap muncul, cek kuota/billing di https://aistudio.google.com/usage — cerita tetap bisa dibaca tanpa gambar.",
        },
        { status: 429, headers: { "Retry-After": "60" } },
      );
    }
    if (lower.includes("404") || lower.includes("not found")) {
      return bad(
        `Model gambar "${activeModel}" tidak tersedia untuk API key ini. Set GEMINI_IMAGE_MODEL=${DEFAULT_IMAGE_MODEL} di environment, lalu redeploy.`,
        400,
      );
    }
    if (lower.includes("safety") || lower.includes("blocked")) {
      return bad(
        "Prompt gambar ditolak filter keamanan Gemini. Coba prompt yang lebih netral.",
        400,
      );
    }

    return bad(
      "Gagal membuat gambar. Coba lagi. " +
        (message ? `Detail: ${message.slice(0, 160)}` : ""),
      500,
    );
  }
}
