export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

/**
 * Baca JSON dari route API dengan pesan error yang jelas.
 *
 * Kalau deployment Vercel sudah dihapus / URL salah, server membalas teks
 * "The deployment could not be found..." sehingga `response.json()` melempar
 * "Unexpected token 'T'". Helper ini mengubahnya jadi pesan yang bisa
 * ditindaklanjuti.
 */
export async function parseApiJson<T>(response: Response): Promise<T> {
  const raw = await response.text();

  const fallbackMessage = () => {
    if (response.status === 404) {
      return "API tidak ditemukan (404). Deployment Vercel mungkin sudah dihapus, belum selesai, atau URL-nya salah. Buka dashboard Vercel → Deployments, pastikan statusnya Ready, lalu pakai domain production yang baru.";
    }
    if (response.status === 401 || response.status === 403) {
      return "Akses ke API ditolak. Periksa konfigurasi deployment dan environment variable.";
    }
    if (response.status >= 500) {
      return "Server sedang bermasalah. Coba lagi beberapa saat lagi.";
    }
    return `Server mengembalikan respons tidak valid (${response.status}). Coba lagi.`;
  };

  if (!raw.trim()) {
    if (response.ok) return {} as T;
    throw new Error(fallbackMessage());
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    const preview = raw
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160);
    const base = fallbackMessage();
    throw new Error(preview ? `${base} Detail server: ${preview}` : base);
  }
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function safeColor(value: string | undefined, fallback = "#8B5CF6"): string {
  return value && /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/** Format tanggal yang deterministik (tidak bergantung locale runtime). */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getDate()} ${MONTHS_ID[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "0";
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(".0", "")}jt`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(".0", "")}rb`;
  return String(value);
}

export function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

const AVATAR_COLORS = [
  "#8B5CF6",
  "#F472B6",
  "#22D3EE",
  "#F59E0B",
  "#34D399",
  "#FB7185",
  "#60A5FA",
];

export function colorFor(name: string): string {
  return AVATAR_COLORS[hashString(name) % AVATAR_COLORS.length];
}

/** Perkecil gambar menjadi thumbnail kecil untuk daftar karya (client only). */
export function makeThumbnail(
  dataUrl: string,
  maxSize = 560,
): Promise<string | undefined> {
  if (typeof document === "undefined") return Promise.resolve(undefined);

  return new Promise((resolve) => {
    const image = new window.Image();
    image.onload = () => {
      try {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) return resolve(undefined);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      } catch {
        resolve(undefined);
      }
    };
    image.onerror = () => resolve(undefined);
    image.src = dataUrl;
  });
}

export function downloadBlob(filename: string, content: string, type: string) {
  if (typeof document === "undefined") return;
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function slugFilename(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "auverse"
  );
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  if (typeof document === "undefined") return;
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
