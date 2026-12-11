"use client";

import {
  AtSign,
  BarChart2,
  Bookmark,
  Heart,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Repeat2,
  Share,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { Character, Story, Tweet } from "@/lib/types";
import { colorFor, cn, formatNumber } from "@/lib/utils";
import { Avatar } from "./avatar";

function renderTweetText(text: string) {
  const parts = text.split(/(#[\p{L}\p{N}_]+|@[A-Za-z0-9_]+)/gu);
  return parts.map((part, index) =>
    part.startsWith("#") || part.startsWith("@") ? (
      <span key={index} className="text-x hover:underline">
        {part}
      </span>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

function findCharacter(
  characters: Character[],
  name: string,
): Character | undefined {
  return characters.find((character) => character.name === name);
}

export function TwitterPanel({
  story,
  sceneIndex,
  onSceneChange,
}: {
  story: Story;
  sceneIndex: number | "all";
  onSceneChange: (index: number | "all") => void;
}) {
  const [feedTab, setFeedTab] = useState<"foryou" | "following">("foryou");
  const protagonist = story.characters[0];

  const entries = useMemo(() => {
    const result: Array<{
      tweet: Tweet;
      sceneIndex: number;
      sceneTitle: string;
      isFirst: boolean;
    }> = [];
    story.scenes.forEach((scene, index) => {
      if (sceneIndex !== "all" && sceneIndex !== index) return;
      scene.tweets.forEach((tweet, tweetIndex) => {
        result.push({
          tweet,
          sceneIndex: index,
          sceneTitle: scene.title,
          isFirst: tweetIndex === 0,
        });
      });
    });
    return result;
  }, [story.scenes, sceneIndex]);

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-x">
            Timeline Twitter
          </p>
          <h2 className="mt-1 font-display text-lg font-bold text-cream">
            {sceneIndex === "all"
              ? "Semua cuitan"
              : `Scene ${sceneIndex + 1} · ${story.scenes[sceneIndex]?.title}`}
          </h2>
        </div>
        <span className="flex items-center gap-1.5 rounded-full border border-x/25 bg-x/10 px-3 py-1.5 text-[10px] font-semibold text-x">
          <Sparkles className="size-3" />
          {entries.length} cuitan
        </span>
      </div>

      <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => onSceneChange("all")}
          className={cn(
            "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
            sceneIndex === "all"
              ? "border-x/50 bg-x/15 text-x"
              : "border-white/10 bg-white/[0.02] text-mist hover:border-white/25 hover:text-cream",
          )}
        >
          Semua
        </button>
        {story.scenes.map((scene, index) => (
          <button
            key={`${scene.title}-${index}`}
            type="button"
            onClick={() => onSceneChange(index)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
              sceneIndex === index
                ? "border-x/50 bg-x/15 text-x"
                : "border-white/10 bg-white/[0.02] text-mist hover:border-white/25 hover:text-cream",
            )}
          >
            <span className="text-[9px] opacity-60">{index + 1}</span>
            <span className="max-w-[150px] truncate">{scene.title}</span>
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-black/40">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4">
          <div className="flex">
            {[
              { id: "foryou" as const, label: "Untuk Kamu" },
              { id: "following" as const, label: "Mengikuti" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFeedTab(tab.id)}
                className={cn(
                  "relative px-3 py-3.5 text-[12px] font-semibold transition",
                  feedTab === tab.id
                    ? "text-cream"
                    : "text-mist/60 hover:text-mist",
                )}
              >
                {tab.label}
                {feedTab === tab.id && (
                  <span className="absolute inset-x-2 bottom-0 h-1 rounded-full bg-x" />
                )}
              </button>
            ))}
          </div>
          <AtSign className="size-3.5 text-mist/50" />
        </div>

        <div className="flex gap-3 border-b border-white/[0.07] px-4 py-3.5">
          <Avatar
            name={protagonist?.name || "AU"}
            color={protagonist?.color}
            size="sm"
          />
          <div className="flex-1">
            <p className="text-[13px] text-mist/50">
              Apa yang terjadi?!
            </p>
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-3 text-x/80">
                <ImageIcon className="size-3.5" />
                <MapPin className="size-3.5" />
                <span className="text-[11px] font-bold">GIF</span>
              </div>
              <span className="rounded-full bg-x/50 px-3 py-1 text-[10px] font-bold text-white/70">
                Posting
              </span>
            </div>
          </div>
        </div>

        {entries.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm text-mist">Belum ada cuitan di scene ini.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.07]">
            {entries.map(({ tweet, sceneIndex: entryScene, isFirst }, index) => {
              const character = findCharacter(story.characters, tweet.author);
              const verified = Boolean(character);
              const imageItem = isFirst
                ? story.gallery.find(
                    (item) =>
                      item.sceneIndex === entryScene &&
                      story.images?.[item.id],
                  )
                : undefined;
              const image = imageItem ? story.images?.[imageItem.id] : undefined;

              return (
                <article
                  key={`${entryScene}-${index}`}
                  className="group/feed px-4 py-3.5 transition hover:bg-white/[0.02]"
                >
                  <div className="flex gap-3">
                    <Avatar
                      name={tweet.author}
                      color={
                        character?.color || colorFor(tweet.author)
                      }
                      emoji={index === 0 ? character?.emoji : undefined}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-[12px]">
                        <span className="truncate font-bold text-cream">
                          {tweet.author}
                        </span>
                        {verified && (
                          <span className="grid size-3.5 shrink-0 place-items-center rounded-full bg-x text-[7px] font-black text-white">
                            ✓
                          </span>
                        )}
                        <span className="truncate text-mist/60">
                          @{tweet.handle}
                        </span>
                        <span className="text-mist/40">·</span>
                        <span className="shrink-0 text-mist/60">{tweet.time}</span>
                        <MoreHorizontal className="ml-auto size-3.5 shrink-0 text-mist/40" />
                      </div>

                      <p className="mt-1 whitespace-pre-wrap text-[12.5px] leading-relaxed text-cream/90">
                        {renderTweetText(tweet.text)}
                      </p>

                      {image && (
                        <figure className="mt-2.5 overflow-hidden rounded-2xl border border-white/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={image}
                            alt={imageItem?.label || "Ilustrasi adegan"}
                            className="w-full object-cover"
                          />
                          {tweet.imageCaption && (
                            <figcaption className="bg-white/[0.03] px-3 py-2 text-[10px] text-mist">
                              {tweet.imageCaption}
                            </figcaption>
                          )}
                        </figure>
                      )}

                      {!image && tweet.imageCaption && (
                        <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[10px] text-mist">
                          <ImageIcon className="size-3.5 text-x" />
                          {tweet.imageCaption}
                        </div>
                      )}

                      <div className="mt-2.5 flex items-center justify-between pr-2 text-[10.5px] text-mist/50">
                        <button className="flex items-center gap-1 transition hover:text-x">
                          <MessageCircle className="size-3.5" />
                          {formatNumber(tweet.replies)}
                        </button>
                        <button className="flex items-center gap-1 transition hover:text-emerald-400">
                          <Repeat2 className="size-3.5" />
                          {formatNumber(tweet.retweets)}
                        </button>
                        <button className="flex items-center gap-1 transition hover:text-rose-400">
                          <Heart className="size-3.5" />
                          {formatNumber(tweet.likes)}
                        </button>
                        <button className="flex items-center gap-1 transition hover:text-x">
                          <BarChart2 className="size-3.5" />
                          {formatNumber(Math.round(tweet.likes / 8))}
                        </button>
                        <Bookmark className="size-3.5 transition hover:text-x" />
                        <Share className="size-3.5 transition hover:text-x" />
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="border-t border-white/[0.07] px-4 py-3 text-center text-[10px] text-mist/40">
          Akhir timeline · cuitan digenerate AI
        </div>
      </div>

      <p className="mt-3 text-center text-[10px] text-mist/50">
        {story.characters
          .map((character) => `@${character.handle}`)
          .join(" · ")}
      </p>
    </div>
  );
}
