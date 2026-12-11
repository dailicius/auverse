# AUverse

**Studio cerita AU bertenaga Gemini.** Tulis satu premis, lalu dapatkan paket
cerita lengkap: judul, tagline, sinopsis, karakter, alur 5–11 scene, chat
WhatsApp, timeline Twitter/X, ending, sampul, dan ilustrasi adegan.

[![CI](https://github.com/dailicius/auverse/actions/workflows/ci.yml/badge.svg)](https://github.com/dailicius/auverse/actions/workflows/ci.yml)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fdailicius%2Fauverse&env=GEMINI_API_KEY&envDescription=API%20key%20Gemini%20dari%20Google%20AI%20Studio&envLink=https%3A%2F%2Faistudio.google.com%2Fapikey)

![AUverse](public/og.png)

> **Coba tanpa API key:** jalankan `npm run dev`, lalu buka
> <http://localhost:3000/contoh> untuk melihat contoh AU lengkap.

## Kenapa AUverse?

- **Chat WhatsApp yang believable** — bubble, centang biru, voice note,
  reaction, typing indicator, pesan sistem, wallpaper khas WA.
- **Timeline Twitter yang hidup** — cuitan karakter & akun fan, hashtag,
  angka likes/repost, sampai komentar receh.
- **Narasi + ending** — setiap scene punya prosa, konflik yang naik, dan
  ending yang disiapkan dari awal.
- **Gambar dari Gemini** — sampul 3:4 dan ilustrasi adegan, dengan gaya anime,
  webtoon, cinematic, realistis, atau watercolor.
- **Putar chat** — pesan muncul satu per satu seperti sedang live.
- **Ekspor** — JSON (dengan/tanpa gambar), HTML standalone yang rapi, unduh
  gambar, atau print to PDF.
- **PWA siap install** — dan bisa dibungkus jadi APK dengan Capacitor.
- **Privasi** — cerita disimpan di IndexedDB perangkatmu, tanpa akun & tanpa
  database. API key hanya ada di server.

## Tech stack

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 |
| Styling | Tailwind CSS v4 |
| AI | Gemini API via `@google/genai` |
| Teks | `gemini-3.5-flash-lite` (bisa diganti) |
| Gambar | `gemini-3.1-flash-image` / Nano Banana 2 |
| Penyimpanan | IndexedDB (`idb-keyval`) |
| Gambar server | `sharp` (kompresi sebelum dikirim) |
| Deploy | Vercel |
| APK | Capacitor (WebView wrapper) |

## Mulai cepat

```bash
git clone https://github.com/dailicius/auverse.git
cd auverse
npm install
cp .env.example .env.local
# isi GEMINI_API_KEY di .env.local
npm run dev
```

Buka <http://localhost:3000>. Cek konfigurasi di
<http://localhost:3000/api/health>.

Dapatkan API key di <https://aistudio.google.com/apikey>.

Panduan lengkap (Vercel, APK, troubleshooting): **[SETUP.md](./SETUP.md)**.

## Environment

| Variable | Wajib | Default | Keterangan |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | ✅ | — | API key Gemini |
| `GEMINI_TEXT_MODEL` | — | `gemini-3.5-flash-lite` | Model untuk cerita |
| `GEMINI_IMAGE_MODEL` | — | `gemini-3.1-flash-image` | Model untuk gambar |
| `NEXT_PUBLIC_SITE_URL` | — | otomatis di Vercel | Untuk metadata/OG |
| `NEXT_PUBLIC_GITHUB_URL` | — | repo ini | Link GitHub di UI |

## Script

```bash
npm run dev        # development
npm run build      # production build
npm run start      # jalankan hasil build
npm run typecheck  # cek TypeScript
npm run cap:add    # tambah platform Android
npm run cap:sync   # build web + sync ke Android
npm run cap:open   # buka Android Studio
```

## Struktur

```
src/
  app/
    page.tsx                 # landing + form + rak karya
    story/[id]/page.tsx      # halaman baca AU
    panduan/page.tsx         # panduan in-app
    offline/page.tsx         # fallback PWA offline
    api/generate/route.ts    # Gemini teks -> cerita JSON
    api/image/route.ts       # Gemini gambar -> data URL
    api/health/route.ts      # cek konfigurasi
  components/
    create-form.tsx          # form pembuatan AU
    my-stories.tsx           # daftar karya (IndexedDB)
    story/
      story-view.tsx         # orkestrator halaman cerita
      whatsapp-panel.tsx     # mockup chat WA
      twitter-panel.tsx      # mockup timeline X
      plot-panel.tsx         # alur + ending
      character-panel.tsx    # kartu karakter
      gallery-panel.tsx      # sampul + ilustrasi
      export-menu.tsx        # ekspor JSON/HTML/PDF
  lib/
    prompt.ts                # prompt engineering
    schema.ts                # response schema Gemini
    normalize.ts             # validasi output AI
    store.ts                 # IndexedDB
    export.ts                # HTML/JSON exporter
public/
  manifest.webmanifest       # PWA
  sw.js                      # service worker
  icons/ og.png
```

## Deploy ke Vercel

1. Import repo ini di <https://vercel.com/new>.
2. Tambahkan `GEMINI_API_KEY` di Environment Variables.
3. Deploy.

Atau lewat CLI:

```bash
npm i -g vercel
vercel
vercel env add GEMINI_API_KEY
vercel --prod
```

## APK

Lihat [SETUP.md bagian APK](./SETUP.md#3-pwa--apk). Singkatnya: deploy web,
isi `server.url` di `capacitor.config.ts`, lalu build lewat Android Studio.

## Catatan biaya & keamanan

- Generate cerita memakai model teks; gambar memakai kuota model gambar.
  Gambar digenerate berurutan dan bisa dihentikan dari UI.
- Rate limit sederhana: 6 cerita/menit dan 30 gambar/menit per IP. Ini bukan
  pengganti quota/billing di Google AI Studio.
- Jangan pernah menaruh API key di variabel `NEXT_PUBLIC_*` atau di kode client.
- `.env.local` sudah di-ignore oleh Git.

## Disclaimer

AUverse adalah alat bantu kreatif. Konten digenerate oleh model AI dan bisa
salah, repetitif, atau tidak sesuai ekspektasi. Hormati hak cipta: jangan
menyalin karya berhak cipta secara utuh, dan gunakan karakter fandom secara
bertanggung jawab. Kamu bertanggung jawab atas konten yang kamu buat dan
bagikan.

## Lisensi

MIT — lihat [LICENSE](./LICENSE).
