import type { Story } from "./types";
import { formatDate, initials, safeColor, slugFilename } from "./utils";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function paragraphs(value: string): string {
  return value
    .split(/\n{2,}|\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `<p>${escapeHtml(part)}</p>`)
    .join("");
}

export function storyJson(story: Story, includeImages: boolean): string {
  const payload = includeImages ? story : { ...story, images: undefined };
  return JSON.stringify(payload, null, 2);
}

export function storyFilename(story: Story): string {
  return slugFilename(story.title);
}

export function storyToHtml(story: Story): string {
  const images = story.images ?? {};
  const cover = images.cover;
  const protagonist = story.characters[0]?.name;

  const characters = story.characters
    .map(
      (character) => `
        <div class="character">
          <div class="avatar" style="background:${safeColor(character.color)}">${escapeHtml(
            initials(character.name),
          )}</div>
          <div>
            <strong>${escapeHtml(character.name)}</strong>
            <span class="muted">@${escapeHtml(character.handle)} · ${escapeHtml(
              character.role,
            )}</span>
            <p>${escapeHtml(character.bio)}</p>
          </div>
        </div>`,
    )
    .join("");

  const scenes = story.scenes
    .map((scene, index) => {
      const galleryItem = story.gallery.find(
        (item) => item.sceneIndex === index && images[item.id],
      );
      const sceneImage = galleryItem ? images[galleryItem.id] : undefined;

      const chat = scene.chat
        .map((message) => {
          if (message.kind === "system") {
            return `<div class="system">${escapeHtml(message.text)}</div>`;
          }
          const mine = message.from === protagonist;
          const reaction = message.reaction
            ? `<span class="reaction">${escapeHtml(message.reaction)}</span>`
            : "";
          return `<div class="msg ${mine ? "mine" : "theirs"}">
            ${mine ? "" : `<span class="sender">${escapeHtml(message.from)}</span>`}
            <div class="bubble">${escapeHtml(message.text)}${
              message.caption ? `<small>${escapeHtml(message.caption)}</small>` : ""
            }</div>
            <span class="time">${escapeHtml(message.time)}${mine ? " ✓✓" : ""}</span>
            ${reaction}
          </div>`;
        })
        .join("");

      const tweets = scene.tweets
        .map(
          (tweet) => `<div class="tweet">
            <div class="avatar small" style="background:${safeColor(
              story.characters.find((c) => c.name === tweet.author)?.color,
            )}">${escapeHtml(initials(tweet.author))}</div>
            <div class="tweet-body">
              <div><strong>${escapeHtml(tweet.author)}</strong> <span class="muted">@${escapeHtml(
                tweet.handle,
              )} · ${escapeHtml(tweet.time)}</span></div>
              <p>${escapeHtml(tweet.text)}</p>
              <div class="muted">${tweet.replies} balasan · ${tweet.retweets} repost · ${tweet.likes} suka</div>
            </div>
          </div>`,
        )
        .join("");

      return `<section class="scene">
        <div class="scene-head">
          <span class="chapter">Scene ${index + 1}</span>
          <h3>${escapeHtml(scene.title)}</h3>
          <p class="muted">${escapeHtml(scene.setting)}</p>
        </div>
        <div class="narration">${paragraphs(scene.narration)}</div>
        ${sceneImage ? `<img class="scene-image" src="${sceneImage}" alt="${escapeHtml(scene.title)}" />` : ""}
        <h4>Chat WhatsApp</h4>
        <div class="chat">${chat || '<p class="muted">Tidak ada chat.</p>'}</div>
        <h4>Timeline</h4>
        <div class="timeline">${tweets || '<p class="muted">Tidak ada cuitan.</p>'}</div>
      </section>`;
    })
    .join("");

  const gallery = story.gallery
    .filter((item) => images[item.id])
    .map(
      (item) => `<figure>
        <img src="${images[item.id]}" alt="${escapeHtml(item.label)}" />
        <figcaption>${escapeHtml(item.label)}</figcaption>
      </figure>`,
    )
    .join("");

  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(story.title)} — AUverse</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin:0; background:#f5f4fb; color:#171421; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; line-height:1.65; }
  .page { max-width: 820px; margin: 0 auto; padding: 32px 20px 80px; }
  .cover { width:100%; border-radius:24px; display:block; margin-bottom:28px; box-shadow:0 30px 80px rgba(40,20,90,.18); }
  h1 { font-size: clamp(30px, 6vw, 52px); line-height:1.05; margin: 0 0 12px; letter-spacing:-.03em; }
  h2 { font-size: 26px; margin: 48px 0 18px; letter-spacing:-.02em; }
  h3 { margin: 4px 0 4px; font-size: 22px; }
  h4 { margin: 24px 0 10px; font-size: 13px; text-transform:uppercase; letter-spacing:.14em; color:#6d6584; }
  .tagline { font-size: 20px; color:#5b5372; margin: 0 0 20px; }
  .muted { color:#7a7390; font-size: 13px; }
  .chips { display:flex; flex-wrap:wrap; gap:8px; margin: 18px 0; }
  .chip { border:1px solid #ded9ee; background:#fff; padding:5px 11px; border-radius:999px; font-size:12px; font-weight:600; }
  .card { background:#fff; border:1px solid #e7e3f3; border-radius:20px; padding:22px 24px; margin:16px 0; }
  .character { display:flex; gap:14px; align-items:flex-start; padding:14px 0; border-bottom:1px solid #efecf8; }
  .character:last-child { border-bottom:0; }
  .character p { margin:4px 0 0; font-size:14px; }
  .character .muted { display:block; margin-top:2px; }
  .avatar { width:48px; height:48px; border-radius:999px; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:700; flex:0 0 auto; }
  .avatar.small { width:36px; height:36px; font-size:12px; }
  .scene { margin-top: 56px; }
  .chapter { font-size: 11px; font-weight:800; letter-spacing:.16em; text-transform:uppercase; color:#7c3aed; }
  .narration p { margin: 0 0 14px; font-size: 17px; }
  .scene-image { width:100%; border-radius:18px; margin: 18px 0 8px; }
  .chat { background: linear-gradient(180deg,#0b141a,#101c22); border-radius:18px; padding:18px; }
  .msg { display:flex; flex-direction:column; align-items:flex-start; margin: 10px 0; max-width:80%; }
  .msg.mine { align-self:flex-end; align-items:flex-end; margin-left:auto; }
  .sender { font-size:12px; font-weight:700; margin: 0 0 3px 6px; color:#9fe8c0; }
  .bubble { background:#202c33; color:#e9edef; border-radius:14px; padding:8px 11px; font-size:14px; }
  .mine .bubble { background:#005c4b; }
  .bubble small { display:block; opacity:.75; font-size:11px; margin-top:4px; }
  .time { font-size:10px; color:#8fa3ad; margin-top:2px; }
  .reaction { font-size:12px; background:#1f2c34; border-radius:999px; padding:1px 7px; margin-top:2px; }
  .system { text-align:center; margin:14px 0; }
  .system { color:#9fb3bd; font-size:11px; }
  .timeline .tweet { display:flex; gap:12px; padding:14px 0; border-bottom:1px solid #efecf8; }
  .timeline .tweet:last-child { border-bottom:0; }
  .tweet-body { flex:1; min-width:0; }
  .tweet p { margin:6px 0; }
  figure { margin:0; }
  .gallery { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:16px; }
  .gallery img { width:100%; border-radius:16px; display:block; }
  figcaption { font-size:12px; color:#7a7390; margin-top:6px; }
  .ending { background: linear-gradient(135deg,#1b1430,#37215f); color:#f5f0ff; border-radius:22px; padding:28px; margin-top:52px; }
  .ending h2 { margin-top:0; color:#fff; }
  .ending .muted { color:#c9b8f5; }
  footer { margin-top: 56px; text-align:center; font-size:12px; color:#8b84a0; }
  @media print { body { background:#fff; } .page { max-width:none; padding:0; } .card,.chat { break-inside: avoid; } }
</style>
</head>
<body>
<main class="page">
  ${cover ? `<img class="cover" src="${cover}" alt="${escapeHtml(story.title)}" />` : ""}
  <h1>${escapeHtml(story.title)}</h1>
  <p class="tagline">${escapeHtml(story.tagline)}</p>
  <div class="chips">${story.genres
    .map((genre) => `<span class="chip">${escapeHtml(genre)}</span>`)
    .join("")}${story.tropes
    .map((trope) => `<span class="chip">${escapeHtml(trope)}</span>`)
    .join("")}<span class="chip">${escapeHtml(story.input.rating)}</span></div>
  <div class="card">
    <h2 style="margin-top:0">Sinopsis</h2>
    ${paragraphs(story.synopsis)}
    <p class="muted">${escapeHtml(story.universe)}</p>
    <p class="muted">Peringatan: ${escapeHtml(story.warning)} · Dibuat ${escapeHtml(
      formatDate(story.createdAt),
    )}</p>
  </div>
  <h2>Karakter</h2>
  <div class="card">${characters}</div>
  <h2>Cerita</h2>
  ${scenes}
  <div class="ending">
    <h2>${escapeHtml(story.ending.title)}</h2>
    ${paragraphs(story.ending.summary)}
    <p class="muted">${escapeHtml(story.ending.note)}</p>
  </div>
  ${gallery ? `<h2>Galeri</h2><div class="gallery">${gallery}</div>` : ""}
  <footer>Dibuat dengan AUverse · Gemini AI</footer>
</main>
</body>
</html>`;
}
