"use client";

import {
  AlertCircle,
  Download,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Square,
} from "lucide-react";
import type { Story } from "@/lib/types";
import {
  cn,
  downloadDataUrl,
  slugFilename,
} from "@/lib/utils";

export interface GalleryTask {
  key: string;
  label: string;
  prompt: string;
  aspectRatio: "3:4" | "4:5";
  sceneIndex: number | null;
}

export function buildGalleryTasks(story: Story): GalleryTask[] {
  const limit = Math.max(0, story.input.imageCount);
  if (limit === 0) return [];
  return [
    {
      key: "cover",
      label: story.cover.label,
      prompt: story.cover.prompt,
      aspectRatio: "3:4" as const,
      sceneIndex: null,
    },
    ...story.gallery.slice(0, Math.max(0, limit - 1)).map((item) => ({
      key: item.id,
      label: item.label,
      prompt: item.prompt,
      aspectRatio: "4:5" as const,
      sceneIndex: item.sceneIndex,
    })),
  ];
}

export function GalleryPanel({
  story,
  generatingKey,
  error,
  onGenerate,
  onGenerateAll,
  onStop,
}: {
  story: Story;
  generatingKey: string | null;
  error: string | null;
  onGenerate: (task: GalleryTask) => void;
  onGenerateAll: () => void;
  onStop: () => void;
}) {
  const tasks = buildGalleryTasks(story);
  const images = story.images ?? {};
  const done = tasks.filter((task) => images[task.key]).length;
  const busy = Boolean(generatingKey);

  if (tasks.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-panel/40 px-6 py-14 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-white/10 bg-ink text-mist">
          <ImageIcon className="size-5" />
        </span>
        <h3 className="mt-4 font-display text-lg font-bold text-cream">
          Gambar dimatikan untuk AU ini
        </h3>
        <p className="mt-2 text-sm text-mist">
          Saat membuat cerita, kamu memilih “Tanpa gambar”. Kamu tetap bisa
          membuat ulang AU dengan gambar, atau membiarkan cerita ini fokus teks.
        </p>
      </div>
    );
  }

  const coverTask = tasks[0];
  const galleryTasks = tasks.slice(1);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pink">
            Galeri
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-cream">
            Sampul & ilustrasi adegan
          </h2>
          <p className="mt-1 text-xs text-mist">
            {done}/{tasks.length} gambar selesai · dibuat dengan Gemini
          </p>
        </div>
        <div className="flex items-center gap-2">
          {busy ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/20"
            >
              <Square className="size-3" /> Hentikan
            </button>
          ) : (
            <button
              type="button"
              onClick={onGenerateAll}
              disabled={done === tasks.length}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet to-pink px-3.5 py-2 text-xs font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Sparkles className="size-3.5" />
              {done === tasks.length ? "Semua gambar siap" : "Buat semua gambar"}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-3 text-xs leading-relaxed text-rose-100">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <GalleryCard
          task={coverTask}
          image={images[coverTask.key]}
          busy={generatingKey === coverTask.key}
          disabled={busy}
          large
          onGenerate={() => onGenerate(coverTask)}
        />

        <div className="grid gap-4">
          {galleryTasks.map((task) => (
            <GalleryCard
              key={task.key}
              task={task}
              image={images[task.key]}
              busy={generatingKey === task.key}
              disabled={busy}
              onGenerate={() => onGenerate(task)}
            />
          ))}
          {galleryTasks.length === 0 && (
            <div className="grid min-h-48 place-items-center rounded-3xl border border-dashed border-white/12 bg-white/[0.02] p-6 text-center text-xs text-mist">
              Pilih 5 gambar saat membuat AU untuk mendapatkan lebih banyak
              ilustrasi adegan.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function GalleryCard({
  task,
  image,
  busy,
  disabled,
  large,
  onGenerate,
}: {
  task: GalleryTask;
  image?: string;
  busy: boolean;
  disabled?: boolean;
  large?: boolean;
  onGenerate: () => void;
}) {
  return (
    <figure
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-white/10 bg-panel/50",
        large && "sm:row-span-2",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-gradient-to-br from-violet/25 via-panel to-pink/20",
          large ? "aspect-[3/4]" : "aspect-[4/3]",
        )}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={task.label}
            className="size-full object-cover transition duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 p-6 text-center">
            <span className="grid size-11 place-items-center rounded-2xl border border-white/15 bg-black/20 text-white/70">
              <ImageIcon className="size-5" />
            </span>
            <p className="text-[11px] font-semibold text-cream/80">
              {task.label}
            </p>
            <p className="max-w-[220px] text-[9px] leading-relaxed text-mist/70">
              {task.sceneIndex === null
                ? "Sampul utama AU-mu"
                : `Ilustrasi scene ${task.sceneIndex + 1}`}
            </p>
          </div>
        )}

        {busy && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-night/70 backdrop-blur-sm">
            <Loader2 className="size-6 animate-spin text-violet" />
            <p className="text-[10px] font-semibold text-cream">
              Gemini sedang melukis…
            </p>
            <p className="text-[8px] text-mist">biasanya 10–25 detik</p>
          </div>
        )}
      </div>

      <figcaption className="flex items-center justify-between gap-2 p-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold text-cream">
            {task.label}
          </p>
          <p className="truncate text-[9px] text-mist/60">
            {task.key === "cover" ? "Sampul 3:4" : "Ilustrasi 4:5"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {image && (
            <button
              type="button"
              onClick={() =>
                downloadDataUrl(image, `${slugFilename(task.label)}.jpg`)
              }
              className="grid size-8 place-items-center rounded-full border border-white/12 text-mist transition hover:border-white/25 hover:text-cream"
              aria-label={`Unduh ${task.label}`}
            >
              <Download className="size-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onGenerate}
            disabled={busy || disabled}
            className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1.5 text-[10px] font-bold text-cream transition hover:bg-white/[0.12] disabled:opacity-40"
          >
            <Sparkles className="size-3" />
            {image ? "Ulangi" : "Buat"}
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
