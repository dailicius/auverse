"use client";

import {
  AlertCircle,
  ArrowRight,
  AtSign,
  Check,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Loader2,
  MessageCircle,
  Sparkles,
  Wand2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { saveStory } from "@/lib/store";
import type { Story } from "@/lib/types";
import {
  ART_STYLE_LABELS,
  ENDING_LABELS,
  GENRES,
  GENRE_LABELS,
  LENGTH_LABELS,
  type StoryInput,
} from "@/lib/types";
import { cn, parseApiJson } from "@/lib/utils";

const RATINGS = ["Semua umur", "13+", "17+"] as const;

const IDEAS = [
  {
    label: "Sahabat beda kota",
    premise:
      "Dua sahabat yang terpisah kota, komunikasi hanya lewat chat. Satu diam-diam menyimpan rasa, satu lagi sedang mencoba move on.",
    characters: "Rani & Dara, sahabat sejak SMA",
    genre: "Romance",
    tone: "hangat, baper, sedikit nyesek",
  },
  {
    label: "Idol anonim",
    premise:
      "Seorang idol yang menghilang dari panggung tanpa kabar. Seorang fans menemukan jejaknya lewat akun anonim yang menulis cerita sangat personal.",
    characters: "Idol & fans, dunia industri musik",
    genre: "Drama",
    tone: "misterius, emosional",
  },
  {
    label: "Fake dating",
    premise:
      "Kontrak pacaran palsu selama 30 hari antara CEO dingin dan barista yang sudah berhenti percaya cinta. Aturan pertama: jangan jatuh hati.",
    characters: "CEO & barista, latar Jakarta",
    genre: "Romance",
    tone: "manis, receh, banyak salah paham",
  },
];

const STEPS = [
  "Menyusun dunia & karakter…",
  "Menulis alur dan konflik…",
  "Menata chat WhatsApp…",
  "Merangkai timeline Twitter…",
  "Memoles ending…",
  "Menyiapkan prompt gambar…",
];

const defaults: StoryInput = {
  premise: "",
  characters: "",
  genre: "Romance",
  platform: "mix",
  rating: "13+",
  language: "id",
  length: "sedang",
  ending: "bittersweet",
  artStyle: "cinematic",
  tone: "",
  imageCount: 3,
};

function Label({
  children,
  hint,
  htmlFor,
}: {
  children: React.ReactNode;
  hint?: string;
  htmlFor?: string;
}) {
  return (
    <div className="mb-2 flex items-end justify-between gap-3">
      <label
        htmlFor={htmlFor}
        className="text-[11px] font-bold uppercase tracking-[0.14em] text-mist"
      >
        {children}
      </label>
      {hint && <span className="text-[10px] text-mist/60">{hint}</span>}
    </div>
  );
}

function OptionButton({
  active,
  onClick,
  children,
  className,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
        active
          ? "border-violet/60 bg-violet/20 text-white shadow-[0_0_0_1px_rgba(139,92,246,0.25)]"
          : "border-white/10 bg-white/[0.02] text-mist hover:border-white/20 hover:text-cream",
        className,
      )}
    >
      {children}
    </button>
  );
}

function Select({
  value,
  onChange,
  options,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  id: string;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full appearance-none rounded-xl border border-white/10 bg-ink/70 px-3.5 py-2.5 text-sm text-cream outline-none transition focus:border-violet/60 focus:ring-2 focus:ring-violet/20"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-ink">
            {option.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-mist">
        ▾
      </span>
    </div>
  );
}

export function CreateForm() {
  const router = useRouter();
  const [form, setForm] = useState<StoryInput>(defaults);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [stepIndex, setStepIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const canSubmit = form.premise.trim().length >= 10 && !loading;
  const charsLeft = 1200 - form.premise.length;

  useEffect(() => {
    if (!loading) return;
    setStepIndex(0);
    setElapsed(0);
    const started = Date.now();
    const stepTimer = window.setInterval(() => {
      setStepIndex((index) => Math.min(index + 1, STEPS.length - 1));
    }, 3600);
    const elapsedTimer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - started) / 1000));
    }, 500);
    return () => {
      window.clearInterval(stepTimer);
      window.clearInterval(elapsedTimer);
    };
  }, [loading]);

  const progress = useMemo(
    () => Math.min(93, 8 + (elapsed / 42) * 85),
    [elapsed],
  );

  function update<K extends keyof StoryInput>(key: K, value: StoryInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    if (error) setError("");
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const payload = await parseApiJson<Partial<Story> & { error?: string }>(
        response,
      );
      if (!response.ok) {
        throw new Error(payload.error || "Gagal membuat cerita.");
      }

      if (!payload || typeof payload.id !== "string") {
        throw new Error("Respons cerita tidak valid. Coba lagi.");
      }

      await saveStory(payload as Story);
      router.push(`/story/${payload.id}`);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Terjadi kesalahan. Coba lagi.",
      );
      setLoading(false);
    }
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="relative overflow-hidden rounded-[28px] border border-white/10 bg-panel/75 p-5 shadow-[0_40px_120px_-60px_rgba(139,92,246,0.65)] backdrop-blur sm:p-7"
        id="form-au"
      >
        <div className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-violet/15 blur-3xl" />
        <div className="relative">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-violet">
                Buat AU baru
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-cream">
                Kasih ide, biar Gemini yang menulis.
              </h2>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-violet/30 bg-violet/15 text-violet">
              <Wand2 className="size-5" />
            </span>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-3 text-xs leading-relaxed text-rose-100">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-300" />
              <span>
                {error}{" "}
                {error.toLowerCase().includes("api key") && (
                  <Link href="/panduan" className="font-bold underline">
                    Lihat panduan setup
                  </Link>
                )}
              </span>
            </div>
          )}

          <div>
            <Label htmlFor="premise" hint={`${charsLeft} karakter tersisa`}>
              Ide cerita <span className="text-pink">*</span>
            </Label>
            <textarea
              id="premise"
              required
              minLength={10}
              maxLength={1200}
              rows={4}
              value={form.premise}
              onChange={(event) => update("premise", event.target.value)}
              placeholder="Contoh: Dua orang yang dulu sahabat bertemu lagi di tempat kerja. Satu sudah move on, satu masih menyimpan semua chat lama."
              className="w-full resize-none rounded-2xl border border-white/10 bg-ink/70 px-4 py-3.5 text-sm leading-relaxed text-cream placeholder:text-mist/40 outline-none transition focus:border-violet/60 focus:ring-2 focus:ring-violet/15"
            />
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 text-[10px] font-semibold text-mist/70">
                <Lightbulb className="size-3" /> Coba ide:
              </span>
              {IDEAS.map((idea) => (
                <button
                  key={idea.label}
                  type="button"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      premise: idea.premise,
                      characters: idea.characters,
                      genre: idea.genre,
                      tone: idea.tone,
                    }))
                  }
                  className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-medium text-mist transition hover:border-violet/50 hover:text-cream"
                >
                  {idea.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <Label htmlFor="characters" hint="Opsional">
              Karakter / fandom
            </Label>
            <input
              id="characters"
              value={form.characters}
              onChange={(event) => update("characters", event.target.value)}
              maxLength={500}
              placeholder="Contoh: Jeno & Jaemin (NCT), latar kampus"
              className="w-full rounded-xl border border-white/10 bg-ink/70 px-3.5 py-2.5 text-sm text-cream placeholder:text-mist/40 outline-none transition focus:border-violet/60 focus:ring-2 focus:ring-violet/15"
            />
            <p className="mt-1.5 text-[10px] text-mist/60">
              Kosongkan untuk karakter orisinal. Bisa juga sebut fandom/AU yang kamu mau.
            </p>
          </div>

          <div className="mt-4">
            <Label>Gaya penyajian</Label>
            <div className="grid grid-cols-3 gap-2">
              {[
                {
                  value: "whatsapp" as const,
                  label: "Chat WA",
                  desc: "Screenshot grup",
                  icon: MessageCircle,
                  accent: "text-wa",
                },
                {
                  value: "twitter" as const,
                  label: "Twitter",
                  desc: "Timeline & fan",
                  icon: AtSign,
                  accent: "text-x",
                },
                {
                  value: "mix" as const,
                  label: "Dua-duanya",
                  desc: "Paling hidup",
                  icon: Layers,
                  accent: "text-violet",
                },
              ].map((option) => {
                const Icon = option.icon;
                const active = form.platform === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => update("platform", option.value)}
                    className={cn(
                      "rounded-2xl border px-2 py-3 text-left transition",
                      active
                        ? "border-violet/60 bg-violet/15"
                        : "border-white/10 bg-white/[0.02] hover:border-white/20",
                    )}
                  >
                    <Icon className={cn("mb-1.5 size-4", active ? option.accent : "text-mist")} />
                    <span className="block text-[11px] font-bold text-cream">
                      {option.label}
                    </span>
                    <span className="mt-0.5 block text-[9.5px] text-mist">
                      {option.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <Label>Genre</Label>
            <div className="flex flex-wrap gap-1.5">
              {GENRES.map((genre) => (
                <OptionButton
                  key={genre}
                  active={form.genre === genre}
                  onClick={() => update("genre", genre)}
                >
                  {GENRE_LABELS[genre] || genre}
                </OptionButton>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="length">Panjang cerita</Label>
              <Select
                id="length"
                value={form.length}
                onChange={(value) => update("length", value as StoryInput["length"])}
                options={Object.entries(LENGTH_LABELS).map(([value, label]) => ({
                  value,
                  label,
                }))}
              />
            </div>
            <div>
              <Label htmlFor="ending">Nuansa ending</Label>
              <Select
                id="ending"
                value={form.ending}
                onChange={(value) => update("ending", value as StoryInput["ending"])}
                options={Object.entries(ENDING_LABELS).map(([value, label]) => ({
                  value,
                  label,
                }))}
              />
            </div>
            <div>
              <Label htmlFor="artStyle">Gaya gambar</Label>
              <Select
                id="artStyle"
                value={form.artStyle}
                onChange={(value) =>
                  update("artStyle", value as StoryInput["artStyle"])
                }
                options={Object.entries(ART_STYLE_LABELS).map(([value, label]) => ({
                  value,
                  label,
                }))}
              />
            </div>
            <div>
              <Label htmlFor="rating">Rating</Label>
              <Select
                id="rating"
                value={form.rating}
                onChange={(value) => update("rating", value)}
                options={RATINGS.map((rating) => ({ value: rating, label: rating }))}
              />
            </div>
          </div>

          <div className="mt-4">
            <Label htmlFor="tone" hint="Opsional">
              Tone / suasana
            </Label>
            <input
              id="tone"
              value={form.tone}
              onChange={(event) => update("tone", event.target.value)}
              maxLength={160}
              placeholder="Contoh: hangat, banyak baper, sedikit receh"
              className="w-full rounded-xl border border-white/10 bg-ink/70 px-3.5 py-2.5 text-sm text-cream placeholder:text-mist/40 outline-none transition focus:border-violet/60 focus:ring-2 focus:ring-violet/15"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-ink/50 px-3.5 py-3">
            <div className="flex items-center gap-2">
              <ImageIcon className="size-4 text-pink" />
              <div>
                <p className="text-xs font-semibold text-cream">Gambar AI</p>
                <p className="text-[10px] text-mist">
                  Sampul + adegan, dibuat setelah cerita jadi
                </p>
              </div>
            </div>
            <div className="flex gap-1.5">
              {[0, 3, 5].map((count) => (
                <OptionButton
                  key={count}
                  active={form.imageCount === count}
                  onClick={() => update("imageCount", count)}
                >
                  {count === 0 ? "Tanpa" : `${count} gambar`}
                </OptionButton>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-[10px] text-mist/60">
            <span className="flex items-center gap-1">
              <Check className="size-3 text-wa" /> Bahasa Indonesia
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Check className="size-3 text-wa" /> 3–5 karakter
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Check className="size-3 text-wa" /> Chat + tweet + narasi
            </span>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="group mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet via-fuchsia-500 to-pink px-5 py-3.5 text-sm font-bold text-white shadow-[0_16px_50px_-16px_rgba(236,72,153,0.7)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Gemini sedang menulis…
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                Buat cerita AU sekarang
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </>
            )}
          </button>
          <p className="mt-2.5 text-center text-[10px] text-mist/50">
            Butuh 15–50 detik. Cerita & gambar tersimpan otomatis di perangkatmu.
          </p>
        </div>
      </form>

      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-night/85 px-5 backdrop-blur-md">
          <div className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-white/10 bg-panel p-7 shadow-2xl">
            <div className="pointer-events-none absolute -right-20 -top-20 size-52 animate-float rounded-full bg-violet/25 blur-3xl" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="relative grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-violet via-fuchsia-500 to-pink">
                  <Sparkles className="size-6 animate-pulse text-white" />
                  <span className="absolute inset-0 animate-spin-slow rounded-2xl border border-white/30" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold text-cream">
                    Membangun AU-mu
                  </p>
                  <p className="text-xs text-mist">
                    Jangan tutup tab ini, ya.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                {STEPS.map((step, index) => (
                  <div
                    key={step}
                    className={cn(
                      "flex items-center gap-2.5 text-xs transition",
                      index < stepIndex
                        ? "text-mist/60"
                        : index === stepIndex
                          ? "text-cream"
                          : "text-mist/25",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-4 place-items-center rounded-full border text-[8px]",
                        index < stepIndex
                          ? "border-wa/50 bg-wa/20 text-wa"
                          : index === stepIndex
                            ? "border-violet/60 bg-violet/20 text-violet"
                            : "border-white/10",
                      )}
                    >
                      {index < stepIndex ? (
                        <Check className="size-2.5" />
                      ) : index === stepIndex ? (
                        <Loader2 className="size-2.5 animate-spin" />
                      ) : null}
                    </span>
                    {step}
                  </div>
                ))}
              </div>

              <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet to-pink transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] text-mist/60">
                <span>{Math.round(progress)}%</span>
                <span>{elapsed} detik</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
