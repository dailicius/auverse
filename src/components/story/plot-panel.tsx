"use client";

import {
  AtSign,
  BookOpen,
  ChevronDown,
  MapPin,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import type { Story } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PlotPanel({
  story,
  onOpenChat,
  onOpenTwitter,
}: {
  story: Story;
  onOpenChat: (index: number) => void;
  onOpenTwitter: (index: number) => void;
}) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-6 rounded-3xl border border-violet/20 bg-violet/[0.06] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border border-violet/30 bg-violet/15 text-violet">
            <BookOpen className="size-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-violet">
              Dunia cerita
            </p>
            <p className="mt-1 text-sm leading-relaxed text-cream/90">
              {story.universe}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-mist">
              <span className="rounded-full border border-white/10 px-2 py-0.5">
                Rating {story.input.rating}
              </span>
              <span className="rounded-full border border-white/10 px-2 py-0.5">
                {story.input.length === "pendek"
                  ? "Cerita pendek"
                  : story.input.length === "sedang"
                    ? "Cerita sedang"
                    : "Cerita panjang"}
              </span>
              <span className="rounded-full border border-white/10 px-2 py-0.5">
                {story.scenes.length} scene
              </span>
              {story.warning !== "Tidak ada" && (
                <span className="rounded-full border border-amber/20 bg-amber/10 px-2 py-0.5 text-amber">
                  ⚠ {story.warning}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="relative">
        <div className="absolute bottom-10 left-[19px] top-2 w-px bg-gradient-to-b from-violet/60 via-white/10 to-transparent sm:left-[23px]" />

        <div className="space-y-4">
          {story.scenes.map((scene, index) => {
            const expanded = open === index;
            const sceneImageItem = story.gallery.find(
              (item) => item.sceneIndex === index && story.images?.[item.id],
            );
            const sceneImage = sceneImageItem
              ? story.images?.[sceneImageItem.id]
              : undefined;

            return (
              <div key={`${scene.title}-${index}`} className="relative pl-12 sm:pl-16">
                <span className="absolute left-0 top-5 grid size-10 place-items-center rounded-full border border-white/15 bg-panel font-display text-[11px] font-bold text-mist sm:size-12 sm:text-xs">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div
                  className={cn(
                    "overflow-hidden rounded-3xl border bg-panel/50 transition",
                    expanded ? "border-violet/30" : "border-white/10",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(expanded ? null : index)}
                    className="flex w-full items-start gap-3 p-4 text-left sm:p-5"
                    aria-expanded={expanded}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-violet/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-violet">
                          Scene {index + 1}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-mist/60">
                          <MapPin className="size-2.5" />
                          {scene.setting}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-base font-bold leading-snug text-cream sm:text-lg">
                        {scene.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-mist">
                        {scene.summary}
                      </p>
                      <div className="mt-2.5 flex items-center gap-3 text-[10px] text-mist/60">
                        <span className="flex items-center gap-1">
                          <MessageCircle className="size-3" /> {scene.chat.length}
                        </span>
                        <span className="flex items-center gap-1">
                          <AtSign className="size-3" /> {scene.tweets.length}
                        </span>
                        <span>{expanded ? "Tutup narasi" : "Baca narasi"}</span>
                      </div>
                    </div>
                    {sceneImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={sceneImage}
                        alt={sceneImageItem?.label || scene.title}
                        className="hidden h-20 w-16 shrink-0 rounded-xl object-cover sm:block"
                      />
                    )}
                    <ChevronDown
                      className={cn(
                        "mt-1 size-4 shrink-0 text-mist transition",
                        expanded && "rotate-180 text-violet",
                      )}
                    />
                  </button>

                  {expanded && (
                    <div className="animate-fade-up border-t border-white/[0.07] px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
                      <div className="space-y-3 text-[13px] leading-relaxed text-cream/80">
                        {scene.narration
                          .split(/\n{2,}|\n/)
                          .filter((paragraph) => paragraph.trim())
                          .map((paragraph, paragraphIndex) => (
                            <p key={paragraphIndex}>{paragraph.trim()}</p>
                          ))}
                      </div>

                      {sceneImage && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={sceneImage}
                          alt={sceneImageItem?.label || scene.title}
                          className="mt-4 w-full rounded-2xl border border-white/10 object-cover"
                        />
                      )}

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenChat(index)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-wa/15 px-3 py-1.5 text-[10px] font-bold text-wa transition hover:bg-wa/25"
                        >
                          <MessageCircle className="size-3" /> Buka chat scene ini
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenTwitter(index)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-x/15 px-3 py-1.5 text-[10px] font-bold text-x transition hover:bg-x/25"
                        >
                          <AtSign className="size-3" /> Lihat timeline
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative mt-6 overflow-hidden rounded-3xl border border-violet/25 bg-gradient-to-br from-violet/20 via-panel to-pink/10 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-pink/20 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-cream/80">
            <Sparkles className="size-3 text-amber" /> Ending
          </span>
          <h3 className="mt-3 font-display text-2xl font-extrabold text-cream">
            {story.ending.title}
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-cream/75">
            {story.ending.summary}
          </p>
          <p className="mt-4 border-l-2 border-pink/60 pl-3 text-xs italic leading-relaxed text-pink-100/80">
            {story.ending.note}
          </p>
        </div>
      </div>
    </div>
  );
}
