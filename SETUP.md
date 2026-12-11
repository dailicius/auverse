# Setup AUverse

Panduan ini mencakup: menjalankan di lokal, memasang Gemini API key, deploy ke
Vercel, membuat PWA, membungkus jadi APK, sampai troubleshooting.

---

## 0. Prasyarat

- **Node.js 22+** (disarankan Node 22 LTS; Capacitor 8 butuh Node 22)
- npm 10+
- Akun Google untuk Gemini API key
- Untuk APK: Android Studio + Android SDK

---

## 1. Ambil Gemini API key

1. Buka <https://aistudio.google.com/apikey>.
2. Login dengan akun Google.
3. Klik **Create API key**.
4. Salin key (biasanya diawali `AIza...`). Simpan di tempat aman.

> Key ini punya kuota gratis terbatas. Kalau sering kena 429, tunggu beberapa
> menit atau aktifkan billing di Google AI Studio.

---

## 2. Jalankan di lokal

```bash
git clone https://github.com/dailicius/auverse.git
cd auverse
npm install
```

Salin file environment:

```bash
cp .env.example .env.local
```

Isi `.env.local`:

```env
GEMINI_API_KEY=AIza...key-kamu
GEMINI_TEXT_MODEL=gemini-3.5-flash-lite
GEMINI_IMAGE_MODEL=gemini-3.1-flash-image
```

Jalankan:

```bash
npm run dev
```

Buka <http://localhost:3000>.

Cek konfigurasi:

```bash
curl http://localhost:3000/api/health
```

Kalau `hasApiKey: true`, siap dipakai.

### Model yang dipakai

| Kebutuhan | Model default | Catatan |
| --- | --- | --- |
| Cerita | `gemini-3.5-flash-lite` | Cepat & murah. Bisa diganti model 3.5 yang lebih besar. |
| Gambar | `gemini-3.1-flash-image` | alias Nano Banana 2. |

Kalau akunmu punya akses model baru, cukup ganti environment variable tanpa
mengubah kode.

---

## 3. Deploy ke Vercel

### Cara dashboard (disarankan)

1. Push project ke GitHub (repo ini sudah disiapkan).
2. Buka <https://vercel.com/new>, import repo.
3. Framework akan terdeteksi **Next.js**. Biarkan build command default.
4. Buka **Environment Variables**, tambahkan:
   - `GEMINI_API_KEY` = key kamu (wajib)
   - `GEMINI_TEXT_MODEL` = `gemini-3.5-flash-lite` (opsional)
   - `GEMINI_IMAGE_MODEL` = `gemini-3.1-flash-image` (opsional)
   - `NEXT_PUBLIC_SITE_URL` = `https://domainmu.vercel.app` (opsional, untuk OG)
5. Klik **Deploy**.

### Cara CLI

```bash
npm i -g vercel
vercel
vercel env add GEMINI_API_KEY
vercel --prod
```

### Catatan timeout

Route `/api/generate` dan `/api/image` memakai `maxDuration = 60`. Di paket
Vercel Hobby batasnya 60 detik. Kalau generate cerita panjang sering timeout:

- pilih panjang **Pendek** atau **Sedang**,
- atau upgrade paket Vercel,
- atau ganti model teks ke yang lebih cepat.

---

## 4. PWA (install seperti aplikasi)

Setelah deploy:

1. Buka domain Vercel di **Chrome Android**.
2. Menu **⋮ → Add to Home screen / Install app**.
3. Ikon AUverse muncul di home screen.

Service worker (`public/sw.js`) menyimpan shell halaman. Cerita tetap tersimpan
di IndexedDB. Halaman `/offline` jadi fallback saat tidak ada koneksi.

> PWA butuh HTTPS. Domain `*.vercel.app` sudah otomatis HTTPS.

---

## 5. APK dengan Capacitor

APK di sini adalah **WebView wrapper** yang membuka situs Vercel-mu. Cocok
untuk pemakaian pribadi. Butuh koneksi internet saat dipakai.

### 5.1 Prasyarat Capacitor

Dependency Capacitor sudah ada di `package.json`:

```json
"@capacitor/core": "^8.6.3",
"@capacitor/cli": "^8.6.3",
"@capacitor/android": "^8.6.3"
```

Capacitor 8 membutuhkan **Node.js 22+**. Kalau memakai Node 20, install
Capacitor 7 secara manual:

```bash
npm i @capacitor/core@^7
npm i -D @capacitor/cli@^7 @capacitor/android@^7
```

### 5.2 Atur URL

Edit `capacitor.config.ts`:

```ts
server: {
  url: "https://domainmu.vercel.app",
  cleartext: false,
},
```

### 5.3 Tambah platform Android

```bash
npx cap add android
npx cap sync android
```

Folder `android/` sudah di-ignore Git, jadi aman.

### 5.4 Build APK

```bash
npx cap open android
```

Di Android Studio:

1. Tunggu Gradle sync selesai.
2. **Build → Build Bundle(s)/APK(s) → Build APK(s)**.
3. APK debug ada di:
   `android/app/build/outputs/apk/debug/app-debug.apk`

Atau lewat terminal:

```bash
cd android
./gradlew assembleDebug
```

### 5.5 APK release (opsional)

Di Android Studio: **Build → Generate Signed Bundle / APK**, buat keystore,
lalu pilih release. Simpan keystore baik-baik.

### Ingin APK offline penuh?

Perlu strategi berbeda: export statis Next.js (`output: "export"`), host API
Gemini terpisah, lalu arahkan fetch ke domain API tersebut. Itu di luar setup
default karena menghilangkan server route yang sekarang dipakai.

---

## 6. Troubleshooting

| Gejala | Penyebab | Solusi |
| --- | --- | --- |
| `GEMINI_API_KEY belum diset` | Env var tidak terbaca | Isi `.env.local`, restart `npm run dev`; di Vercel redeploy setelah menambah env |
| `429` / quota | Kuota habis / terlalu banyak request | Tunggu 1–2 menit, kurangi gambar, cek billing Google AI Studio |
| `404` “models/gemini-2.5-flash is no longer available” | Gemini 2.5 ditutup untuk pengguna baru | Set `GEMINI_TEXT_MODEL=gemini-3.5-flash-lite` (atau hapus env lama), lalu redeploy. Build terbaru sudah otomatis fallback ke model ini. |
| `Model gambar ... tidak tersedia` | Key belum punya akses / model lama ditutup | Set `GEMINI_IMAGE_MODEL=gemini-3.1-flash-image` |
| Cerita kepotong | Batas output token | Pilih panjang Pendek/Sedang |
| Gambar tidak muncul | Filter safety / prompt aneh | Generate ulang, ubah prompt/rating |
| `Cerita tidak ditemukan` | Data lokal beda browser/perangkat | Buka di browser yang sama; ekspor JSON/HTML sebagai backup |
| Semua route 404 + `DEPLOYMENT_NOT_FOUND` | Domain/project Vercel tidak punya deployment aktif (dihapus, gagal build, atau URL lama) | Buka Vercel → **Deployments**, pastikan deployment terbaru **Ready**, lalu pakai domain production yang tertera. Redeploy repo `dailicius/auverse` bila perlu. |
| `Unexpected token 'T', "The deploy"... is not valid JSON` | API membalas teks 404 “The deployment could not be found”, bukan JSON | Sama seperti di atas: URL deployment salah atau sudah dihapus. Deploy ulang, lalu cek `/api/health` harus mengembalikan JSON. |
| Build Vercel timeout | Cerita terlalu panjang | Pilih Pendek, atau naikkan limit paket Vercel |
| PWA tidak muncul “Install” | Belum HTTPS / service worker gagal | Pastikan deploy HTTPS dan buka lewat domain, bukan IP lokal |

### Log

- Lokal: lihat terminal `npm run dev`.
- Vercel: **Project → Logs → Functions**, cari `[generate]` atau `[image]`.

---

## 7. Keamanan & biaya

- API key **hanya** dibaca di server route (`process.env.GEMINI_API_KEY`).
  Jangan pernah memberi prefix `NEXT_PUBLIC_`.
- `.env.local` sudah masuk `.gitignore`.
- Cerita & gambar disimpan di IndexedDB browser. Tidak ada database bersama.
- Rate limit in-memory: 6 generate/menit dan 30 gambar/menit per IP. Di
  serverless, limit ini per instance—bukan pengganti kuota resmi.
- Generate gambar memakai kuota. Pilih 0/3/5 gambar dan hentikan kapan saja
  dari halaman cerita.

---

## 8. Perintah berguna

```bash
npm run dev
npm run build
npm run typecheck

# Capacitor
npm run cap:add
npm run cap:sync
npm run cap:open

# aset ikon & OG (butuh Python + Pillow)
python3 scripts/generate-assets.py
```
