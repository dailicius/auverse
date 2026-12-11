"use client";

import {
  ArrowLeft,
  Camera,
  CheckCheck,
  Link2,
  Mic,
  MoreHorizontal,
  Paperclip,
  Pause,
  Phone,
  Play,
  RotateCcw,
  Smile,
  Users,
  Video,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Character, Story } from "@/lib/types";
import { cn, initials, safeColor } from "@/lib/utils";

const WAVEFORM = [5, 9, 6, 13, 8, 15, 7, 11, 5, 9, 6, 12, 8, 5, 10, 6];

function characterByName(
  characters: Character[],
  name: string,
): Character | undefined {
  return characters.find((character) => character.name === name);
}

export function WhatsAppPanel({
  story,
  sceneIndex,
  onSceneChange,
}: {
  story: Story;
  sceneIndex: number;
  onSceneChange: (index: number) => void;
}) {
  const scene = story.scenes[sceneIndex] ?? story.scenes[0];
  const protagonist = story.characters[0];
  const [visible, setVisible] = useState(scene?.chat.length ?? 0);
  const [playing, setPlaying] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const messages = useMemo(() => scene?.chat ?? [], [scene]);
  const sceneImage = useMemo(() => {
    const item = story.gallery.find(
      (gallery) => gallery.sceneIndex === sceneIndex && story.images?.[gallery.id],
    );
    return item ? story.images?.[item.id] : undefined;
  }, [story.gallery, story.images, sceneIndex]);

  useEffect(() => {
    setVisible(scene?.chat.length ?? 0);
    setPlaying(false);
  }, [sceneIndex, scene?.chat.length]);

  useEffect(() => {
    if (!playing) return;
    if (visible >= messages.length) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible((value) => value + 1);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [playing, visible, messages.length]);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) {
      element.scrollTo({ top: element.scrollHeight, behavior: "smooth" });
    }
  }, [visible, sceneIndex, playing]);

  if (!scene) return null;

  const groupName =
    story.characters
      .slice(0, 3)
      .map((character) => character.name)
      .join(", ") || story.title;

  const shown = messages.slice(0, visible);

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-wa">
            Chat WhatsApp
          </p>
          <h2 className="mt-1 font-display text-lg font-bold text-cream">
            Scene {sceneIndex + 1} · {scene.title}
          </h2>
          <p className="mt-0.5 text-xs text-mist">{scene.setting}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (playing) {
                setPlaying(false);
              } else {
                if (visible >= messages.length) setVisible(0);
                setPlaying(true);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-wa px-3.5 py-2 text-xs font-bold text-[#04231a] transition hover:brightness-110"
          >
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
            {playing ? "Jeda" : "Putar chat"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setVisible(messages.length);
            }}
            className="grid size-9 place-items-center rounded-full border border-white/12 text-mist transition hover:text-cream"
            aria-label="Tampilkan semua pesan"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {story.scenes.map((item, index) => (
          <button
            key={`${item.title}-${index}`}
            type="button"
            onClick={() => onSceneChange(index)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
              index === sceneIndex
                ? "border-wa/50 bg-wa/15 text-wa"
                : "border-white/10 bg-white/[0.02] text-mist hover:border-white/25 hover:text-cream",
            )}
          >
            <span className="text-[9px] opacity-60">{index + 1}</span>
            <span className="max-w-[150px] truncate">{item.title}</span>
          </button>
        ))}
      </div>

      <div className="mx-auto w-full max-w-[430px]">
        <div className="overflow-hidden rounded-[2.4rem] border border-white/15 bg-[#05080d] p-2 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)]">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#0b141a]">
            {/* status bar */}
            <div className="relative flex items-center justify-between bg-[#1f2c34] px-5 pb-1 pt-2 text-[10px] font-semibold text-white/85">
              <span>21.07</span>
              <span className="absolute left-1/2 top-1.5 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
              <span className="flex items-center gap-1.5">
                <span className="flex items-end gap-0.5">
                  <span className="h-1 w-0.5 rounded-sm bg-white/80" />
                  <span className="h-1.5 w-0.5 rounded-sm bg-white/80" />
                  <span className="h-2 w-0.5 rounded-sm bg-white/80" />
                  <span className="h-2.5 w-0.5 rounded-sm bg-white/40" />
                </span>
                <span className="text-[8px]">5G</span>
                <span className="inline-block h-2.5 w-4 rounded-[3px] border border-white/70 p-[1.5px]">
                  <span className="block h-full w-2/3 rounded-[1px] bg-white/80" />
                </span>
              </span>
            </div>

            {/* chat header */}
            <div className="flex items-center gap-2.5 border-b border-black/30 bg-[#1f2c34] px-2.5 py-2.5">
              <ArrowLeft className="size-4 text-white/80" />
              <span className="relative">
                <span
                  className="grid size-9 place-items-center rounded-full text-[11px] font-extrabold text-white"
                  style={{
                    background: `linear-gradient(140deg, ${safeColor(
                      protagonist?.color,
                    )}, ${safeColor(protagonist?.color)}b3)`,
                  }}
                >
                  {initials(groupName)}
                </span>
                <span className="absolute -bottom-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-[#1f2c34] text-[8px]">
                  {protagonist?.emoji || "💬"}
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-semibold text-white">
                  {groupName}
                </p>
                <p className="truncate text-[9px] text-white/50">
                  {story.characters.length} anggota ·{" "}
                  {playing ? "sedang mengetik…" : "online"}
                </p>
              </div>
              <Video className="size-4 text-white/70" />
              <Phone className="size-3.5 text-white/70" />
              <MoreHorizontal className="size-4 text-white/70" />
            </div>

            {/* messages */}
            <div
              ref={scrollRef}
              className="wa-wallpaper h-[520px] overflow-y-auto px-3 py-3"
            >
              <div className="mx-auto mb-2 flex w-fit items-center gap-1 rounded-md bg-[#182229]/90 px-2 py-1 text-[8.5px] text-amber-200/80">
                <span>🔒</span> Pesan terenkripsi end-to-end
              </div>

              <div className="mx-auto mb-3 w-fit rounded-md bg-[#182229] px-2.5 py-1 text-[9px] text-white/60">
                {scene.setting}
              </div>

              {shown.map((message, index) => {
                if (message.kind === "system") {
                  return (
                    <div
                      key={index}
                      className="mx-auto my-2.5 w-fit max-w-[85%] rounded-md bg-[#182229]/90 px-2.5 py-1 text-center text-[9px] leading-snug text-white/60"
                    >
                      {message.text}
                    </div>
                  );
                }

                const mine = message.from === protagonist?.name;
                const sender = characterByName(story.characters, message.from);
                const senderColor = safeColor(sender?.color, "#8B5CF6");

                return (
                  <div
                    key={index}
                    className={cn(
                      "mb-2 flex animate-pop",
                      mine ? "justify-end" : "justify-start",
                    )}
                  >
                    <div
                      className={cn(
                        "relative max-w-[83%] rounded-lg px-2.5 py-1.5 text-[11px] leading-snug text-white/90 shadow-sm",
                        mine
                          ? "chat-tail-out rounded-tr-none bg-[#005c4b]"
                          : "chat-tail-in rounded-tl-none bg-[#202c33]",
                      )}
                    >
                      {!mine && (
                        <p
                          className="mb-0.5 text-[9.5px] font-bold"
                          style={{ color: senderColor }}
                        >
                          {message.from}
                        </p>
                      )}

                      {message.kind === "voice" ? (
                        <div className="flex min-w-[170px] items-center gap-2 py-1">
                          <span className="grid size-7 place-items-center rounded-full bg-white/15">
                            <Mic className="size-3.5" />
                          </span>
                          <span className="flex flex-1 items-center gap-[2px]">
                            {WAVEFORM.map((height, waveIndex) => (
                              <span
                                key={waveIndex}
                                className="w-[2px] rounded-full bg-white/45"
                                style={{ height: `${height}px` }}
                              />
                            ))}
                          </span>
                          <span className="text-[8px] text-white/50">0:14</span>
                        </div>
                      ) : message.kind === "sticker" ? (
                        <div className="py-1 text-4xl">{message.text}</div>
                      ) : message.kind === "image" ? (
                        <div className="w-[190px]">
                          {sceneImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={sceneImage}
                              alt={message.caption || "Gambar"}
                              className="mb-1.5 w-full rounded-md object-cover"
                            />
                          ) : (
                            <div className="mb-1.5 grid h-28 place-items-center rounded-md bg-gradient-to-br from-violet/40 via-pink/30 to-amber/25 text-2xl">
                              🖼️
                            </div>
                          )}
                          <p>{message.text}</p>
                          {message.caption && (
                            <p className="mt-0.5 text-[9px] text-white/55">
                              {message.caption}
                            </p>
                          )}
                        </div>
                      ) : message.kind === "link" ? (
                        <div>
                          <div className="mb-1 flex items-center gap-1 text-[9px] text-sky-300">
                            <Link2 className="size-2.5" /> tautan
                          </div>
                          <p>{message.text}</p>
                          {message.caption && (
                            <p className="mt-1 rounded border-l-2 border-sky-400/60 bg-black/20 px-2 py-1 text-[9px] text-white/60">
                              {message.caption}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">{message.text}</p>
                      )}

                      <p className="mt-0.5 flex items-center justify-end gap-1 text-[8px] text-white/45">
                        {message.time}
                        {mine && <CheckCheck className="size-2.5 text-sky-400" />}
                      </p>

                      {message.reaction && (
                        <span className="absolute -bottom-2 right-1 rounded-full border border-black/20 bg-[#233138] px-1.5 py-0.5 text-[9px] shadow">
                          {message.reaction}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {shown.length === 0 && (
                <p className="mx-auto mt-10 w-fit rounded-md bg-black/25 px-3 py-2 text-[10px] text-white/40">
                  Belum ada chat di scene ini.
                </p>
              )}

              {playing && visible < messages.length && (
                <div className="mb-2 flex items-center gap-1.5 pl-1 text-white/40">
                  <span className="flex gap-0.5">
                    <span className="size-1 animate-blink rounded-full bg-white/60" />
                    <span
                      className="size-1 animate-blink rounded-full bg-white/60"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="size-1 animate-blink rounded-full bg-white/60"
                      style={{ animationDelay: "300ms" }}
                    />
                  </span>
                  <span className="text-[8.5px]">seseorang sedang menulis…</span>
                </div>
              )}
            </div>

            {/* input bar */}
            <div className="flex items-center gap-2 border-t border-black/30 bg-[#0b141a] px-2.5 pb-4 pt-2">
              <div className="flex flex-1 items-center gap-2 rounded-full bg-[#202c33] px-3 py-2 text-[10px] text-white/35">
                <Smile className="size-3.5" />
                Ketik pesan
                <Paperclip className="ml-auto size-3.5" />
                <Camera className="size-3.5" />
              </div>
              <span className="grid size-8 place-items-center rounded-full bg-wa text-[#04231a]">
                <Mic className="size-3.5" />
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-mist/60">
          <Users className="size-3" />
          {story.characters
            .slice(0, 4)
            .map((character) => character.name)
            .join(" · ")}
        </div>
      </div>
    </div>
  );
}
