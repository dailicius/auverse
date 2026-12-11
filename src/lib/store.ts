"use client";

import { del, get, keys, set } from "idb-keyval";
import type { Story, StorySummary } from "./types";
import { isStory } from "./types";

const STORY_PREFIX = "auverse:story:";
const INDEX_KEY = "auverse:index";

export function summarize(story: Story, coverThumb?: string): StorySummary {
  return {
    id: story.id,
    title: story.title,
    tagline: story.tagline,
    createdAt: story.createdAt,
    genres: story.genres.slice(0, 3),
    characters: story.characters.slice(0, 4).map((c) => c.name),
    coverThumb,
  };
}

async function readIndex(): Promise<StorySummary[]> {
  const index = await get<StorySummary[]>(INDEX_KEY);
  return Array.isArray(index) ? index : [];
}

export async function listStories(): Promise<StorySummary[]> {
  const index = await readIndex();
  if (index.length > 0) {
    return [...index].sort((a, b) => b.createdAt - a.createdAt);
  }

  // Rebuild index bila data lama masih ada tetapi index hilang.
  const allKeys = await keys();
  const storyKeys = allKeys.filter(
    (key): key is string =>
      typeof key === "string" && key.startsWith(STORY_PREFIX),
  );
  const stories: StorySummary[] = [];
  for (const key of storyKeys) {
    const story = await get<Story>(key);
    if (isStory(story)) {
      stories.push(summarize(story, story.images?.cover));
    }
  }
  if (stories.length > 0) {
    await set(INDEX_KEY, stories);
  }
  return stories.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveStory(
  story: Story,
  coverThumb?: string,
): Promise<void> {
  await set(`${STORY_PREFIX}${story.id}`, story);
  const index = await readIndex();
  const existing = index.find((item) => item.id === story.id);
  if (existing) {
    Object.assign(existing, summarize(story, coverThumb ?? existing.coverThumb));
  } else {
    index.push(summarize(story, coverThumb));
  }
  await set(INDEX_KEY, index);
}

export async function getStory(id: string): Promise<Story | undefined> {
  if (!id) return undefined;
  const story = await get<Story>(`${STORY_PREFIX}${id}`);
  return isStory(story) ? story : undefined;
}

export async function deleteStory(id: string): Promise<void> {
  await del(`${STORY_PREFIX}${id}`);
  const index = await readIndex();
  await set(
    INDEX_KEY,
    index.filter((item) => item.id !== id),
  );
}
