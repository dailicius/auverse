/**
 * Model Gemini yang dipakai AUverse.
 *
 * Gemini 2.5 Flash sudah ditutup untuk pengguna baru (404 "no longer
 * available"). Default di bawah adalah model pengganti yang disarankan
 * Google. Semua tetap bisa dioverride lewat environment variable.
 */
export const DEFAULT_TEXT_MODEL = "gemini-3.5-flash-lite";
export const DEFAULT_IMAGE_MODEL = "gemini-3.1-flash-image";

export function configuredTextModel(): string {
  return process.env.GEMINI_TEXT_MODEL?.trim() || DEFAULT_TEXT_MODEL;
}

export function configuredImageModel(): string {
  return process.env.GEMINI_IMAGE_MODEL?.trim() || DEFAULT_IMAGE_MODEL;
}

/** Deteksi error 404 / model yang sudah tidak tersedia. */
export function isModelUnavailable(error: unknown): boolean {
  const message = (
    error instanceof Error ? error.message : String(error)
  ).toLowerCase();
  return (
    message.includes("no longer available") ||
    message.includes("not found") ||
    message.includes("404") ||
    message.includes("does not exist") ||
    message.includes("not supported")
  );
}
