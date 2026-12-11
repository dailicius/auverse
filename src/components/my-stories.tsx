"use client";

import { BookOpen, Plus, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { deleteStory, listStories } from "@/lib/store";
import type { StorySummary } from "@/lib/types";
import { colorFor, formatDate } from "@/lib/utils";

export function MyStories() {
  const [stories, setStories] = useState<StorySummary[]>([]);
  const [loaded, setLoaded] = useState(false);

  async function load() {
    try {
      const items = await listStories();
      setStories(items);
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => {
    load();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  async function handleDelete(id: string, title: string) {
    const confirmed = window.confirm(
      `Hapus "${title}" dari perangkat ini? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!confirmed) return;
    await deleteStory(id);
    setStories((items) => items.filter((item) => item.id !== id));
  }

  if (!loaded) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="h-56 animate-pulse rounded-3xl border border-white/5 bg-white/[0.03]"
          />
        ))}
      </div>
    );
  }

  if (stories.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-14 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-white/10 bg-panel text-mist">
          <BookOpen className="size-5" />
        </span>
        <h3 className="mt-4 font-display text-lg font-bold text-cream">
          Belum ada AU tersimpan
        </h3>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-mist">
          Cerita yang kamu buat akan muncul di sini. Tersimpan lokal di
          perangkat ini, jadi tetap ada walau tab ditutup.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <Link
            href="#buat"
            className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-xs font-bold text-night transition hover:bg-white"
          >
            <Plus className="size-3.5" /> Buat AU pertama
          </Link>
          <Link
            href="/contoh"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-4 py-2 text-xs font-semibold text-cream transition hover:border-white/25"
          >
            Lihat contoh
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stories.map((story) => (
        <div key={story.id} className="group relative">
          <Link
            href={`/story/${story.id}`}
            className="block overflow-hidden rounded-3xl border border-white/10 bg-panel/60 transition hover:-translate-y-0.5 hover:border-white/25 hover:shadow-[0_24px_60px_-30px_rgba(139,92,246,0.6)]"
          >
            <div
              className="relative h-40 overflow-hidden"
              style={{
                background: story.coverThumb
                  ? undefined
                  : `linear-gradient(135deg, ${colorFor(story.title)}, ${colorFor(
                      `${story.title}-2`,
                    )})`,
              }}
            >
              {story.coverThumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={story.coverThumb}
                  alt=""
                  className="size-full object-cover transition duration-500 group-hover:scale-105"
                />
              ) : (
                <>
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.28),transparent_55%)]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/10 to-transparent" />
                  <span className="absolute bottom-3 left-4 font-display text-3xl font-black text-white/25">
                    AU
                  </span>
                </>
              )}
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap gap-1.5 p-3">
                {story.genres.slice(0, 2).map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full bg-black/45 px-2 py-0.5 text-[9px] font-bold text-white backdrop-blur"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </div>
            <div className="p-4">
              <h3 className="line-clamp-2 font-display text-[15px] font-bold leading-snug text-cream">
                {story.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-mist">
                {story.tagline}
              </p>
              <div className="mt-3 flex items-center justify-between text-[10px] text-mist/60">
                <span className="truncate">
                  {story.characters.slice(0, 3).join(" · ")}
                </span>
                <span className="shrink-0">{formatDate(story.createdAt)}</span>
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => handleDelete(story.id, story.title)}
            className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-black/50 text-white/70 opacity-0 backdrop-blur transition hover:bg-rose-500 hover:text-white group-hover:opacity-100"
            aria-label={`Hapus ${story.title}`}
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      ))}

      <Link
        href="#buat"
        className="flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-white/15 bg-white/[0.015] text-mist transition hover:border-violet/50 hover:text-cream"
      >
        <span className="grid size-10 place-items-center rounded-full border border-white/15">
          <Plus className="size-4" />
        </span>
        <span className="text-xs font-semibold">Buat AU baru</span>
        <span className="flex items-center gap-1 text-[10px] text-mist/50">
          <Sparkles className="size-3" /> butuh ~30 detik
        </span>
      </Link>
    </div>
  );
}
