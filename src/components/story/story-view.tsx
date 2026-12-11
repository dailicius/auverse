"use client";

import {
  AtSign,
  BookOpen,
  Download,
  Image as ImageIcon,
  Loader2,
  MessageCircle,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { deleteStory, getStory, saveStory } from "@/lib/store";
import type { Story } from "@/lib/types";
import {
  cn,
  downloadDataUrl,
  formatDate,
  makeThumbnail,
  parseApiJson,
  slugFilename,
} from "@/lib/utils";
import { Avatar } from "./avatar";
import { CharacterPanel } from "./character-panel";
import { ExportMenu } from "./export-menu";
import {
  buildGalleryTasks,
  GalleryPanel,
  type GalleryTask,
} from "./gallery-panel";
import { PlotPanel } from "./plot-panel";
import { WhatsAppPanel } from "./whatsapp-panel";
import { TwitterPanel } from "./twitter-panel";

type Tab = "alur" | "chat" | "twitter" | "karakter" | "galeri";

const TABS: Array<{ id: Tab; label: string; icon: typeof BookOpen }> = [
  { id: "alur", label: "Alur", icon: BookOpen },
  { id: "chat", label: "Chat WA", icon: MessageCircle },
  { id: "twitter", label: "Twitter", icon: AtSign },
  { id: "karakter", label: "Karakter", icon: Users },
  { id: "galeri", label: "Galeri", icon: ImageIcon },
];

export function StoryLoader({ id }: { id: string }) {
  const [status, setStatus] = useState<"loading" | "ready" | "missing">(
    "loading",
  );
  const [story, setStory] = useState<Story | null>(null);

  useEffect(() => {
    let active = true;
    getStory(id)
      .then((result) => {
        if (!active) return;
        if (result) {
          setStory(result);
          setStatus("ready");
        } else {
          setStatus("missing");
        }
      })
      .catch(() => {
        if (active) setStatus("missing");
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (status === "loading") {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 py-10">
        <div className="h-5 w-40 animate-pulse rounded-full bg-white/[0.06]" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
          <div className="aspect-[3/4] animate-pulse rounded-3xl border border-white/5 bg-white/[0.03]" />
          <div className="space-y-4">
            <div className="h-6 w-32 animate-pulse rounded-full bg-white/[0.06]" />
            <div className="h-14 w-4/5 animate-pulse rounded-2xl bg-white/[0.06]" />
            <div className="h-4 w-full animate-pulse rounded-full bg-white/[0.04]" />
            <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/[0.04]" />
            <div className="h-36 w-full animate-pulse rounded-3xl bg-white/[0.03]" />
          </div>
        </div>
      </div>
    );
  }

  if (status === "missing" || !story) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center px-5 text-center">
        <span className="grid size-14 place-items-center rounded-3xl border border-white/10 bg-panel text-mist">
          <BookOpen className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-cream">
          Cerita tidak ditemukan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-mist">
          AUverse menyimpan cerita secara lokal di browser ini. Kalau kamu
          membukanya dari perangkat atau browser lain, ceritanya tidak ikut
          pindah.
        </p>
        <Link
          href="/#karya"
          className="mt-6 rounded-full bg-cream px-5 py-2.5 text-xs font-bold text-night transition hover:bg-white"
        >
          Lihat karya tersimpan
        </Link>
      </div>
    );
  }

  return <StoryView initialStory={story} />;
}

export function StoryView({ initialStory }: { initialStory: Story }) {
  const router = useRouter();
  const [story, setStory] = useState<Story>(initialStory);
  const [tab, setTab] = useState<Tab>("alur");
  const [chatScene, setChatScene] = useState(0);
  const [twitterScene, setTwitterScene] = useState<number | "all">("all");
  const [generatingKey, setGeneratingKey] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const storyRef = useRef<Story>(initialStory);
  const queueRef = useRef<GalleryTask[]>([]);
  const runningRef = useRef(false);
  const stopRef = useRef(false);
  const autoRef = useRef(false);

  const tasks = buildGalleryTasks(story);
  const done = tasks.filter((task) => story.images?.[task.key]).length;
  const cover = story.images?.cover;

  useEffect(() => {
    document.title = `${story.title} · AUverse`;
  }, [story.title]);

  useEffect(() => {
    storyRef.current = story;
  }, [story]);

  async function generateOne(task: GalleryTask): Promise<boolean> {
    setGeneratingKey(task.key);
    setImageError(null);

    try {
      const response = await fetch("/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: task.prompt,
          aspectRatio: task.aspectRatio,
        }),
      });
      const payload = await parseApiJson<{
        dataUrl?: string;
        error?: string;
      }>(response);
      if (!response.ok || !payload.dataUrl) {
        throw new Error(payload.error || "Gagal membuat gambar.");
      }

      const current = storyRef.current;
      const updated: Story = {
        ...current,
        images: { ...current.images, [task.key]: payload.dataUrl },
      };
      storyRef.current = updated;
      setStory(updated);

      let thumb: string | undefined;
      if (task.key === "cover") {
        thumb = await makeThumbnail(payload.dataUrl);
      }
      await saveStory(updated, thumb);
      return true;
    } catch (error) {
      setImageError(
        error instanceof Error ? error.message : "Gagal membuat gambar.",
      );
      return false;
    } finally {
      setGeneratingKey(null);
    }
  }

  async function runQueue() {
    if (runningRef.current) return;
    runningRef.current = true;
    setRunning(true);

    try {
      while (!stopRef.current && queueRef.current.length > 0) {
        const task = queueRef.current.shift();
        if (!task) break;
        const ok = await generateOne(task);
        if (!ok) {
          queueRef.current = [];
          break;
        }
        // Jeda kecil supaya tidak menabrak rate limit gambar Gemini.
        if (!stopRef.current && queueRef.current.length > 0) {
          await new Promise((resolve) => window.setTimeout(resolve, 1500));
        }
      }
    } finally {
      runningRef.current = false;
      queueRef.current = [];
      setRunning(false);
      setGeneratingKey(null);
      stopRef.current = false;
    }
  }

  function enqueue(items: GalleryTask[]) {
    if (items.length === 0 || runningRef.current) return;
    stopRef.current = false;
    queueRef.current = [...items];
    void runQueue();
  }

  function handleGenerate(task: GalleryTask) {
    setTab("galeri");
    enqueue([task]);
  }

  function handleGenerateAll() {
    const missing = tasks.filter((task) => !storyRef.current.images?.[task.key]);
    enqueue(missing);
  }

  function handleStop() {
    stopRef.current = true;
    queueRef.current = [];
  }

  useEffect(() => {
    if (autoRef.current) return;
    if (story.input.imageCount === 0) return;

    const missing = buildGalleryTasks(story).filter(
      (task) => !story.images?.[task.key],
    );
    if (missing.length === 0) return;

    const storageKey = `auverse:autoimages:${story.id}`;
    try {
      if (sessionStorage.getItem(storageKey)) return;
    } catch {
      /* sessionStorage bisa diblokir */
    }

    autoRef.current = true;
    const timer = window.setTimeout(() => {
      try {
        if (sessionStorage.getItem(storageKey)) return;
        sessionStorage.setItem(storageKey, "1");
      } catch {
        /* sessionStorage bisa diblokir */
      }
      enqueue(missing);
    }, 700);
    return () => {
      window.clearTimeout(timer);
      autoRef.current = false;
    };
    // sengaja hanya sekali per cerita
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story.id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Hapus "${story.title}" dari perangkat ini? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!confirmed) return;
    await deleteStory(story.id);
    router.push("/");
  }

  function focusContent() {
    window.setTimeout(() => {
      document.getElementById("story-tabs")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  }

  function openChat(sceneIndex: number) {
    setChatScene(sceneIndex);
    setTab("chat");
    focusContent();
  }

  function openTwitter(sceneIndex: number) {
    setTwitterScene(sceneIndex);
    setTab("twitter");
    focusContent();
  }

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,rgba(139,92,246,0.14),transparent)]" />

      <main className="relative mx-auto w-full max-w-6xl px-5 pb-24 pt-8">
        <div className="mb-5 flex items-center justify-between gap-3 text-[11px] text-mist">
          <div className="flex items-center gap-1.5">
            <Link href="/" className="hover:text-cream">
              Beranda
            </Link>
            <span className="text-mist/30">/</span>
            <Link href="/#karya" className="hover:text-cream">
              Karya
            </Link>
            <span className="text-mist/30">/</span>
            <span className="max-w-[180px] truncate text-cream/80">
              {story.title}
            </span>
          </div>
          <span className="hidden items-center gap-1 text-[10px] text-mist/60 sm:flex">
            <Sparkles className="size-3 text-violet" /> dibuat dengan Gemini
          </span>
        </div>

        <section className="grid gap-6 lg:grid-cols-[300px_1fr] lg:gap-8">
          <div className="mx-auto w-full max-w-[320px] lg:mx-0">
            <div className="group relative aspect-[3/4] overflow-hidden rounded-[28px] border border-white/12 bg-gradient-to-br from-violet/30 via-panel to-pink/25 shadow-[0_40px_100px_-40px_rgba(139,92,246,0.7)]">
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cover}
                  alt={`Sampul ${story.title}`}
                  className="size-full object-cover"
                />
              ) : (
                <div className="relative flex size-full flex-col items-center justify-center gap-3 overflow-hidden p-6 text-center">
                  <span className="absolute inset-0 bg-grid opacity-25" />
                  <span className="pointer-events-none absolute -left-12 -top-12 size-48 rounded-full bg-white/10 blur-3xl" />
                  <span className="pointer-events-none absolute -bottom-16 -right-10 size-52 rounded-full bg-black/25 blur-3xl" />
                  <span className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 font-display text-[120px] font-black leading-none text-white/[0.07]">
                    AU
                  </span>

                  <span className="relative flex -space-x-2">
                    {story.characters.slice(0, 4).map((character) => (
                      <Avatar
                        key={character.name}
                        name={character.name}
                        color={character.color}
                        emoji={character.emoji}
                        size="md"
                        className="ring-2 ring-night/60"
                      />
                    ))}
                  </span>

                  <span className="relative mt-2 grid size-12 place-items-center rounded-2xl border border-white/15 bg-black/25 text-white/85 backdrop-blur">
                    {generatingKey === "cover" ? (
                      <Loader2 className="size-5 animate-spin" />
                    ) : (
                      <ImageIcon className="size-5" />
                    )}
                  </span>
                  <p className="relative text-xs font-semibold text-cream/90">
                    {generatingKey === "cover"
                      ? "Melukis sampul…"
                      : story.input.imageCount === 0
                        ? "Tanpa sampul AI"
                        : "Sampul belum dibuat"}
                  </p>
                  <p className="relative max-w-[190px] text-[10px] leading-relaxed text-mist/70">
                    {story.title}
                  </p>
                  {story.input.imageCount > 0 && !running && (
                    <button
                      type="button"
                      onClick={() =>
                        handleGenerate({
                          key: "cover",
                          label: story.cover.label,
                          prompt: story.cover.prompt,
                          aspectRatio: "3:4",
                          sceneIndex: null,
                        })
                      }
                      className="relative rounded-full bg-white/12 px-3.5 py-1.5 text-[10px] font-bold text-cream transition hover:bg-white/20"
                    >
                      Buat sampul
                    </button>
                  )}
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                <p className="text-[10px] font-semibold text-white/80">
                  {story.cover.label}
                </p>
                {cover && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadDataUrl(
                        cover,
                        `${slugFilename(story.title)}-cover.jpg`,
                      )
                    }
                    className="grid size-8 place-items-center rounded-full bg-black/40 text-white/80 backdrop-blur transition hover:bg-black/70"
                    aria-label="Unduh sampul"
                  >
                    <Download className="size-3.5" />
                  </button>
                )}
              </div>
            </div>

            {running && (
              <div className="mt-3 rounded-2xl border border-violet/25 bg-violet/10 p-3">
                <div className="flex items-center justify-between text-[10px] text-cream">
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="size-3 animate-spin text-violet" />
                    {generatingKey === "cover"
                      ? "Sampul…"
                      : generatingKey
                        ? "Ilustrasi…"
                        : "Menyiapkan…"}
                  </span>
                  <span className="text-mist">
                    {done}/{tasks.length}
                  </span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet to-pink transition-all duration-500"
                    style={{
                      width: `${tasks.length ? Math.max(6, (done / tasks.length) * 100) : 0}%`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleStop}
                  className="mt-2 text-[9px] font-semibold text-mist underline decoration-white/20 hover:text-cream"
                >
                  Hentikan pembuatan gambar
                </button>
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              {story.genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full border border-violet/25 bg-violet/10 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wide text-violet"
                >
                  {genre}
                </span>
              ))}
              <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[9.5px] font-semibold text-mist">
                {story.input.rating}
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[9.5px] font-semibold text-mist">
                {story.input.language === "id" ? "Indonesia" : "English"}
              </span>
            </div>

            <h1 className="mt-3 font-display text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-cream sm:text-4xl lg:text-[44px]">
              {story.title}
            </h1>
            {story.tagline && (
              <p className="mt-2 text-pretty text-sm font-medium text-mist sm:text-base">
                {story.tagline}
              </p>
            )}

            <p className="mt-4 max-w-2xl text-pretty text-[13px] leading-relaxed text-cream/75 sm:text-sm">
              {story.synopsis}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] text-mist/70">
              <span>{formatDate(story.createdAt)}</span>
              <span className="flex items-center gap-1">
                <BookOpen className="size-3" /> {story.scenes.length} scene
              </span>
              <span className="flex items-center gap-1 text-wa">
                <MessageCircle className="size-3" />
                {story.scenes.reduce((total, scene) => total + scene.chat.length, 0)} chat
              </span>
              <span className="flex items-center gap-1 text-x">
                <AtSign className="size-3" />
                {story.scenes.reduce((total, scene) => total + scene.tweets.length, 0)} cuitan
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex -space-x-2">
                {story.characters.map((character) => (
                  <Avatar
                    key={character.name}
                    name={character.name}
                    color={character.color}
                    size="sm"
                    className="ring-2 ring-night"
                  />
                ))}
              </div>
              <p className="text-[11px] text-mist">
                {story.characters.map((character) => character.name).join(" · ")}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setChatScene(0);
                  setTab("chat");
                  focusContent();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-wa px-4 py-2.5 text-xs font-bold text-[#04231a] transition hover:brightness-110"
              >
                <MessageCircle className="size-3.5" /> Buka chat
              </button>
              <button
                type="button"
                onClick={() => {
                  setTwitterScene("all");
                  setTab("twitter");
                  focusContent();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-x px-4 py-2.5 text-xs font-bold text-white transition hover:brightness-110"
              >
                <AtSign className="size-3.5" /> Timeline
              </button>
              <ExportMenu story={story} />
              <button
                type="button"
                onClick={handleDelete}
                className="grid size-9 place-items-center rounded-full border border-white/10 text-mist transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-300"
                aria-label="Hapus cerita"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>

            {imageError && (
              <div className="mt-4 rounded-2xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 text-[11px] leading-relaxed text-rose-100">
                {imageError}
                <button
                  type="button"
                  onClick={() => setTab("galeri")}
                  className="ml-1.5 font-bold underline"
                >
                  Buka galeri
                </button>
                {!running && (
                  <button
                    type="button"
                    onClick={() => {
                      setTab("galeri");
                      handleGenerateAll();
                    }}
                    className="ml-1.5 font-bold underline"
                  >
                    Coba lagi
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        <div id="story-tabs" className="no-print sticky top-16 z-30 -mx-5 mt-8 scroll-mt-20 border-y border-white/[0.07] bg-night/80 px-5 backdrop-blur-xl">
          <div className="no-scrollbar flex gap-1 overflow-x-auto py-2">
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-bold transition",
                    active
                      ? "bg-cream text-night"
                      : "text-mist hover:bg-white/[0.05] hover:text-cream",
                  )}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                  {item.id === "galeri" && tasks.length > 0 && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[8px]",
                        active
                          ? "bg-night/10 text-night"
                          : "bg-white/10 text-mist",
                      )}
                    >
                      {done}/{tasks.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <section className="pt-8">
          {tab === "alur" && (
            <PlotPanel
              story={story}
              onOpenChat={openChat}
              onOpenTwitter={openTwitter}
            />
          )}
          {tab === "chat" && (
            <WhatsAppPanel
              story={story}
              sceneIndex={chatScene}
              onSceneChange={setChatScene}
            />
          )}
          {tab === "twitter" && (
            <TwitterPanel
              story={story}
              sceneIndex={twitterScene}
              onSceneChange={setTwitterScene}
            />
          )}
          {tab === "karakter" && <CharacterPanel story={story} />}
          {tab === "galeri" && (
            <GalleryPanel
              story={story}
              generatingKey={generatingKey}
              error={imageError}
              onGenerate={handleGenerate}
              onGenerateAll={handleGenerateAll}
              onStop={handleStop}
            />
          )}
        </section>
      </main>
    </div>
  );
}
