import { NextResponse } from "next/server";
import { configuredTextModel, configuredImageModel } from "@/lib/models";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ok: true,
    app: "AUverse",
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    textModel: configuredTextModel(),
    imageModel: configuredImageModel(),
    time: new Date().toISOString(),
  });
}
