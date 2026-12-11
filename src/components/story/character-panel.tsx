"use client";

import { Sparkles } from "lucide-react";
import type { Story } from "@/lib/types";
import { safeColor } from "@/lib/utils";
import { Avatar } from "./avatar";

export function CharacterPanel({ story }: { story: Story }) {
  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pink">
          Cast
        </p>
        <h2 className="mt-1 font-display text-xl font-bold text-cream">
          Karakter & dinamika
        </h2>
        <p className="mt-1 text-xs text-mist">
          {story.characters.length} karakter · {story.input.rating} ·{" "}
          {story.genres.join(" / ")}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {story.characters.map((character, index) => (
          <div
            key={`${character.name}-${index}`}
            className="group relative overflow-hidden rounded-3xl border border-white/10 bg-panel/50 p-5 transition hover:border-white/20"
          >
            <div
              className="pointer-events-none absolute -right-12 -top-12 size-32 rounded-full opacity-25 blur-2xl transition group-hover:opacity-40"
              style={{ background: safeColor(character.color) }}
            />
            <div className="relative flex items-start gap-3.5">
              <Avatar
                name={character.name}
                color={character.color}
                emoji={character.emoji}
                size="xl"
              />
              <div className="min-w-0 flex-1 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="font-display text-lg font-bold leading-tight text-cream">
                    {character.name}
                  </h3>
                  {index === 0 && (
                    <span className="rounded-full bg-amber/15 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-amber">
                      utama
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-mist">@{character.handle}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] text-mist">
                    {character.role}
                  </span>
                  <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] text-mist">
                    {character.age}
                  </span>
                </div>
              </div>
            </div>

            <p className="relative mt-4 text-xs leading-relaxed text-cream/80">
              {character.bio}
            </p>
            <div className="relative mt-3 rounded-2xl border border-white/[0.07] bg-black/20 px-3 py-2.5">
              <p className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.15em] text-mist/60">
                <Sparkles className="size-2.5" /> Sifat & kebiasaan
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-mist">
                {character.personality}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-3xl border border-white/10 bg-panel/40 p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-mist">
          Trope yang dipakai
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {story.tropes.length > 0 ? (
            story.tropes.map((trope) => (
              <span
                key={trope}
                className="rounded-full border border-violet/25 bg-violet/10 px-2.5 py-1 text-[10px] font-semibold text-violet"
              >
                {trope}
              </span>
            ))
          ) : (
            <span className="text-xs text-mist">Tidak ada trope khusus.</span>
          )}
        </div>
      </div>
    </div>
  );
}
